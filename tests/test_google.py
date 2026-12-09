from datetime import datetime

import pytest

from hermes_dashboard_backend import google_calendar as g
from hermes_dashboard_backend.calendar_provider import BriefingCalendarProvider

from fakes import FakeHttp


def test_calendar_filtering():
    assert g.keep_calendar({"summary": "Work"}, [], [])
    assert not g.keep_calendar({"summary": "Birthdays"}, [], [])
    assert not g.keep_calendar({"summary": "대한민국의 휴일", "id": "ko.south_korea#holiday@group.v.calendar.google.com"}, [], [])
    assert not g.keep_calendar({"summary": "x", "id": "addressbook#contacts@group.v.calendar.google.com"}, [], [])
    assert not g.keep_calendar({"summary": "Work"}, [], ["work"])
    assert g.keep_calendar({"summary": "Lab"}, ["lab"], []) and not g.keep_calendar({"summary": "Work"}, ["lab"], [])


def test_to_event_done_declined_cancelled_allday():
    cal = {"summary": "Lab", "backgroundColor": "#123456"}
    ev = g.to_event({"summary": "✅ 논문 읽기", "start": {"dateTime": "2026-11-30T10:00:00+09:00"},
                     "end": {"dateTime": "2026-11-30T11:00:00+09:00"}}, cal)
    assert ev["done"] and ev["title"] == "논문 읽기" and ev["calendar"] == "Lab" and ev["color"] == "#123456"
    assert g.to_event({"status": "cancelled", "start": {"date": "2026-11-30"}}, cal) is None
    assert g.to_event({"summary": "x", "attendees": [{"self": True, "responseStatus": "declined"}],
                       "start": {"date": "2026-11-30"}}, cal) is None
    allday = g.to_event({"summary": "휴가", "start": {"date": "2026-11-30"}, "end": {"date": "2026-12-01"}}, cal)
    assert allday["all_day"] and allday["start"] == "2026-11-30T00:00:00"


def _gc(http):
    return g.GoogleCalendar(http=http)


def not_signed_in(method, url, headers, body):
    raise g.GoogleNotReady("Google 캘린더 연결 전입니다. 터미널에서 `hermes auth add hermes-dashboard:google`을 실행하세요.")


def test_lists_through_the_injected_hermes_request_and_caches():
    http = FakeHttp({
        ("GET", g.API + "/users/me/calendarList"): {"items": [{"id": "lab@x", "summary": "Lab"}, {"id": "b", "summary": "Birthdays"}]},
        ("GET", g.API + "/calendars/lab%40x/events"): {"items": [
            {"summary": "미팅", "start": {"dateTime": "2026-11-30T14:00:00+09:00"}, "end": {"dateTime": "2026-11-30T15:00:00+09:00"}}]},
    })
    gc = _gc(http)
    evs = gc.events(datetime(2026, 11, 30), datetime(2026, 12, 7))
    assert [e["title"] for e in evs] == ["미팅"]
    assert not any("Birthdays" in c[1] or "/calendars/b/" in c[1] for c in http.calls)
    assert all("Authorization" not in c[2] for c in http.calls)      # Hermes attaches the token, not the plugin
    n = len(http.calls)
    gc.events(datetime(2026, 11, 30), datetime(2026, 12, 7))
    assert len(http.calls) == n                      # cached
    assert gc.status()["connected"] is True


def test_hermes_http_outside_hermes_is_not_ready():
    with pytest.raises(g.GoogleNotReady):
        g.hermes_http("GET", g.API + "/users/me/calendarList", {}, None)


def test_provider_falls_back_when_not_signed_in_or_failing():
    secs = {"schedule": {"title": "오늘 일정", "note": "2026-11-30 08:00 브리핑 기준", "items": [{"title": "09:00–10:00 · a · b"}]}}
    briefing = BriefingCalendarProvider(secs.get)
    out = g.GoogleCalendarProvider(_gc(not_signed_in), briefing).list_events(datetime(2026, 11, 30), datetime(2026, 12, 7))
    assert out["provider"] == "briefing" and not out["google"]["connected"]
    assert "hermes auth add hermes-dashboard:google" in out["google"]["error"]
    failing = FakeHttp({("GET", g.API + "/users/me/calendarList"): (500, {"error": {"message": "boom"}})})
    out = g.GoogleCalendarProvider(_gc(failing), briefing).list_events(datetime(2026, 11, 30), datetime(2026, 12, 7))
    assert out["provider"] == "briefing" and "Could not read Google Calendar (500)" in out["notice"]
