"""Read a note for the reader, and save an edit.

- wiki notes are plain files: saved in place only when the file still has the hash the editor opened
  (else Conflict); nothing else under the wiki root is ever written.
- brain notes are shown from the file on disk and saved through gbrain (see gbrain.py).
"""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
from typing import Any, Dict, Optional

from .graph import VIEWS, TITLE_RE, resolve_note
from .i18n import t

MAX_NOTE = 4 * 1024 * 1024


class Conflict(Exception):
    def __init__(self, current_hash: str):
        super().__init__("conflict")
        self.current_hash = current_hash


def digest(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def read(view: str, note_id: str, root: Path) -> Dict[str, Any]:
    path = resolve_note(view, note_id, root)
    data = path.read_bytes()
    if len(data) > MAX_NOTE:
        raise ValueError("note too large")
    text = data.decode("utf-8", errors="replace")
    title = path.stem
    if view == "brain":
        m = TITLE_RE.search(text[:2000])
        if m:
            title = m.group(1).strip().strip("\"'")
    return {"view": view, "id": note_id, "title": title, "text": text, "hash": digest(data),
            "mtime": path.stat().st_mtime, "label": t(VIEWS[view]["label"]), "fm": frontmatter_view(text)}


def save_wiki(note_id: str, text: str, base_hash: str, root: Path, overwrite: bool = False) -> Dict[str, Any]:
    """Write *text* over an existing wiki note. Refuses (Conflict) when the file changed since it was
    opened, unless the user chose to overwrite."""
    if not isinstance(text, str) or len(text.encode("utf-8")) > MAX_NOTE:
        raise ValueError("bad text")
    path = resolve_note("wiki", note_id, root)
    current = digest(path.read_bytes())
    if not overwrite and current != base_hash:
        raise Conflict(current)
    data = text.encode("utf-8")
    with open(path, "r+b") as fh:          # the existing file only: never creates one
        fh.write(data)
        fh.truncate()
    return {"hash": digest(data), "mtime": path.stat().st_mtime}


# ── frontmatter ──────────────────────────────────────────────────────────────
_CLOSE = re.compile(r"^---[ \t]*(\r?\n|$)", re.M)


class BadFrontmatter(ValueError):
    pass


def split_frontmatter(text: str) -> Dict[str, Any]:
    """{"present", "open", "inner", "close", "body"} with open + inner + close + body == text exactly.
    A block starts at the very first line `---` and ends at the next line that is `---`."""
    m = re.match(r"---[ \t]*(\r?\n)", text)
    if not m:
        return {"present": False, "open": "", "inner": "", "close": "", "body": text}
    c = _CLOSE.search(text, m.end())
    if not c:
        return {"present": False, "open": "", "inner": "", "close": "", "body": text}
    return {"present": True, "open": text[:m.end()], "inner": text[m.end():c.start()], "close": c.group(0),
            "body": text[c.end():], "eol": m.group(1)}


def replace_frontmatter(text: str, inner: Optional[str]) -> str:
    """*text* with only its frontmatter block replaced (None removes nothing: returns *text*). The body keeps
    every byte. Without a block, one is added at the top using the file's line ending."""
    if inner is None:
        return text
    parts = split_frontmatter(text)
    if parts["present"]:
        eol = parts["eol"]
        if inner and not inner.endswith("\n"):
            inner += eol
        return parts["open"] + inner + parts["close"] + parts["body"]
    eol = "\r\n" if "\r\n" in text else "\n"
    if inner and not inner.endswith("\n"):
        inner += eol
    return f"---{eol}{inner}---{eol}" + text


def _load_yaml(inner: str) -> Any:
    try:
        from hermes_yaml import safe_load  # type: ignore
    except ImportError:
        import yaml  # type: ignore  # dev/test only

        return yaml.safe_load(inner)
    return safe_load(inner)


def parse_frontmatter(inner: str) -> Dict[str, Any]:
    """The block as a mapping; BadFrontmatter (with the parser's reason) when it is not one."""
    try:
        doc = _load_yaml(inner)
    except Exception as exc:  # any YAML failure (ruamel raises more than YAMLError)
        reason = " ".join(str(exc).split())[:240]
        raise BadFrontmatter(t("yaml_unreadable", reason=reason)) from None
    if doc is None:
        return {}
    if not isinstance(doc, dict):
        raise BadFrontmatter(t("yaml_not_mapping"))
    return doc


def _shown(value: Any) -> Any:
    if value is None:
        return ""
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (list, tuple)):
        return [str(_shown(v)) if not isinstance(v, (list, dict)) else json.dumps(v, ensure_ascii=False, default=str) for v in value]
    if isinstance(value, dict):
        return json.dumps(value, ensure_ascii=False, default=str)
    return str(value)


def frontmatter_view(text: str) -> Dict[str, Any]:
    """What the reader's 속성 toggle shows: the raw block and its entries in file order."""
    parts = split_frontmatter(text)
    out: Dict[str, Any] = {"present": parts["present"], "raw": parts["inner"], "entries": [], "error": None}
    if parts["present"]:
        try:
            out["entries"] = [{"key": str(k), "value": _shown(v)} for k, v in parse_frontmatter(parts["inner"]).items()]
        except BadFrontmatter as exc:
            out["error"] = str(exc)
    return out


def check_frontmatter(text: str) -> None:
    """Refuse a save whose frontmatter is not a YAML mapping."""
    parts = split_frontmatter(text)
    if parts["present"]:
        parse_frontmatter(parts["inner"])
