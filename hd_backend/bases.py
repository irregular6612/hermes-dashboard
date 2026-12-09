"""Obsidian Bases (.base files) for the reader: find a base by name, evaluate its table views over the wiki notes.

Read-only. Only the subset this vault uses is understood:
- views of type table: name, filters, order (columns), sort; base-level filters, properties (displayName), formulas
- filters: and / or / not trees whose leaves are expressions
- expressions: == != > < >= <=, && ||, !, parentheses; file.{name,basename,path,ext,folder,mtime};
  note["key"], note.key or a bare key; formula.X; link("x"); methods startsWith, endsWith, contains,
  containsAny, containsAll, isEmpty, lower; string / number / true / false / null literals.
Anything not understood evaluates to None, so a clause using it simply does not match; a base never errors the page.
Rows are notes under the wiki root (file.path is vault-relative, e.g. "Public/AI/Papers/X.md").
"""

from __future__ import annotations

import datetime as dt
import json
import os
import re
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Tuple

from .i18n import t
from .notes import parse_frontmatter, split_frontmatter, _load_yaml

MAX_ROWS = 2000
SKIP_DIRS = {"_generated", "_tools"}


class BaseNotFound(Exception):
    pass


# ── where bases live ──────────────────────────────────────────────────────────

def base_dirs(wiki_root: Path) -> List[Path]:
    """Bases are kept in <vault>/_wiki/bases; a few may still sit inside the wiki itself."""
    return [wiki_root.parent / "_wiki" / "bases", wiki_root]


def find_base(name: Any, wiki_root: Path) -> Path:
    """A link target ("Reasoning.base", "AI/Reasoning", "x.base|alias") → the .base file with that basename."""
    if not isinstance(name, str) or not 0 < len(name) <= 300 or "\x00" in name:
        raise BaseNotFound(name)
    want = name.strip().lstrip("!").removeprefix("[[").removesuffix("]]")
    want = want.split("|")[0].split("#")[0].strip().replace("\\", "/").split("/")[-1].lower()
    if not want.endswith(".base"):
        want += ".base"
    for d in base_dirs(wiki_root):
        if not d.is_dir():
            continue
        for dirpath, dirnames, filenames in os.walk(d):
            dirnames[:] = [x for x in dirnames if not x.startswith(".")]
            for f in filenames:
                if f.lower() == want:
                    return Path(dirpath) / f
    raise BaseNotFound(name)


# ── notes (frontmatter cached by mtime) ───────────────────────────────────────

_cache: Dict[str, Tuple[float, Dict[str, Any]]] = {}


def _props(path: Path, mtime: float) -> Dict[str, Any]:
    key = str(path)
    hit = _cache.get(key)
    if hit and hit[0] == mtime:
        return hit[1]
    props: Dict[str, Any] = {}
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as fh:
            head = fh.read(64 * 1024)
        parts = split_frontmatter(head)
        if parts["present"]:
            props = parse_frontmatter(parts["inner"])
    except Exception:  # unreadable or bad YAML: the note still shows, with no properties
        props = {}
    _cache[key] = (mtime, props)
    return props


def _notes(wiki_root: Path):
    vault = wiki_root.parent
    for dirpath, dirnames, filenames in os.walk(wiki_root):
        dirnames[:] = sorted(x for x in dirnames if not x.startswith(".") and x not in SKIP_DIRS)
        for f in sorted(filenames):
            if not f.endswith(".md") or f.startswith("."):
                continue
            p = Path(dirpath) / f
            try:
                st = p.stat()
            except OSError:
                continue
            rel = p.relative_to(vault).as_posix()
            yield {
                "file": {"name": f, "basename": p.stem, "path": rel, "ext": "md",
                         "folder": p.parent.relative_to(vault).as_posix(),
                         "mtime": dt.datetime.fromtimestamp(st.st_mtime)},
                "note": _props(p, st.st_mtime),
                "id": p.relative_to(wiki_root).with_suffix("").as_posix(),
            }


# ── expressions ───────────────────────────────────────────────────────────────

class Link:
    def __init__(self, target: str):
        self.target = target

    def key(self) -> str:
        return _link_key(self.target)


def _link_key(s: str) -> str:
    """[[AI/X.base|alias]], "X.base", "x" → "x.base"/"x": the basename, lowercased, without .md."""
    s = s.strip()
    m = re.fullmatch(r"!?\[\[([^\]]*)\]\]", s)
    if m:
        s = m.group(1)
    s = s.split("|")[0].split("#")[0].strip().split("/")[-1].lower()
    return s[:-3] if s.endswith(".md") else s


_TOKEN = re.compile(r'\s*(?:(?P<str>"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\')|(?P<num>\d+(?:\.\d+)?)'
                    r'|(?P<op>==|!=|>=|<=|&&|\|\||[<>!().,\[\]])|(?P<id>[A-Za-z_\u0080-￿][\w\u0080-￿-]*))')


def _tokens(src: str) -> List[Tuple[str, Any]]:
    out, i, src = [], 0, src.strip()
    while i < len(src):
        m = _TOKEN.match(src, i)
        if not m or m.end() == i:
            raise ValueError(f"cannot read {src[i:i + 20]!r}")
        i = m.end()
        if m.group("str") is not None:
            out.append(("str", json.loads('"' + m.group("str")[1:-1].replace('\\\'', "'") + '"')))
        elif m.group("num") is not None:
            out.append(("num", float(m.group("num"))))
        elif m.group("op") is not None:
            out.append(("op", m.group("op")))
        else:
            out.append(("id", m.group("id")))
        while i < len(src) and src[i].isspace():
            i += 1
    return out


class _Parser:
    """Recursive descent → nested tuples: ("lit", v) ("name", n) ("get", obj, key) ("call", fn, args)
    ("method", obj, name, args) ("not", x) ("and"/"or", a, b) ("cmp", op, a, b)."""

    def __init__(self, src: str):
        self.t = _tokens(src)
        self.i = 0

    def peek(self, v: Optional[str] = None):
        if self.i >= len(self.t):
            return None
        tok = self.t[self.i]
        return tok if v is None or (tok[0] == "op" and tok[1] == v) else None

    def take(self, v: str):
        if not self.peek(v):
            raise ValueError(f"expected {v}")
        self.i += 1

    def parse(self):
        node = self.or_()
        if self.i != len(self.t):
            raise ValueError("trailing input")
        return node

    def or_(self):
        a = self.and_()
        while self.peek("||"):
            self.i += 1
            a = ("or", a, self.and_())
        return a

    def and_(self):
        a = self.unary()
        while self.peek("&&"):
            self.i += 1
            a = ("and", a, self.unary())
        return a

    def unary(self):
        if self.peek("!"):
            self.i += 1
            return ("not", self.unary())
        a = self.postfix()
        tok = self.peek()
        if tok and tok[0] == "op" and tok[1] in ("==", "!=", ">", "<", ">=", "<="):
            self.i += 1
            return ("cmp", tok[1], a, self.postfix())
        return a

    def args(self):
        out = []
        self.take("(")
        if not self.peek(")"):
            out.append(self.or_())
            while self.peek(","):
                self.i += 1
                out.append(self.or_())
        self.take(")")
        return out

    def postfix(self):
        a = self.primary()
        while True:
            if self.peek("."):
                self.i += 1
                tok = self.t[self.i] if self.i < len(self.t) else None
                if not tok or tok[0] != "id":
                    raise ValueError("expected a name after .")
                self.i += 1
                a = ("method", a, tok[1], self.args()) if self.peek("(") else ("get", a, ("lit", tok[1]))
            elif self.peek("["):
                self.i += 1
                key = self.or_()
                self.take("]")
                a = ("get", a, key)
            elif self.peek("(") and a[0] == "name":
                a = ("call", a[1], self.args())
            else:
                return a

    def primary(self):
        tok = self.peek()
        if tok is None:
            raise ValueError("unexpected end")
        self.i += 1
        kind, v = tok
        if kind in ("str", "num"):
            return ("lit", v)
        if kind == "id":
            return ("lit", {"true": True, "false": False, "null": None}[v]) if v in ("true", "false", "null") else ("name", v)
        if v == "(":
            node = self.or_()
            self.take(")")
            return node
        raise ValueError(f"unexpected {v}")


_parsed: Dict[str, Any] = {}


def parse(src: str):
    if src not in _parsed:
        try:
            _parsed[src] = _Parser(src).parse()
        except (ValueError, KeyError, json.JSONDecodeError):
            _parsed[src] = ("lit", None)
    return _parsed[src]


def _num(v: Any) -> Optional[float]:
    if isinstance(v, bool):
        return None
    if isinstance(v, (int, float)):
        return float(v)
    if isinstance(v, str):
        try:
            return float(v.strip())
        except ValueError:
            return None
    return None


def _eq(a: Any, b: Any) -> bool:
    if isinstance(a, Link) or isinstance(b, Link):
        ka = a.key() if isinstance(a, Link) else _link_key(str(a)) if a is not None else None
        kb = b.key() if isinstance(b, Link) else _link_key(str(b)) if b is not None else None
        return ka == kb
    if isinstance(a, list) or isinstance(b, list):
        return a == b
    na, nb = _num(a), _num(b)
    if na is not None and nb is not None:
        return na == nb
    if isinstance(a, (dt.date, dt.datetime)) or isinstance(b, (dt.date, dt.datetime)):
        return str(a) == str(b)
    return a == b


def _contains(hay: Any, needle: Any) -> bool:
    if hay is None:
        return False
    if isinstance(hay, list):
        return any(_eq(x, needle) for x in hay)
    if isinstance(needle, Link):   # "[[A.base]], [[B.base]]" in one text property counts each link
        return isinstance(hay, str) and any(_link_key(x) == needle.key() for x in re.findall(r"\[\[[^\]]*\]\]", hay))
    return str(needle) in str(hay)


def _method(obj: Any, name: str, args: List[Any]) -> Any:
    if name == "contains":
        return _contains(obj, args[0]) if args else None
    if name == "containsAny":
        return any(_contains(obj, a) for a in args)
    if name == "containsAll":
        return all(_contains(obj, a) for a in args)
    if name == "isEmpty":
        return obj in (None, "", []) or obj == {}
    if obj is None:
        return None
    if name == "startsWith" and args:
        return str(obj).startswith(str(args[0]))
    if name == "endsWith" and args:
        return str(obj).endswith(str(args[0]))
    if name == "lower":
        return str(obj).lower()
    return None


class _Row:
    def __init__(self, row: Dict[str, Any], formulas: Dict[str, str]):
        self.row = row
        self.formulas = formulas
        self.memo: Dict[str, Any] = {}
        self.busy: set = set()

    def formula(self, name: str) -> Any:
        if name in self.memo:
            return self.memo[name]
        if name not in self.formulas or name in self.busy:
            return None
        self.busy.add(name)
        try:
            v = self.eval(parse(str(self.formulas[name])))
        finally:
            self.busy.discard(name)
        self.memo[name] = v
        return v

    def eval(self, n) -> Any:
        try:
            return self._eval(n)
        except (TypeError, ValueError, IndexError, KeyError, AttributeError):
            return None

    def _eval(self, n) -> Any:
        op = n[0]
        if op == "lit":
            return n[1]
        if op == "name":
            if n[1] == "file":
                return self.row["file"]
            if n[1] == "note":
                return self.row["note"]
            if n[1] == "formula":
                return _Formulas(self)
            return self.row["note"].get(n[1])           # a bare name is a note property
        if op == "get":
            obj, key = self._eval(n[1]), self._eval(n[2])
            if isinstance(obj, _Formulas):
                return obj.row.formula(str(key))
            return obj.get(key) if isinstance(obj, dict) else None
        if op == "call":
            args = [self._eval(a) for a in n[2]]
            return Link(str(args[0])) if n[1] == "link" and args else None
        if op == "method":
            return _method(self._eval(n[1]), n[2], [self._eval(a) for a in n[3]])
        if op == "not":
            return not _truthy(self._eval(n[1]))
        if op == "and":
            return _truthy(self._eval(n[1])) and _truthy(self._eval(n[2]))
        if op == "or":
            return _truthy(self._eval(n[1])) or _truthy(self._eval(n[2]))
        if op == "cmp":
            a, b = self._eval(n[2]), self._eval(n[3])
            if n[1] == "==":
                return _eq(a, b)
            if n[1] == "!=":
                return not _eq(a, b)
            na, nb = _num(a), _num(b)
            if na is None or nb is None:
                if a is None or b is None:
                    return False
                na, nb = str(a), str(b)
            return {">": na > nb, "<": na < nb, ">=": na >= nb, "<=": na <= nb}[n[1]]
        return None


class _Formulas:
    def __init__(self, row: _Row):
        self.row = row


def _truthy(v: Any) -> bool:
    return bool(v) and v != "false"


def matches(flt: Any, row: _Row) -> bool:
    """An and/or/not tree (or one expression string) against one note; None/empty means no filter."""
    if flt is None or flt == {} or flt == []:
        return True
    if isinstance(flt, str):
        return _truthy(row.eval(parse(flt)))
    if isinstance(flt, bool):
        return flt
    if isinstance(flt, dict):
        ok = True
        if "and" in flt:
            ok = ok and all(matches(x, row) for x in flt["and"] or [])
        if "or" in flt:
            ok = ok and any(matches(x, row) for x in flt["or"] or [])
        if "not" in flt:
            ok = ok and not any(matches(x, row) for x in flt["not"] or [])
        return ok
    if isinstance(flt, list):
        return all(matches(x, row) for x in flt)
    return False


# ── views ─────────────────────────────────────────────────────────────────────

FILE_LABELS = {"file.name": "f_name", "file.basename": "f_name", "file.path": "f_path", "file.folder": "f_folder",
               "file.mtime": "f_mtime", "file.ext": "f_ext"}                # i18n keys


def _column(key: str) -> str:
    """"Topic" → "note.Topic"; file./formula./note. keys stay."""
    return key if key.split(".", 1)[0] in ("file", "note", "formula") and "." in key else f"note.{key}"


def _value(col: str, row: _Row) -> Any:
    kind, _, name = col.partition(".")
    if kind == "file":
        return row.row["file"]["basename"] if name == "name" else row.row["file"].get(name)
    if kind == "formula":
        return row.formula(name)
    return row.row["note"].get(name)


def _cell(v: Any) -> Any:
    """JSON for the table: strings, numbers, lists of strings; dates as ISO; None stays None."""
    if v is None or isinstance(v, (str, int, float)) and not isinstance(v, bool):
        return v
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, dt.datetime):
        return v.strftime("%Y-%m-%d %H:%M")
    if isinstance(v, dt.date):
        return v.isoformat()
    if isinstance(v, Link):
        return f"[[{v.target}]]"
    if isinstance(v, (list, tuple)):
        return [x if isinstance(x, str) else json.dumps(_cell(x), ensure_ascii=False, default=str) for x in v]
    return json.dumps(v, ensure_ascii=False, default=str)


def _sort_key(v: Any):
    if v is None or v == "" or v == []:
        return (2, 0, "")
    if isinstance(v, list):
        v = ", ".join(map(str, v))
    n = _num(v)
    if n is not None:
        return (0, n, "")
    return (1, 0, str(v).lower())


def view(name: Any, wiki_root: Path) -> Dict[str, Any]:
    path = find_base(name, wiki_root)
    try:
        doc = _load_yaml(path.read_text(encoding="utf-8")) or {}
    except Exception as exc:
        return {"name": path.name, "views": [], "error": t("base_unreadable", reason=' '.join(str(exc).split())[:200])}
    if not isinstance(doc, dict):
        doc = {}
    props = doc.get("properties") or {}
    formulas = {str(k): v for k, v in (doc.get("formulas") or {}).items()}
    notes = list(_notes(wiki_root))
    out_views = []
    for v in doc.get("views") or []:
        if not isinstance(v, dict):
            continue
        cols = [_column(str(c)) for c in (v.get("order") or ["file.name"])]
        rows = []
        for n in notes:
            r = _Row(n, formulas)
            if matches(doc.get("filters"), r) and matches(v.get("filters"), r):
                rows.append(r)
        for s in reversed(v.get("sort") or []):
            if isinstance(s, dict) and s.get("property"):
                col = _column(str(s["property"]))
                rows.sort(key=lambda r: _sort_key(_value(col, r)), reverse=str(s.get("direction", "ASC")).upper() == "DESC")
        label = lambda c: ((props.get(c) or props.get(c.split(".", 1)[1]) or {}).get("displayName")
                           or (t(FILE_LABELS[c]) if c in FILE_LABELS else None) or c.split(".", 1)[1])
        out_views.append({
            "name": str(v.get("name") or "Table"),
            "type": str(v.get("type") or "table"),
            "columns": [{"key": c, "label": str(label(c))} for c in cols],
            "rows": [{"id": r.row["id"], "name": r.row["file"]["basename"], "cells": [_cell(_value(c, r)) for c in cols]}
                     for r in rows[:MAX_ROWS]],
            "total": len(rows),
        })
    return {"name": path.name, "views": out_views, "error": None}
