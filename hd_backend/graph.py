"""Two note graphs, built from markdown on disk.

- brain: <brain_root>/{people,projects,companies,concepts,decisions}/*.md; node id = slug ("projects/x");
  edges from [[projects/x]] / [[people/y|label]] (a bare [[name]] resolves by file name).
- wiki: <wiki_root>/**/*.md except top-level folders starting with "_" and hidden folders; node id = the
  path without ".md" ("AI/Papers/Name"); edges from [[Note name]] by file name.

Ids from a request are resolved only through resolve_note(), which keeps them inside the view's root.
"""

from __future__ import annotations

import os
import re
import threading
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from .i18n import t

BRAIN_DIRS = ("people", "projects", "companies", "concepts", "decisions")
WIKI_SKIP_FILES = {"AGENTS.md", "CLAUDE.md", "README.md"}
WIKILINK = re.compile(r"\[\[([^\]\n]+?)\]\]")
TITLE_RE = re.compile(r"^title:\s*(.+?)\s*$", re.M)
# Wiki notes carry the user's reading and review state; the graph can light up notes by it.
STATUS_KEYS = (("read", "Reading-Status"), ("verified", "Verified"))

# Each view has five areas; `slot` picks one of the design's five area colours. Labels are i18n keys.
VIEWS: Dict[str, Dict[str, Any]] = {
    "brain": {"label": "g_brain", "groups": [
        {"id": "concepts", "label": "g_concepts", "slot": "concepts"},
        {"id": "companies", "label": "g_companies", "slot": "papers"},
        {"id": "projects", "label": "g_projects", "slot": "projects"},
        {"id": "people", "label": "g_people", "slot": "people"},
        {"id": "decisions", "label": "g_decisions", "slot": "decisions"},
    ]},
    "wiki": {"label": "g_wiki", "groups": [
        {"id": "concepts", "label": "g_ai", "slot": "concepts"},
        {"id": "papers", "label": "g_papers", "slot": "papers"},
        {"id": "math", "label": "g_math", "slot": "projects"},
        {"id": "mind", "label": "g_mind", "slot": "people"},
        {"id": "books", "label": "g_books", "slot": "decisions"},
    ]},
}


def labelled(data: Dict[str, Any]) -> Dict[str, Any]:
    """The graph with its view and area labels in the current language (the cache keeps the keys)."""
    return {**data, "label": t(data["label"]), "groups": [{**g, "label": t(g["label"])} for g in data["groups"]]}
WIKI_GROUP_BY_TOP = {
    "Conference": "papers", "Mathematics": "math", "Statistics": "math", "Information-Theory": "math",
    "Reinforcement Learning": "math", "Machine Learning": "math", "Psychology": "mind", "Neuroscience": "mind",
    "Philosophy": "mind",
}


def _excluded_top(name: str) -> bool:
    """Top-level wiki folders left out of the graph and the reader: tool output and private notes go in "_…"."""
    return name.startswith("_")


def status_word(value: str) -> str:
    """A Reading-Status / Verified value (one line or list items, emoji or not) → done | doing | todo."""
    v = value.lower()
    if "✅" in v or "done" in v or "완료" in v:
        return "done"
    if "▶" in v or "progress" in v:
        return "doing"
    return "todo"


def note_status(text: str) -> Dict[str, str]:
    """{"read": ..., "verified": ...} from the note's frontmatter; a key the note does not have is left out."""
    if not text.startswith("---"):
        return {}
    end = text.find("\n---", 3)
    if end < 0:
        return {}
    head = text[3:end] + "\n"
    out: Dict[str, str] = {}
    for field, key in STATUS_KEYS:
        m = re.search(rf"^{re.escape(key)}:[ \t]*([^\n]*)\n((?:[ \t]+-[^\n]*\n)*)", head, re.M)
        if m:
            out[field] = status_word(m.group(1) + " " + m.group(2))
    return out


class NoteNotFound(Exception):
    pass


def wiki_group(rel_parts: Tuple[str, ...]) -> str:
    if rel_parts[0] == "AI":
        return "papers" if len(rel_parts) > 2 and rel_parts[1] == "Papers" else "concepts"
    return WIKI_GROUP_BY_TOP.get(rel_parts[0], "books")


def _walk_wiki(root: Path):
    for dirpath, dirnames, filenames in os.walk(root):
        rel_dir = Path(dirpath).relative_to(root)
        dirnames[:] = sorted(d for d in dirnames if not d.startswith(".") and not (rel_dir == Path(".") and _excluded_top(d)))
        for name in sorted(filenames):
            if name.endswith(".md") and not name.startswith(".") and not (rel_dir == Path(".") and name in WIKI_SKIP_FILES):
                yield Path(dirpath) / name


def _walk_brain(root: Path):
    for d in BRAIN_DIRS:
        folder = root / d
        if folder.is_dir():
            for p in sorted(folder.glob("*.md")):
                if not p.name.startswith("."):
                    yield p


def link_target(raw: str) -> Optional[str]:
    """[[target#heading|label]] → "target"; None for attachments ([[x.png]], [[x.base]])."""
    target = raw.split("|", 1)[0].split("#", 1)[0].strip()
    if not target:
        return None
    if target.lower().endswith(".md"):
        target = target[:-3]
    if re.search(r"\.[A-Za-z0-9]{2,5}$", target) and not re.search(r"\s", target[-6:]):
        return None
    return target


def build(view: str, root: Path) -> Dict[str, Any]:
    if view not in VIEWS:
        raise ValueError("unknown view")
    files = list(_walk_brain(root) if view == "brain" else _walk_wiki(root)) if root.is_dir() else []
    nodes: List[Dict[str, Any]] = []
    texts: List[str] = []
    for p in files:
        rel = p.relative_to(root)
        node_id = rel.with_suffix("").as_posix()
        try:
            text = p.read_text(encoding="utf-8", errors="replace")
            mtime = p.stat().st_mtime
        except OSError:
            continue
        if view == "brain":
            m = TITLE_RE.search(text[:2000])
            title = m.group(1).strip().strip("\"'") if m else p.stem
            group = rel.parts[0]
        else:
            title, group = p.stem, wiki_group(rel.parts)
        node = {"id": node_id, "title": title, "group": group, "mtime": mtime}
        if view == "wiki":
            node.update(note_status(text[:6000]))
        nodes.append(node)
        texts.append(text)
    by_id = {n["id"]: i for i, n in enumerate(nodes)}
    by_name: Dict[str, int] = {}
    for i, n in enumerate(nodes):
        by_name.setdefault(n["id"].rsplit("/", 1)[-1].lower(), i)
    links, seen = [], set()
    for i, text in enumerate(texts):
        for m in WIKILINK.finditer(text):
            target = link_target(m.group(1))
            if target is None:
                continue
            j = by_id.get(target)
            if j is None:
                j = by_name.get(target.rsplit("/", 1)[-1].lower())
            if j is None or j == i:
                continue
            key = (min(i, j), max(i, j))
            if key not in seen:
                seen.add(key)
                links.append([key[0], key[1]])
    counts = {g["id"]: 0 for g in VIEWS[view]["groups"]}
    for n in nodes:
        counts[n["group"]] = counts.get(n["group"], 0) + 1
    groups = [{**g, "count": counts.get(g["id"], 0)} for g in VIEWS[view]["groups"]]
    return {"view": view, "label": VIEWS[view]["label"], "groups": groups, "nodes": nodes, "links": links}


def without_group(data: Dict[str, Any], group: str) -> Dict[str, Any]:
    """The graph with *group*'s nodes and every link that touches them left out; that group is marked locked
    (its count stays, so the legend can say how many are behind the lock)."""
    keep = [i for i, n in enumerate(data["nodes"]) if n["group"] != group]
    new = {old: k for k, old in enumerate(keep)}
    links = [[new[a], new[b]] for a, b in data["links"] if a in new and b in new]
    groups = [{**g, "locked": True} if g["id"] == group else g for g in data["groups"]]
    return {**data, "groups": groups, "nodes": [data["nodes"][i] for i in keep], "links": links}


class GraphCache:
    """Rebuilds a view only when its files changed (count or newest mtime)."""

    def __init__(self):
        self._cache: Dict[str, Tuple[Tuple[int, float], Dict[str, Any]]] = {}
        self._lock = threading.Lock()

    def get(self, view: str, root: Path) -> Dict[str, Any]:
        files = list(_walk_brain(root) if view == "brain" else _walk_wiki(root)) if root.is_dir() else []
        sig = (len(files), max((p.stat().st_mtime for p in files), default=0.0))
        with self._lock:
            hit = self._cache.get(view)
            if hit and hit[0] == sig:
                return labelled(hit[1])
        data = build(view, root)
        with self._lock:
            self._cache[view] = (sig, data)
        return labelled(data)


def resolve_note(view: str, note_id: Any, root: Path) -> Path:
    """A note id from a request → its file, only if it is a real note of that view inside *root*."""
    if view not in VIEWS or not isinstance(note_id, str) or not 0 < len(note_id) <= 400:
        raise NoteNotFound("no such note")
    if "\x00" in note_id or "\\" in note_id or note_id.startswith("/") or ":" in note_id:
        raise NoteNotFound("no such note")
    parts = note_id.split("/")
    if any(p in ("", ".", "..") or p.startswith(".") for p in parts):
        raise NoteNotFound("no such note")
    if view == "brain":
        if len(parts) != 2 or parts[0] not in BRAIN_DIRS:
            raise NoteNotFound("no such note")
    elif _excluded_top(parts[0]) or (len(parts) == 1 and f"{parts[0]}.md" in WIKI_SKIP_FILES):
        raise NoteNotFound("no such note")
    path = root / (note_id + ".md")
    try:
        real_root = root.resolve(strict=True)
        real = path.resolve(strict=True)
    except (OSError, RuntimeError):
        raise NoteNotFound("no such note") from None
    if real_root not in real.parents or not real.is_file() or path.is_symlink():
        raise NoteNotFound("no such note")
    return real
