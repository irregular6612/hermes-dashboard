"""The Today sections: read the sources file ($HERMES_HOME/dashboard/sources.yaml) and run each section's command.

Same contract as day-panel's `command` kind: the program runs without a shell, with no standard
input, in the sources file's folder; `{python}` becomes this interpreter; it prints one JSON object
{"items": [...], "note": ..., "total": ...}. Results are cached in memory for `refresh_minutes`.
Programs come only from the sources file, never from a request.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

ID_RE = re.compile(r"^[a-z][a-z0-9-]{0,39}$")
MAX_OUTPUT = 256 * 1024
TEXT_MAX = 300
# note: a wiki note id ("AI/Papers/Name") the dashboard opens in its reader; /note keeps it inside the wiki root.
ITEM_FIELDS = {"title", "url", "detail", "badge", "time", "time_label", "tone", "progress", "note"}
TONES = {"good", "warn", "bad", "muted"}


class SourcesError(Exception):
    pass


def _yaml_load(text: str) -> Any:
    try:
        from hermes_yaml import safe_load  # type: ignore
    except ImportError:
        import yaml  # type: ignore  # dev/test only

        return yaml.safe_load(text)
    return safe_load(text)


def load_sections(path: Path, loader: Callable[[str], Any] = _yaml_load) -> List[Dict[str, Any]]:
    """The enabled sections of the sources file, in file order. Raises SourcesError."""
    try:
        doc = loader(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        raise SourcesError(f"sources file not found: {path}") from None
    except Exception as exc:  # any YAML failure
        raise SourcesError(f"sources file is not valid YAML ({type(exc).__name__})") from None
    sections = (doc or {}).get("sections") if isinstance(doc, dict) else None
    if not isinstance(sections, list):
        raise SourcesError("sources file has no sections list")
    out, seen = [], set()
    for raw in sections:
        if not isinstance(raw, dict) or not ID_RE.match(str(raw.get("id", ""))) or raw["id"] in seen:
            continue
        seen.add(raw["id"])
        if raw.get("enabled", True) is False:
            continue
        options = raw.get("options") if isinstance(raw.get("options"), dict) else {}
        argv = options.get("argv")
        out.append({
            "id": raw["id"],
            "title": str(raw.get("title") or raw["id"]),
            "kind": raw.get("kind"),
            "argv": [str(a) for a in argv] if isinstance(argv, list) and argv else None,
            "refresh_minutes": _bounded(raw.get("refresh_minutes"), 15, 1, 1440),
            "max_items": _bounded(raw.get("max_items"), 30, 1, 50),
            "timeout_s": _bounded(raw.get("timeout_s"), 30, 1, 120),
        })
    return out


def _bounded(value: Any, default: int, lo: int, hi: int) -> int:
    return value if isinstance(value, int) and not isinstance(value, bool) and lo <= value <= hi else default


def _text(value: Any) -> Optional[str]:
    return value[:TEXT_MAX] if isinstance(value, str) else None


def clean_items(raw: Any, max_items: int) -> Dict[str, Any]:
    """Keep only well-typed fields; source output is untrusted."""
    if not isinstance(raw, dict):
        raise SourcesError("output is not a JSON object")
    items = []
    for it in raw.get("items") or []:
        if not isinstance(it, dict) or not isinstance(it.get("title"), str) or not it["title"].strip():
            continue
        item: Dict[str, Any] = {}
        for key in ITEM_FIELDS:
            v = it.get(key)
            if key == "progress":
                if isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v <= 100:
                    item[key] = v
            elif key == "tone":
                if v in TONES:
                    item[key] = v
            elif key == "url":
                if isinstance(v, str) and re.match(r"^https?://", v):
                    item[key] = v[:2000]
            elif _text(v) is not None:
                item[key] = _text(v)
        items.append(item)
    total = raw.get("total")
    return {
        "items": items[:max_items],
        "total": total if isinstance(total, int) and not isinstance(total, bool) else len(items),
        "note": _text(raw.get("note")),
    }


def run_command(argv: List[str], cwd: Path, timeout_s: int) -> Dict[str, Any]:
    argv = [sys.executable if a == "{python}" else a for a in argv]
    try:
        done = subprocess.run(argv, cwd=str(cwd), stdin=subprocess.DEVNULL, capture_output=True,
                              timeout=timeout_s, start_new_session=True, shell=False)
    except subprocess.TimeoutExpired:
        raise SourcesError(f"timed out after {timeout_s} s") from None
    except OSError as exc:
        raise SourcesError(f"could not start ({exc.strerror or type(exc).__name__})") from None
    if done.returncode != 0:
        tail = (done.stderr.decode("utf-8", "replace").strip().splitlines() or [""])[-1][:200]
        raise SourcesError(f"exit {done.returncode}" + (f": {tail}" if tail else ""))
    if len(done.stdout) > MAX_OUTPUT:
        raise SourcesError("output larger than 256 KiB")
    try:
        return json.loads(done.stdout.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        raise SourcesError("output is not JSON") from None


class Panel:
    """In-memory cache of section results, refreshed when older than the section's refresh_minutes."""

    def __init__(self, runner: Callable[[List[str], Path, int], Dict[str, Any]] = run_command,
                 clock: Callable[[], float] = time.time):
        self._runner, self._clock = runner, clock
        self._cache: Dict[str, Dict[str, Any]] = {}
        self._locks: Dict[str, threading.Lock] = {}
        self._guard = threading.Lock()
        self._pool = ThreadPoolExecutor(max_workers=4, thread_name_prefix="hd-source")

    def _lock(self, sid: str) -> threading.Lock:
        with self._guard:
            return self._locks.setdefault(sid, threading.Lock())

    def _read(self, section: Dict[str, Any], cwd: Path, force: bool) -> Dict[str, Any]:
        sid = section["id"]
        with self._lock(sid):
            cached = self._cache.get(sid)
            fresh = cached and self._clock() - cached["_at"] < section["refresh_minutes"] * 60
            if cached and fresh and not force:
                return cached
            base = {"id": sid, "title": section["title"]}
            try:
                if section["kind"] != "command" or not section["argv"]:
                    raise SourcesError(f"unsupported kind: {section['kind']}")
                data = clean_items(self._runner(section["argv"], cwd, section["timeout_s"]), section["max_items"])
                result = {**base, **data, "status": "ok", "error": None}
            except SourcesError as exc:
                keep = {k: cached[k] for k in ("items", "total", "note")} if cached and cached.get("items") else \
                    {"items": [], "total": 0, "note": None}
                result = {**base, **keep, "status": "stale" if cached and cached.get("items") else "error",
                          "error": str(exc)}
            now = self._clock()
            result["_at"] = now
            result["read_at"] = datetime.fromtimestamp(now, timezone.utc).isoformat(timespec="seconds")
            self._cache[sid] = result
            return result

    def sections(self, sections: List[Dict[str, Any]], cwd: Path, force: bool = False,
                 only: Optional[set] = None) -> List[Dict[str, Any]]:
        chosen = [s for s in sections if only is None or s["id"] in only]
        futures = [self._pool.submit(self._read, s, cwd, force) for s in chosen]
        return [{k: v for k, v in f.result().items() if k != "_at"} for f in futures]
