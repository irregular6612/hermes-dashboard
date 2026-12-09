"""Video/podcast notes made by the media-note skill (template-id: media-v1), shown as a board by Reading-Status.

The only write is the user's own move of a card: it rewrites the `Reading-Status` value (as a list) of that note's
frontmatter, keeping every other byte, and only if the file still has the hash the board
read (else Conflict). No other key is ever touched (in particular never `publish`).
"""

from __future__ import annotations

import hashlib
import re
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

from .graph import NoteNotFound, resolve_note
from .i18n import t

STATUS_VALUE = {"todo": "☑️ Not Started", "doing": "▶️ In progress", "done": "✅ Done"}


def columns() -> List[Dict[str, str]]:
    """The board's three columns, labelled in the current language."""
    return [{"id": k, "label": t(f"media_{k}")} for k in ("todo", "doing", "done")]


FIELDS = ("Speaker", "Channel", "Published-Date", "Video-Duration", "Topic", "Comment", "URL", "quality-status",
          "source-coverage", "Review-Date")
FM_LINE = re.compile(rb"^([A-Za-z][A-Za-z0-9_-]*):[ \t]?(.*?)(\r?\n)?$")
LIST_ITEM = re.compile(rb"^[ \t]+-[ \t]*(.*?)[ \t]*\r?$")


class Conflict(Exception):
    pass


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def unquote(value: str) -> str:
    v = value.strip()
    if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
        return v[1:-1]
    return v


def frontmatter_span(data: bytes) -> Optional[Tuple[int, int]]:
    """(start, end) byte offsets of the frontmatter lines between the opening and closing `---`."""
    if not (data.startswith(b"---\n") or data.startswith(b"---\r\n")):
        return None
    start = data.index(b"\n") + 1
    m = re.compile(rb"^---[ \t]*\r?$", re.M).search(data, start)
    return (start, m.start()) if m else None


def frontmatter(data: bytes) -> Dict[str, str]:
    span = frontmatter_span(data)
    out: Dict[str, str] = {}
    if not span:
        return out
    key = None
    for raw in data[span[0]:span[1]].splitlines():
        item = LIST_ITEM.match(raw)
        if item and key:   # `Key:` then `  - value` lines, as Obsidian writes list properties
            v = unquote(item.group(1).decode("utf-8", "replace"))
            out[key] = f"{out[key]}, {v}" if out[key] else v
            continue
        m = FM_LINE.match(raw)
        key = None
        if m:
            key = m.group(1).decode("utf-8", "replace")
            out[key] = unquote(m.group(2).decode("utf-8", "replace"))
    return out


def status_of(value: Optional[str]) -> str:
    """Reading-Status (quoted or not, with or without its emoji; empty = not started) → todo | doing | done."""
    v = unquote(value or "").lower()
    if "✅" in v or "done" in v or "완료" in v or "본 것" in v:
        return "done"
    if "▶" in v or "progress" in v or "보는 중" in v:
        return "doing"
    return "todo"


def set_status_bytes(data: bytes, status: str) -> bytes:
    """*data* with only its frontmatter `Reading-Status` value replaced. The value is written as a one-item list
    (`Reading-Status:` then `  - ✅ Done`), the form Obsidian saves for this list property; a one-line value or
    the old list items are replaced whole, so no stray item is left behind."""
    if status not in STATUS_VALUE:
        raise ValueError("status")
    span = frontmatter_span(data)
    if not span:
        raise ValueError("no frontmatter")
    m = re.compile(rb"^Reading-Status:[^\r\n]*(\r?)\n((?:[ \t]+-[^\n]*\n)*)", re.M).search(data, span[0], span[1])
    if not m:
        raise ValueError("no Reading-Status line")
    eol = m.group(1) + b"\n"
    new = STATUS_VALUE[status].encode("utf-8")
    return data[:m.start()] + b"Reading-Status:" + eol + b"  - " + new + eol + data[m.end():]


def _media_root(wiki_root: Path, media_dir: str) -> str:
    rel = media_dir.strip().strip("/")
    if not rel or any(p in ("", ".", "..") or p.startswith(".") for p in rel.split("/")):
        raise ValueError("bad media_dir")
    return rel


def resolve_media(note_id: Any, wiki_root: Path, media_dir: str) -> Path:
    """A media note id ("Media/<title>") → its file, only inside the media folder and only a media-v1 note."""
    rel = _media_root(wiki_root, media_dir)
    if not isinstance(note_id, str) or not note_id.startswith(rel + "/"):
        raise NoteNotFound("no such note")
    path = resolve_note("wiki", note_id, wiki_root)
    folder = (wiki_root / rel).resolve()
    if folder not in path.parents:
        raise NoteNotFound("no such note")
    if frontmatter(path.read_bytes()[:8192]).get("template-id") != "media-v1":
        raise NoteNotFound("no such note")
    return path


def list_notes(wiki_root: Path, media_dir: str) -> List[Dict[str, Any]]:
    rel = _media_root(wiki_root, media_dir)
    folder = wiki_root / rel
    out: List[Dict[str, Any]] = []
    if not folder.is_dir():
        return out
    for p in sorted(folder.glob("*.md")):
        if p.name.startswith(".") or p.is_symlink():
            continue
        try:
            data = p.read_bytes()
        except OSError:
            continue
        fm = frontmatter(data)
        if fm.get("template-id") != "media-v1":
            continue
        h1 = re.search(r"^# (.+)$", data.decode("utf-8", "replace"), re.M)
        topics = [t.strip() for t in fm.get("Topic", "").split(",") if t.strip()]
        url = fm.get("URL", "")
        out.append({
            "id": f"{rel}/{p.stem}", "title": h1.group(1).strip() if h1 else p.stem,
            "status": status_of(fm.get("Reading-Status")), "reading_status": fm.get("Reading-Status", ""),
            "speaker": fm.get("Speaker", ""), "channel": fm.get("Channel", ""), "published": fm.get("Published-Date", ""),
            "duration": fm.get("Video-Duration", ""), "comment": fm.get("Comment", ""), "topics": topics,
            "url": url if re.match(r"^https?://", url) else "", "quality": fm.get("quality-status", ""),
            "coverage": fm.get("source-coverage", ""), "review_date": fm.get("Review-Date", ""),
            "hash": digest(data), "mtime": p.stat().st_mtime,
        })
    return out


def set_status(note_id: str, status: str, base_hash: str, wiki_root: Path, media_dir: str) -> Dict[str, Any]:
    path = resolve_media(note_id, wiki_root, media_dir)
    data = path.read_bytes()
    if digest(data) != base_hash:
        raise Conflict()
    new = set_status_bytes(data, status)
    with open(path, "r+b") as fh:                     # the existing file only
        fh.write(new)
        fh.truncate()
    return {"id": note_id, "status": status, "hash": digest(new)}
