"""TODO = a Notion database named "Tasks" (or the one the `notion_tasks_db` setting names), shown as a board.

Notion API 2022-06-28 with an internal integration token the user gave Hermes (the `notion_token` setting, a
secret read with agent.secret_scope.get_secret); the token is never logged or returned. Requests are spaced to stay under ~3 per second.
The Tasks database id is the `notion_tasks_db` setting, or found with /v1/search: the database titled "Tasks"
under the page the `notion_parent_title` setting names, or the only "Tasks" database the integration can see.
A found id is cached in the plugin's data folder.
"""

from __future__ import annotations

import json
import threading
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

from .http import Http, HttpFailure, call_json, urllib_http
from .i18n import t

API = "https://api.notion.com/v1"
VERSION = "2022-06-28"
DB_TITLE = "tasks"
COLUMNS = ["Inbox", "Next Action", "Not started", "In progress", "Completed"]
DONE = "Completed"
PRIORITY_NAME = {1: "High", 2: "Medium", 3: "Low"}
PRIORITY_LEVEL = {v.lower(): k for k, v in PRIORITY_NAME.items()}
P = {"status": "Status", "priority": "Priority", "due": "Due Date", "project": "Project", "url": "URL", "archive": "Archive"}
CACHE_S = 60
PROJECT_CACHE_S = 300
COMPLETED_DAYS = 14
MIN_GAP_S = 0.34


class NotionNotReady(Exception):
    pass


class BodyConflict(Exception):
    """The page body changed in Notion since the editor read it."""


def _plain(rich: Any) -> str:
    return "".join(r.get("plain_text", "") for r in rich or [] if isinstance(r, dict))


def _norm(title: str) -> str:
    return title.replace("’", "'").strip().lower()


def page_title(page: Dict[str, Any]) -> str:
    for prop in (page.get("properties") or {}).values():
        if isinstance(prop, dict) and prop.get("type") == "title":
            return _plain(prop.get("title"))
    return _plain(page.get("title"))


def resolve_names(props: Dict[str, Any]) -> Dict[str, str]:
    """Logical property → its real name in the database. Notion keeps stray spaces in names
    (the live Tasks DB has " Priority ", "Due Date ", "Project "), so match trimmed and case-folded."""
    norm = {k.strip().casefold(): k for k in props}
    return {key: norm.get(name.casefold(), name) for key, name in P.items()}


def prop(props: Dict[str, Any], name: str) -> Dict[str, Any]:
    """A property by name, ignoring stray spaces and case."""
    if name in props:
        return props[name] or {}
    want = name.strip().casefold()
    return next((v or {} for k, v in props.items() if k.strip().casefold() == want), {})


def to_task(page: Dict[str, Any], title_prop: str = "Name", names: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
    props = page.get("properties") or {}
    names = names or P
    status = ((props.get(names["status"]) or {}).get("status") or {}).get("name")
    sel = ((props.get(names["priority"]) or {}).get("select") or {}).get("name") or ""
    date = (props.get(names["due"]) or {}).get("date") or {}
    due = date.get("start")
    rel = (props.get(names["project"]) or {}).get("relation") or []
    return {
        "id": page.get("id"),
        "title": _plain((props.get(title_prop) or {}).get("title")) or t("untitled"),
        "status": status or "Inbox",
        "priority": PRIORITY_LEVEL.get(sel.lower()),
        "due": due,
        "due_has_time": bool(due and len(due) > 10),
        "project_ids": [r.get("id") for r in rel if isinstance(r, dict) and r.get("id")],
        "url": (props.get(names["url"]) or {}).get("url"),
        "page_url": page.get("url"),
        "archived": bool((props.get(names["archive"]) or {}).get("checkbox")),
        "done": status == DONE,
        "edited": page.get("last_edited_time"),
    }


def to_project(page: Dict[str, Any]) -> Dict[str, Any]:
    props = page.get("properties") or {}
    deadline = (prop(props, "Deadline").get("date") or {}).get("start")
    st = prop(props, "Status")
    return {"id": page.get("id"), "name": page_title(page) or t("unnamed"),
            "status": (st.get("status") or st.get("select") or {}).get("name"),
            "area": (prop(props, "Area").get("select") or {}).get("name"), "deadline": deadline}


def property_changes(changes: Dict[str, Any], title_prop: str, statuses: List[str],
                     names: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
    """The page's new values → Notion property payload. Unknown or ill-typed values raise ValueError."""
    names = names or P
    out: Dict[str, Any] = {}
    if "title" in changes:
        title = changes["title"]
        if not isinstance(title, str) or not title.strip() or len(title) > 500:
            raise ValueError("title")
        out[title_prop] = {"title": [{"text": {"content": title.strip()}}]}
    if "status" in changes:
        if changes["status"] not in statuses:
            raise ValueError("status")
        out[names["status"]] = {"status": {"name": changes["status"]}}
    if "done" in changes:
        out[names["status"]] = {"status": {"name": DONE if changes["done"] else "Next Action"}}
    if "priority" in changes:
        p = changes["priority"]
        if p is not None and p not in PRIORITY_NAME:
            raise ValueError("priority")
        out[names["priority"]] = {"select": {"name": PRIORITY_NAME[p]} if p else None}
    if "due" in changes:
        d = changes["due"]
        if d is not None:
            if not isinstance(d, str):
                raise ValueError("due")
            try:
                datetime.fromisoformat(d.replace("Z", "+00:00"))
            except ValueError:
                raise ValueError("due") from None
        out[names["due"]] = {"date": {"start": d} if d else None}
    if "project" in changes:
        pid = changes["project"]
        if pid is not None and (not isinstance(pid, str) or len(pid) > 64):
            raise ValueError("project")
        out[names["project"]] = {"relation": [{"id": pid}] if pid else []}
    if "archived" in changes:
        out[names["archive"]] = {"checkbox": bool(changes["archived"])}
    return out


class NotionTasks:
    name = "notion"

    def __init__(self, token: Callable[[], Optional[str]], http: Http = urllib_http, db_override: str = "", columns: str = "",
                 parent_title: str = "",
                 state_file: Optional[Path] = None, clock: Callable[[], float] = time.time,
                 sleep: Callable[[float], None] = time.sleep):
        self.token, self.http, self.clock, self.sleep = token, http, clock, sleep
        self.db_override = db_override.strip()
        self.parent_title = _norm(parent_title)
        self.columns = [c.strip() for c in columns.split(",") if c.strip()] or list(COLUMNS)
        self.state_file = state_file
        self._last = 0.0
        self._gate = threading.Lock()
        self._db: Optional[Dict[str, Any]] = None
        self._tasks: Optional[tuple] = None
        self._projects: Optional[tuple] = None
        self.last_error: Optional[str] = None

    # ── plumbing ───────────────────────────────────────────────────────────
    @property
    def connected(self) -> bool:
        return bool(self.token())

    @property
    def notice(self) -> Optional[str]:
        if not self.connected:
            return t("notion_not_connected")
        return self.last_error

    def _req(self, method: str, path: str, payload: Any = None) -> Any:
        token = self.token()
        if not token:
            raise NotionNotReady(t("notion_no_token"))
        headers = {"Authorization": "Bearer " + token, "Notion-Version": VERSION}
        for attempt in range(3):
            with self._gate:                                  # ~3 requests per second
                wait = self._last + MIN_GAP_S - self.clock()
                if wait > 0:
                    self.sleep(wait)
                self._last = self.clock()
            try:
                return call_json(self.http, method, API + path, headers, payload)
            except HttpFailure as exc:
                if exc.status == 429 and attempt < 2:
                    self.sleep(1.0 + attempt)
                    continue
                raise
        raise HttpFailure(429, "rate limited")

    def _load_state(self) -> Dict[str, Any]:
        try:
            return json.loads(self.state_file.read_text()) if self.state_file else {}
        except (OSError, ValueError):
            return {}

    def _save_state(self, data: Dict[str, Any]) -> None:
        if self.state_file:
            try:
                self.state_file.parent.mkdir(parents=True, exist_ok=True)
                self.state_file.write_text(json.dumps(data))
            except OSError:
                pass

    def _ancestors_include_root(self, parent: Dict[str, Any]) -> bool:
        for _ in range(6):
            kind = parent.get("type")
            if kind == "page_id":
                page = self._req("GET", f"/pages/{parent['page_id']}")
                if _norm(page_title(page)) == self.parent_title:
                    return True
                parent = page.get("parent") or {}
            elif kind == "block_id":
                parent = (self._req("GET", f"/blocks/{parent['block_id']}").get("parent")) or {}
            else:
                return False
        return False

    def discover(self) -> str:
        """The Tasks database id: the setting, the cached id, or a search (under `parent_title` when it is set)."""
        if self.db_override:
            return self.db_override
        state = self._load_state()
        cached = state.get("tasks_db")
        if isinstance(cached, str) and cached and state.get("parent", "") == self.parent_title:
            return cached
        found = self._req("POST", "/search", {"query": "Tasks", "filter": {"property": "object", "value": "database"},
                                               "page_size": 50}).get("results") or []
        named = [d for d in found if _norm(_plain(d.get("title"))) == DB_TITLE]
        if self.parent_title:
            pick = next((d for d in named if self._ancestors_include_root(d.get("parent") or {})), None)
        else:
            pick = named[0] if len(named) == 1 else None
        if pick is None:
            raise NotionNotReady(t("notion_no_db"))
        self._save_state({**self._load_state(), "tasks_db": pick["id"], "parent": self.parent_title})
        return pick["id"]

    def _schema(self) -> Dict[str, Any]:
        if self._db:
            return self._db
        db_id = self.discover()
        db = self._req("GET", f"/databases/{db_id}")
        props = db.get("properties") or {}
        title_prop = next((k for k, v in props.items() if v.get("type") == "title"), "Name")
        names = resolve_names(props)
        status_opts = [o.get("name") for o in ((props.get(names["status"]) or {}).get("status") or {}).get("options") or []]
        project_db = ((props.get(names["project"]) or {}).get("relation") or {}).get("database_id")
        self._db = {"id": db_id, "title_prop": title_prop, "statuses": [s for s in status_opts if s] or list(COLUMNS),
                    "project_db": project_db, "names": names}
        return self._db

    # ── reads ──────────────────────────────────────────────────────────────
    def list(self) -> List[Dict[str, Any]]:
        if self._tasks and self._tasks[0] > self.clock():
            return self._tasks[1]
        schema = self._schema()
        since = (datetime.now(timezone.utc) - timedelta(days=COMPLETED_DAYS)).isoformat()
        names = schema["names"]
        flt = {"and": [{"property": names["archive"], "checkbox": {"equals": False}},
                       {"or": [{"property": names["status"], "status": {"does_not_equal": DONE}},
                               {"timestamp": "last_edited_time", "last_edited_time": {"on_or_after": since}}]}]}
        tasks, cursor = [], None
        for _ in range(5):
            body: Dict[str, Any] = {"filter": flt, "page_size": 100}
            if cursor:
                body["start_cursor"] = cursor
            res = self._req("POST", f"/databases/{schema['id']}/query", body)
            tasks += [to_task(p, schema["title_prop"], names) for p in res.get("results") or []]
            cursor = res.get("next_cursor")
            if not res.get("has_more") or not cursor:
                break
        tasks = [t for t in tasks if not t["archived"]]
        self._tasks = (self.clock() + CACHE_S, tasks)
        self.last_error = None
        return tasks

    def projects(self) -> List[Dict[str, Any]]:
        if self._projects and self._projects[0] > self.clock():
            return self._projects[1]
        db = self._schema().get("project_db")
        out: List[Dict[str, Any]] = []
        if db:
            res = self._req("POST", f"/databases/{db}/query", {"page_size": 100})
            out = [to_project(p) for p in res.get("results") or []]
        self._projects = (self.clock() + PROJECT_CACHE_S, out)
        return out

    def board(self) -> Dict[str, Any]:
        schema = self._schema()
        statuses = [c for c in self.columns if c in schema["statuses"]] or schema["statuses"]
        return {"columns": statuses, "items": self.list(), "projects": self.projects()}

    # ── writes ─────────────────────────────────────────────────────────────
    def add(self, title: str, due: Optional[str], priority: Optional[int], status: str = "Inbox",
            project: Optional[str] = None) -> Dict[str, Any]:
        schema = self._schema()
        changes: Dict[str, Any] = {"title": title, "status": status if status in schema["statuses"] else schema["statuses"][0]}
        if due:
            changes["due"] = due
        if priority:
            changes["priority"] = priority
        if project:
            changes["project"] = project
        page = self._req("POST", "/pages", {"parent": {"database_id": schema["id"]},
                                            "properties": property_changes(changes, schema["title_prop"], schema["statuses"], schema["names"])})
        self._tasks = None
        return to_task(page, schema["title_prop"], schema["names"])

    def update(self, item_id: str, changes: Dict[str, Any]) -> Dict[str, Any]:
        schema = self._schema()
        props = property_changes(changes, schema["title_prop"], schema["statuses"], schema["names"])
        if not props:
            raise ValueError("nothing to change")
        page = self._req("PATCH", f"/pages/{item_id}", {"properties": props})
        self._tasks = None
        return to_task(page, schema["title_prop"], schema["names"])

    def complete(self, item_id: str, done: bool) -> Dict[str, Any]:
        return self.update(item_id, {"done": done})

    def delete(self, item_id: str) -> None:
        """Delete a task: archive the page itself, which moves it to Notion's trash (restorable there).
        The separate "Archive" checkbox property is the `archived` field of update()."""
        self._req("PATCH", f"/pages/{item_id}", {"archived": True})
        self._tasks = None

    def restore(self, item_id: str) -> Dict[str, Any]:
        """Undo delete(): take the page back out of the trash."""
        schema = self._schema()
        page = self._req("PATCH", f"/pages/{item_id}", {"archived": False})
        self._tasks = None
        return to_task(page, schema["title_prop"], schema["names"])

    # ── page body ──────────────────────────────────────────────────────────
    def _children(self, block_id: str, limit_pages: int = 10) -> List[Dict[str, Any]]:
        out, cursor = [], None
        for _ in range(limit_pages):
            q = f"/blocks/{block_id}/children?page_size=100" + (f"&start_cursor={cursor}" if cursor else "")
            res = self._req("GET", q)
            out += [b for b in res.get("results") or [] if isinstance(b, dict) and b.get("id")]
            cursor = res.get("next_cursor")
            if not res.get("has_more") or not cursor:
                break
        return out

    def body(self, item_id: str) -> Dict[str, Any]:
        from . import notion_body as nb

        blocks = self._children(item_id)
        kids = {b["id"]: self._children(b["id"], 1) for b in blocks if b.get("type") == "toggle" and b.get("has_children")}
        has_editable = any(nb.editable(b) for b in blocks)
        return {"id": item_id, "blocks": nb.display(blocks, kids), "text": nb.serialize(blocks),
                "editable": has_editable or not blocks, "only_unsupported": bool(blocks) and not has_editable}

    def save_body(self, item_id: str, base: str, text: str) -> Dict[str, Any]:
        """Apply an edit of the body text: update changed blocks in place, append new ones after their
        neighbour, delete removed ones. Read-only blocks are never touched. Refuses (BodyConflict) when the
        body changed since *base* was read."""
        from . import notion_body as nb

        blocks = self._children(item_id)
        if nb.serialize(blocks) != base:
            raise BodyConflict()
        ops = nb.plan(blocks, text)
        counts = {"updated": 0, "inserted": 0, "deleted": 0}
        for op in ops:
            if op[0] == "update":
                _, bid, item = op
                self._req("PATCH", f"/blocks/{bid}", {item["type"]: nb.payload(item)})
                counts["updated"] += 1
            elif op[0] == "delete":
                self._req("DELETE", f"/blocks/{op[1]}")
                counts["deleted"] += 1
            elif op[0] == "insert":
                _, after, items = op
                for i in range(0, len(items), 100):
                    chunk = items[i:i + 100]
                    body: Dict[str, Any] = {"children": [{"object": "block", "type": it["type"], it["type"]: nb.payload(it)}
                                                         for it in chunk]}
                    if after:
                        body["after"] = after
                    res = self._req("PATCH", f"/blocks/{item_id}/children", body)
                    made = [b.get("id") for b in res.get("results") or []]
                    # with `after`, the response lists the page's blocks; the new ones follow the anchor
                    if after and after in made:
                        idx = made.index(after) + len(chunk)
                        after = made[idx] if idx < len(made) else after
                    elif made:
                        after = made[-1]
                    counts["inserted"] += len(chunk)
        out = self.body(item_id)
        out["changes"] = counts
        out["top_moved"] = any(op[0] == "note" for op in ops)
        return out
