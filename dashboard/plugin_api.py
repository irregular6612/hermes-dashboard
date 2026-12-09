"""Backend routes of the dashboard (mounted by Hermes at /api/plugins/hermes-dashboard/).

Hermes mounts this router only while the plugin is enabled, behind its own authentication. Routes take
section ids, view names, note ids and short values; never a path or a program. Note ids are resolved
inside the view's root by graph.resolve_note (no traversal, no symlinks out, no other file types).
"""

from __future__ import annotations

import importlib
import importlib.util
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Dict, Optional

from fastapi import APIRouter, Body, Depends, HTTPException, Query
from fastapi.responses import JSONResponse

_ROOT = Path(__file__).resolve().parent.parent
_PKG = "hermes_dashboard_backend"
EXAMPLE_SOURCES = _ROOT / "examples" / "sources.yaml"


def _mod(name: str):
    if _PKG not in sys.modules:
        spec = importlib.util.spec_from_file_location(_PKG, _ROOT / "hd_backend" / "__init__.py",
                                                      submodule_search_locations=[str(_ROOT / "hd_backend")])
        module = importlib.util.module_from_spec(spec)
        sys.modules[_PKG] = module
        spec.loader.exec_module(module)
    return importlib.import_module(f"{_PKG}.{name}")


def _use_language() -> None:
    """Every route answers in the `language` setting (messages are formatted per request)."""
    _settings()


router = APIRouter(dependencies=[Depends(_use_language)])

# Seams (tests replace them): settings, and the long-lived objects built from them.
settings_provider = None
_state: Dict[str, Any] = {}


def _settings():
    s = settings_provider() if settings_provider is not None else _mod("config").load()
    _mod("i18n").set_language(s.language)
    return s


def _t(key: str, **values: Any) -> str:
    return _mod("i18n").t(key, **values)


def _shared(key: str, make):
    if key not in _state:
        _state[key] = make()
    return _state[key]


def _panel():
    return _shared("panel", lambda: _mod("sources").Panel())


def _graphs():
    return _shared("graphs", lambda: _mod("graph").GraphCache())


def _secret(name: str):
    """A Hermes secret by name (tests replace the reader with _state["secrets"])."""
    reader = _state.get("secrets") or _mod("credentials").secret
    return reader(name)


def _lock():
    names = _mod("credentials")
    return _shared("lock", lambda: _mod("lock").Lock(lambda: _secret(names.PEOPLE_PASSWORD)))


def _people_locked() -> bool:
    """The people pages are locked only when the user set a password for them."""
    return _secret(_mod("credentials").PEOPLE_PASSWORD) is not None


def _gbrain():
    if "gbrain" in _state:
        return _state["gbrain"]
    s = _settings()
    names = _mod("credentials")
    return _mod("gbrain").GbrainClient(s.gbrain_url, lambda: _secret(names.GBRAIN_TOKEN))


def _err(status: int, code: str, message: str) -> HTTPException:
    return HTTPException(status_code=status, detail={"code": code, "message": message})


# The brain's people pages open with the `people_password` secret, when one is set: a token from /people/unlock
# opens them for 10 minutes. Without a token they are left out of the graph and every note route.
LOCKED_GROUP = "people"


def _require_unlocked(view: Any, note_id: Any, token: Any) -> None:
    if view == "brain" and isinstance(note_id, str) and note_id.split("/", 1)[0] == LOCKED_GROUP \
            and _people_locked() and not _lock().check(token):
        raise _err(401, "locked", _t("locked"))


# ── Today sections ───────────────────────────────────────────────────────────

def _sections_raw(force: bool = False, only: Optional[set] = None):
    sources = _mod("sources")
    s = _settings()
    path = s.sources_file if s.sources_file.exists() else EXAMPLE_SOURCES  # until the user makes their own
    sections = sources.load_sections(path)
    return _panel().sections(sections, path.parent, force=force, only=only)


def _today(force: bool) -> Dict[str, Any]:
    sources = _mod("sources")
    base = {"date": datetime.now().astimezone().date().isoformat(), "language": _mod("i18n").language()}
    try:
        views = _sections_raw(force=force)
    except sources.SourcesError as exc:
        return {**base, "errors": [str(exc)], "order": [], "sections": {}}
    # The brain-changes section lists page titles; while the people pages are locked, their names are left out.
    if _people_locked():
        views = [{**v, "items": [i for i in v.get("items") or [] if i.get("badge") != LOCKED_GROUP]} if v["id"] == "brain" else v
                 for v in views]
    return {**base, "errors": [], "order": [v["id"] for v in views], "sections": {v["id"]: v for v in views}}


@router.get("/today")
def today() -> Dict[str, Any]:
    return _today(False)


@router.post("/refresh")
def refresh(section: Optional[str] = None) -> Dict[str, Any]:
    """Re-run every section now, or only `section` (the others come from the cache)."""
    if not section:
        return _today(True)
    try:
        _sections_raw(force=True, only={section})
    except _mod("sources").SourcesError:
        pass  # _today reports the sources error
    return _today(False)


def _read_section(section_id: str) -> Optional[Dict[str, Any]]:
    try:
        views = _sections_raw(only={section_id})
    except _mod("sources").SourcesError:
        return None
    return views[0] if views else None


# ── schedule (Google Calendar, briefing fallback) and TODO (Notion) ───────────

def _google():
    s = _settings()
    return _shared("google", lambda: _mod("google_calendar").GoogleCalendar(include=s.google_include, exclude=s.google_exclude))


@router.get("/calendar")
def calendar(days: int = Query(7, ge=1, le=31)) -> Dict[str, Any]:
    s = _settings()
    briefing = _mod("calendar_provider").make("briefing", _read_section)
    provider = _state.get("calendar") or (
        _mod("google_calendar").GoogleCalendarProvider(_google(), briefing) if s.calendar_provider == "google" else briefing)
    start = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    return provider.list_events(start, start + timedelta(days=days))


def _todo():
    if "todo" in _state:
        return _state["todo"]
    s = _settings()
    if s.todo_provider != "notion":
        return _mod("todo_provider").make(s.todo_provider)
    state_file = _mod("config").hermes_home() / "plugin-data" / "hermes-dashboard" / "notion.json"
    return _shared("notion", lambda: _mod("todo_provider").make(
        "notion", token=lambda: _secret(_mod("credentials").NOTION_TOKEN), db_override=s.notion_tasks_db, parent_title=s.notion_parent_title, columns=s.board_columns, state_file=state_file))


def _todo_call(fn, *args):
    tp, http, nt = _mod("todo_provider"), _mod("http"), _mod("notion_tasks")
    try:
        return fn(*args)
    except tp.TodoNotConnected as exc:
        raise _err(409, "not_connected", str(exc)) from None
    except nt.NotionNotReady as exc:
        raise _err(409, "not_connected", str(exc)) from None
    except nt.BodyConflict:
        raise
    except ValueError as exc:
        raise _err(400, "bad_value", _t("bad_value", detail=exc)) from None
    except http.HttpFailure as exc:
        raise _err(502, "notion_error", _t("notion_refused", status=exc.status)) from None


def _todo_id(item_id: str) -> str:
    if not _mod("todo_provider").ID_RE.match(item_id or ""):
        raise _err(404, "not_found", "no such item")
    return item_id


@router.get("/todos")
def todos() -> Dict[str, Any]:
    p = _todo()
    base = {"provider": p.name, "connected": p.connected, "columns": [], "items": [], "projects": [], "error": None}
    if not p.connected:
        return {**base, "notice": p.notice}
    tp, http, nt = _mod("todo_provider"), _mod("http"), _mod("notion_tasks")
    try:
        board = p.board() if hasattr(p, "board") else {"items": p.list(), "columns": [], "projects": []}
    except (nt.NotionNotReady, tp.TodoNotConnected) as exc:
        return {**base, "notice": str(exc), "error": str(exc)}
    except http.HttpFailure as exc:
        msg = _t("notion_token_rejected") if exc.status == 401 else _t("notion_unreadable", status=exc.status)
        return {**base, "notice": msg, "error": msg}
    return {**base, "notice": None, **board}


@router.post("/todos")
def todo_add(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    title = payload.get("title")
    if not isinstance(title, str) or not title.strip() or len(title) > 500:
        raise _err(400, "bad_title", "title required")
    p = _todo()
    kwargs = {k: payload[k] for k in ("status", "project") if isinstance(payload.get(k), str)}
    return _todo_call(lambda: p.add(title.strip(), payload.get("due"), payload.get("priority"), **kwargs))


@router.patch("/todos/{item_id}")
def todo_update(item_id: str, payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    p = _todo()
    changes = {k: payload[k] for k in ("title", "status", "due", "priority", "project", "archived", "done") if k in payload}
    return _todo_call(p.update, _todo_id(item_id), changes)


@router.delete("/todos/{item_id}")
def todo_delete(item_id: str) -> Dict[str, Any]:
    """Delete = move the Notion page to its trash (restorable with /restore)."""
    p = _todo()
    _todo_call(p.delete, _todo_id(item_id))
    return {"ok": True, "trashed": True}


def _needs(p, name: str):
    if not hasattr(p, name):
        raise _err(409, "not_connected", _t("todo_unsupported"))
    return getattr(p, name)


@router.post("/todos/{item_id}/restore")
def todo_restore(item_id: str) -> Dict[str, Any]:
    p = _todo()
    return _todo_call(_needs(p, "restore"), _todo_id(item_id))


@router.get("/todos/{item_id}/body")
def todo_body(item_id: str) -> Dict[str, Any]:
    p = _todo()
    return _todo_call(_needs(p, "body"), _todo_id(item_id))


@router.put("/todos/{item_id}/body")
def todo_body_save(item_id: str, payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    base, text = payload.get("base"), payload.get("text")
    if not isinstance(base, str) or not isinstance(text, str) or len(text) > 200_000:
        raise _err(400, "bad_request", "base and text required")
    p = _todo()
    nt = _mod("notion_tasks")
    try:
        return _todo_call(_needs(p, "save_body"), _todo_id(item_id), base, text)
    except nt.BodyConflict:
        raise _err(409, "conflict", _t("notion_body_changed")) from None


# ── graph and notes ──────────────────────────────────────────────────────────

_ROOT_SETTING = {"brain": "brain_root", "wiki": "wiki_root"}


def _root(view: str) -> Path:
    if view not in _ROOT_SETTING:
        raise _err(404, "no_view", "no such view")
    root = getattr(_settings(), _ROOT_SETTING[view])
    if root is None:
        raise _err(409, "not_configured", _t("folder_not_set", setting=_ROOT_SETTING[view]))
    return root


@router.get("/graph")
def graph(view: str = Query("brain")) -> Dict[str, Any]:
    data = _graphs().get(view, _root(view))
    return _mod("graph").without_group(data, LOCKED_GROUP) if view == "brain" and _people_locked() else data


@router.post("/graph/people")
def graph_people(payload: Dict[str, Any] = Body(...)):
    """The whole brain graph, people included, for a valid unlock token."""
    if not _lock().check(payload.get("token")):
        raise _err(401, "locked", _t("locked"))
    return _no_store(_graphs().get("brain", _root("brain")))


def _read_note(view: str, note_id: str) -> Dict[str, Any]:
    notes, graph_mod = _mod("notes"), _mod("graph")
    try:
        return notes.read(view, note_id, _root(view))
    except (graph_mod.NoteNotFound, ValueError, OSError):
        raise _err(404, "not_found", "no such note") from None


@router.get("/note")
def note(view: str = Query(...), id: str = Query(..., max_length=400)) -> Dict[str, Any]:
    _require_unlocked(view, id, None)  # a token never goes in a URL; locked notes are read with POST /note/read
    return _read_note(view, id)


@router.post("/note/read")
def note_read(payload: Dict[str, Any] = Body(...)):
    view, note_id = payload.get("view"), payload.get("id")
    if not isinstance(view, str) or not isinstance(note_id, str) or len(note_id) > 400:
        raise _err(400, "bad_request", "view and id required")
    _require_unlocked(view, note_id, payload.get("token"))
    return _no_store(_read_note(view, note_id))


@router.get("/base")
def base(name: str = Query(..., max_length=300)) -> Dict[str, Any]:
    """An Obsidian .base, evaluated: its table views over the wiki notes (read-only)."""
    bases = _mod("bases")
    try:
        return bases.view(name, _root("wiki"))
    except bases.BaseNotFound:
        raise _err(404, "not_found", _t("base_not_found", name=name)) from None


@router.post("/note/edit")
def note_edit(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    """What the editor starts from: the wiki file (with its hash) or gbrain's text (with its revision)."""
    view, note_id = payload.get("view"), payload.get("id")
    _require_unlocked(view, note_id, payload.get("token"))
    graph_mod, gb = _mod("graph"), _mod("gbrain")
    root = _root(view if isinstance(view, str) else "")
    try:
        graph_mod.resolve_note(view, note_id, root)
    except graph_mod.NoteNotFound:
        raise _err(404, "not_found", "no such note") from None
    if view == "wiki":
        n = _mod("notes").read(view, note_id, root)
        return {"view": view, "id": note_id, "text": n["text"], "base": n["hash"], "fm": n["fm"]}
    try:
        page = _gbrain().page_for_edit(note_id)
    except gb.GbrainError as exc:
        raise _err(502, exc.code, exc.message) from None
    return {"view": view, "id": note_id, "text": page["text"], "base": page["revision"],
            "fm": _mod("notes").frontmatter_view(page["text"])}


@router.post("/note/save")
def note_save(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    view, note_id, text, base = (payload.get(k) for k in ("view", "id", "text", "base"))
    overwrite = payload.get("overwrite") is True
    if not isinstance(text, str) or not isinstance(base, str):
        raise _err(400, "bad_request", "text and base required")
    _require_unlocked(view, note_id, payload.get("token"))
    graph_mod, notes, gb = _mod("graph"), _mod("notes"), _mod("gbrain")
    root = _root(view if isinstance(view, str) else "")
    try:
        graph_mod.resolve_note(view, note_id, root)
    except graph_mod.NoteNotFound:
        raise _err(404, "not_found", "no such note") from None
    try:
        notes.check_frontmatter(text)
    except notes.BadFrontmatter as exc:
        raise _err(400, "bad_frontmatter", str(exc)) from None
    if view == "wiki":
        try:
            out = notes.save_wiki(note_id, text, base, root, overwrite=overwrite)
        except notes.Conflict:
            raise _err(409, "conflict", _t("changed_elsewhere")) from None
        except ValueError:
            raise _err(400, "bad_request", "text too large") from None
        return {"saved": True, "base": out["hash"]}
    base_text = payload.get("base_text")
    if not isinstance(base_text, str):
        raise _err(400, "bad_request", "base_text required")
    try:
        out = _gbrain().save(note_id, base_text, text, base, overwrite=overwrite)
    except gb.RevisionConflict:
        raise _err(409, "conflict", _t("changed_elsewhere")) from None
    except gb.GbrainError as exc:
        raise _err(502, exc.code, exc.message) from None
    return {"saved": out["saved"], "base": out.get("revision"), "status": out.get("status")}


# ── media notes (media-v1) ──────────────────────────────────────────────────

@router.get("/media")
def media_list() -> Dict[str, Any]:
    m, s = _mod("media"), _settings()
    try:
        items = m.list_notes(_root("wiki"), s.media_dir)
    except ValueError:
        raise _err(400, "bad_setting", _t("media_dir_bad")) from None
    return {"folder": s.media_dir, "columns": m.columns(), "items": items}


@router.post("/media/status")
def media_status(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    """The user's drag of a card: rewrite only that note's Reading-Status line (hash-checked)."""
    m, g, s = _mod("media"), _mod("graph"), _settings()
    note_id, status, base = payload.get("id"), payload.get("status"), payload.get("base")
    if status not in m.STATUS_VALUE or not isinstance(base, str):
        raise _err(400, "bad_request", "id, status (todo|doing|done) and base required")
    try:
        return m.set_status(note_id, status, base, _root("wiki"), s.media_dir)
    except (g.NoteNotFound, OSError):
        raise _err(404, "not_found", "no such note") from None
    except m.Conflict:
        raise _err(409, "conflict", _t("changed_elsewhere")) from None
    except ValueError as exc:
        raise _err(400, "bad_note", _t("note_unfixable", detail=exc)) from None


# ── people lock ──────────────────────────────────────────────────────────────

def _no_store(body: Dict[str, Any], status: int = 200) -> JSONResponse:
    return JSONResponse(body, status_code=status, headers={"Cache-Control": "no-store"})


@router.post("/people/unlock")
def people_unlock(payload: Dict[str, Any] = Body(...)):
    lk = _mod("lock")
    try:
        return _no_store(_lock().unlock(payload.get("password")))
    except lk.NotConfigured:
        raise _err(503, "not_configured", _t("no_password")) from None
    except lk.TooMany as exc:
        raise _err(429, "too_many", _t("too_many", seconds=exc.retry_after)) from None
    except lk.Locked:
        raise _err(401, "wrong_password", _t("wrong_password")) from None


@router.post("/people/lock")
def people_lock(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    _lock().lock(payload.get("token"))
    return {"locked": True}
