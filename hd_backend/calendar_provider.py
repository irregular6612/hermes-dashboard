"""Where the schedule comes from. A provider answers list_events(start, end).

Today only the fallback exists: the morning briefing's `schedule` and `week` sections (text lines such as
"14:00–15:00 · Lab meeting · Lab calendar"). A live provider (Google Calendar, Notion Calendar, …) plugs in
by implementing the same method and being named in the `calendar_provider` setting.

Result shape:
  {"provider": str, "live": bool, "notice": str|None,
   "events": [{"title", "start", "end", "all_day", "location", "calendar", "color"}],   # ISO local times
   "unplaced": [{"title", "tone"}]}                                                       # lines with no time
"""

from __future__ import annotations

import re
from datetime import date, datetime, timedelta
from typing import Any, Callable, Dict, List, Optional, Protocol

from .i18n import t

TIME_RANGE = re.compile(r"^\s*(\d{1,2}):(\d{2})\s*(?:[–—~-]\s*(\d{1,2}):(\d{2}))?\s*(?:·|-|\s)\s*(.+)$")
DATE_PREFIX = re.compile(r"^\s*(?:(\d{4})-)?(\d{1,2})[/.-](\d{1,2})\.?\s*(?:\([^)]*\)|[월화수목금토일](?:요일)?)?\s*(?:·\s*)?(.*)$")
BRIEFING_DATE = re.compile(r"(\d{4}-\d{2}-\d{2})")


class CalendarProvider(Protocol):
    name: str

    def list_events(self, start: datetime, end: datetime) -> Dict[str, Any]:
        ...


def _split_title(rest: str) -> Dict[str, str]:
    parts = [p.strip() for p in rest.split(" · ") if p.strip()]
    title = parts[0] if parts else rest.strip()
    return {"title": title, "calendar": parts[-1] if len(parts) > 1 else "", "location": " · ".join(parts[1:-1])}


def parse_line(text: str, day: date) -> Optional[Dict[str, Any]]:
    """One briefing line on *day* → an event, or None when it has no clock time."""
    m = TIME_RANGE.match(text)
    if not m:
        return None
    h1, m1, h2, m2, rest = m.groups()
    try:
        start = datetime(day.year, day.month, day.day, int(h1), int(m1))
        end = datetime(day.year, day.month, day.day, int(h2), int(m2)) if h2 else start + timedelta(hours=1)
    except ValueError:
        return None
    if end <= start:
        end += timedelta(days=1)
    return {**_split_title(rest), "start": start.isoformat(), "end": end.isoformat(), "all_day": False, "color": None}


def parse_dated_line(text: str, today: date) -> Optional[Dict[str, Any]]:
    """A week line that starts with a date ("12/01(월) 14:00–15:00 · …" or "2026-12-01 · …")."""
    m = DATE_PREFIX.match(text)
    if not m:
        return None
    year, month, dom, rest = m.groups()
    try:
        day = date(int(year) if year else today.year, int(month), int(dom))
    except ValueError:
        return None
    if not year and day < today - timedelta(days=180):
        day = date(day.year + 1, day.month, day.day)
    timed = parse_line(rest, day)
    if timed:
        return timed
    if not rest.strip():
        return None
    start = datetime(day.year, day.month, day.day)
    return {**_split_title(rest), "start": start.isoformat(), "end": (start + timedelta(days=1)).isoformat(),
            "all_day": True, "color": None}


class BriefingCalendarProvider:
    """Reads the `schedule` and `week` sections the morning briefing wrote (not live)."""

    name = "briefing"

    def __init__(self, read_section: Callable[[str], Optional[Dict[str, Any]]],
                 today: Callable[[], date] = lambda: datetime.now().date()):
        self._read, self._today = read_section, today

    def list_events(self, start: datetime, end: datetime) -> Dict[str, Any]:
        today = self._today()
        events: List[Dict[str, Any]] = []
        unplaced: List[Dict[str, Any]] = []
        notes = []
        for sid in ("schedule", "week"):
            sec = self._read(sid)
            if not sec:
                continue
            if sec.get("error"):
                notes.append(f"{sec.get('title', sid)}: {sec['error']}")
            m = BRIEFING_DATE.search(sec.get("note") or "")
            day = date.fromisoformat(m.group(1)) if m else today
            for item in sec.get("items") or []:
                title = item.get("title", "")
                ev = parse_line(title, day) if sid == "schedule" else parse_dated_line(title, today)
                if ev:
                    if start.isoformat() <= ev["end"] and ev["start"] < end.isoformat():
                        events.append(ev)
                else:
                    unplaced.append({"title": title, "tone": item.get("tone"), "section": sid})
            if sid == "schedule" and m and day != today:
                notes.append(t("briefing_stale", month=day.month, day=day.day))
        events.sort(key=lambda e: e["start"])
        briefing = self._read("schedule") or {}
        when = BRIEFING_DATE.search(briefing.get("note") or "")
        stamp = re.search(r"\d{4}-\d{2}-\d{2} (\d{2}:\d{2})", briefing.get("note") or "")
        base = t("briefing_base") + (f" ({when.group(1)[5:].replace('-', '.')} {stamp.group(1)})" if when and stamp else "")
        return {"provider": self.name, "live": False, "notice": " · ".join([base, *notes]),
                "events": events, "unplaced": unplaced}


def make(name: str, read_section: Callable[[str], Optional[Dict[str, Any]]]) -> CalendarProvider:
    # Only the briefing fallback exists for now; an unknown name falls back to it.
    return BriefingCalendarProvider(read_section)
