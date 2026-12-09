"""Google Calendar (read-only) for the schedule panels.

Hermes owns the OAuth grant: plugin.yaml declares the user's own Google client under `oauth:` (id `google`),
the user signs in once with `hermes auth add hermes-dashboard:google`, and every API call goes through
hermes_cli.plugin_provider_requests.credentialed_provider_request, which attaches the token. This module never
sees the client secret, the access token or the refresh token, and never refreshes or stores one.
"""

from __future__ import annotations

import re
import threading
import time
import urllib.parse
from datetime import datetime
from typing import Any, Callable, Dict, List, Optional, Tuple

from .http import Http, HttpFailure, call_json
from .i18n import t

OAUTH_ID = "google"
SIGN_IN = "hermes auth add hermes-dashboard:google"
API = "https://www.googleapis.com/calendar/v3"
DONE_PREFIX = re.compile(r"^\s*(✅|✔️|✔|☑️|☑)\s*")
DEFAULT_EXCLUDE = re.compile(r"birthday|생일|holiday|공휴일|휴일|contacts|연락처", re.I)
EXCLUDE_ID = re.compile(r"#(holiday|contacts|birthday)@|addressbook#contacts", re.I)
CACHE_S = 180


class GoogleNotReady(Exception):
    """Not signed in through Hermes, or the OAuth client is missing or rejected: the caller falls back to the briefing."""


def hermes_http(method: str, url: str, headers: Dict[str, str], body: Optional[bytes]) -> Tuple[int, bytes]:
    """One Calendar API request through Hermes, which attaches the user's Google sign-in."""
    if body is not None:
        raise ValueError("the calendar client sends no request bodies")
    try:
        from hermes_cli.auth_constants import AuthError  # type: ignore
        from hermes_cli.plugin_provider_requests import ProviderNotSignedIn, credentialed_provider_request  # type: ignore
    except ImportError:
        raise GoogleNotReady(t("google_no_hermes")) from None
    try:
        resp = credentialed_provider_request(OAUTH_ID, method, url, headers=headers, timeout=20)
    except ProviderNotSignedIn:
        raise GoogleNotReady(t("google_not_signed_in", command=SIGN_IN)) from None
    except AuthError as exc:
        code = getattr(exc, "code", "") or "auth_error"
        raise GoogleNotReady(t("google_auth_error", code=code)) from None
    except (PermissionError, ValueError) as exc:
        raise GoogleNotReady(t("google_refused", kind=type(exc).__name__)) from None
    except Exception as exc:  # httpx network errors, rebuilt by Hermes without the request
        raise HttpFailure(0, f"network ({type(exc).__name__})") from None
    return resp.status, resp.body


def _names(raw: str) -> List[str]:
    return [x.strip().lower() for x in (raw or "").split(",") if x.strip()]


def keep_calendar(cal: Dict[str, Any], include: List[str], exclude: List[str]) -> bool:
    name = str(cal.get("summaryOverride") or cal.get("summary") or "")
    if cal.get("hidden") or cal.get("deleted"):
        return False
    if include:
        return name.lower() in include
    if name.lower() in exclude:
        return False
    return not (DEFAULT_EXCLUDE.search(name) or EXCLUDE_ID.search(str(cal.get("id", ""))))


def to_event(ev: Dict[str, Any], cal: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """A Calendar API event → the panel's event; None for cancelled or declined ones."""
    if ev.get("status") == "cancelled":
        return None
    for a in ev.get("attendees") or []:
        if a.get("self") and a.get("responseStatus") == "declined":
            return None
    start, end = ev.get("start") or {}, ev.get("end") or {}
    all_day = "date" in start and "dateTime" not in start
    s = start.get("dateTime") or start.get("date")
    e = end.get("dateTime") or end.get("date") or s
    if not s:
        return None
    if all_day:
        s, e = f"{s}T00:00:00", f"{e}T00:00:00"
    else:
        s = datetime.fromisoformat(s.replace("Z", "+00:00")).astimezone().replace(tzinfo=None).isoformat()
        e = datetime.fromisoformat(e.replace("Z", "+00:00")).astimezone().replace(tzinfo=None).isoformat()
    title = str(ev.get("summary") or t("untitled"))
    done = bool(DONE_PREFIX.match(title))
    return {"title": DONE_PREFIX.sub("", title) if done else title, "start": s, "end": e, "all_day": all_day,
            "location": str(ev.get("location") or "")[:200], "calendar": str(cal.get("summaryOverride") or cal.get("summary") or ""),
            "color": ev.get("backgroundColor") or cal.get("backgroundColor"), "done": done}


class GoogleCalendar:
    def __init__(self, http: Http = hermes_http, include: str = "", exclude: str = "",
                 clock: Callable[[], float] = time.time):
        self.http, self.clock = http, clock
        self.include, self.exclude = _names(include), _names(exclude)
        self._cache: Dict[str, Any] = {}
        self._lock = threading.Lock()
        self.last_error: Optional[str] = None
        self.connected = False

    def status(self) -> Dict[str, Any]:
        return {"connected": self.connected, "error": self.last_error, "sign_in": SIGN_IN}

    def events(self, start: datetime, end: datetime) -> List[Dict[str, Any]]:
        key = f"{start.isoformat()}|{end.isoformat()}"
        with self._lock:
            hit = self._cache.get(key)
            if hit and hit[0] > self.clock():
                return hit[1]
            try:
                cals = call_json(self.http, "GET", f"{API}/users/me/calendarList?minAccessRole=reader", {}).get("items") or []
            except GoogleNotReady as exc:
                self.connected, self.last_error = False, str(exc)
                raise
            except HttpFailure as exc:
                self.last_error = t("google_unreadable", detail=exc.status or exc.detail)
                raise
            self.connected = True
            out: List[Dict[str, Any]] = []
            t0 = start.astimezone().isoformat()
            t1 = end.astimezone().isoformat()
            for cal in cals:
                if not keep_calendar(cal, self.include, self.exclude):
                    continue
                query = urllib.parse.urlencode({"timeMin": t0, "timeMax": t1, "singleEvents": "true",
                                                "orderBy": "startTime", "maxResults": 250})
                cid = urllib.parse.quote(str(cal.get("id", "")), safe="")
                for ev in call_json(self.http, "GET", f"{API}/calendars/{cid}/events?{query}", {}).get("items") or []:
                    item = to_event(ev, cal)
                    if item:
                        out.append(item)
            out.sort(key=lambda e: e["start"])
            self._cache[key] = (self.clock() + CACHE_S, out)
            self.last_error = None
            return out


class GoogleCalendarProvider:
    """Live events when Google is signed in through Hermes; the briefing text otherwise (with a notice)."""

    name = "google"

    def __init__(self, google: GoogleCalendar, fallback: Any):
        self.google, self.fallback = google, fallback

    def list_events(self, start: datetime, end: datetime) -> Dict[str, Any]:
        try:
            return {"provider": self.name, "live": True, "notice": None, "events": self.google.events(start, end),
                    "unplaced": [], "google": self.google.status()}
        except GoogleNotReady:
            out = self.fallback.list_events(start, end)
            return {**out, "google": self.google.status()}
        except HttpFailure:
            out = self.fallback.list_events(start, end)
            return {**out, "notice": t("briefing_instead", why=self.google.last_error), "google": self.google.status()}
