from datetime import date, datetime

from hermes_dashboard_backend import calendar_provider as cp, i18n


def test_parse_line_range_and_calendar():
    ev = cp.parse_line("14:00–15:00 · [Paper] Rebuttal 미팅 · Lab calendar", date(2026, 11, 29))
    assert ev["start"] == "2026-11-29T14:00:00" and ev["end"] == "2026-11-29T15:00:00"
    assert ev["title"] == "[Paper] Rebuttal 미팅" and ev["calendar"] == "Lab calendar"
    late = cp.parse_line("20:30–23:30 · 팀플 · Team calendar", date(2026, 11, 29))
    assert late["end"] == "2026-11-29T23:30:00"
    assert cp.parse_line("조회 불가", date(2026, 11, 29)) is None
    one = cp.parse_line("09:00 회의", date(2026, 11, 29))
    assert one["end"] == "2026-11-29T10:00:00" and one["title"] == "회의"


def test_parse_dated_line():
    ev = cp.parse_dated_line("12/01(월) 14:00–15:00 · 면담 · 연구동", date(2026, 11, 29))
    assert ev["start"] == "2026-12-01T14:00:00"
    allday = cp.parse_dated_line("2026-12-03 · IRB 마감", date(2026, 11, 29))
    assert allday["all_day"] and allday["title"] == "IRB 마감"
    assert cp.parse_dated_line("Alex/Sam: 등록된 일정 미확인", date(2026, 11, 29)) is None


def test_briefing_provider_splits_placed_and_unplaced():
    secs = {
        "schedule": {"title": "오늘 일정", "note": "2026-11-29 08:06 브리핑 기준",
                     "items": [{"title": "조회 불가", "tone": "muted"}, {"title": "14:00–15:00 · 미팅 · 랩"}]},
        "week": {"title": "이번 주", "note": "2026-11-29 08:06 브리핑 기준", "items": [{"title": "12/02 10:00 · 워크숍"}]},
    }
    p = cp.BriefingCalendarProvider(secs.get, today=lambda: date(2026, 11, 29))
    out = p.list_events(datetime(2026, 11, 29), datetime(2026, 12, 6))
    assert [e["title"] for e in out["events"]] == ["미팅", "워크숍"]
    assert out["unplaced"] == [{"title": "조회 불가", "tone": "muted", "section": "schedule"}]
    assert out["live"] is False and out["notice"].startswith("From the morning briefing (11.29 08:06)")
    stale = cp.BriefingCalendarProvider(secs.get, today=lambda: date(2026, 11, 30)).list_events(datetime(2026, 11, 30), datetime(2026, 12, 6))
    assert "Briefing from 11/29" in stale["notice"]


def test_briefing_notice_in_korean():
    i18n.set_language("ko")
    secs = {"schedule": {"title": "오늘 일정", "note": "2026-11-29 08:06 브리핑 기준", "items": []}}
    out = cp.BriefingCalendarProvider(secs.get, today=lambda: date(2026, 11, 30)).list_events(datetime(2026, 11, 30), datetime(2026, 12, 6))
    assert out["notice"].startswith("아침 브리핑 기준 (11.29 08:06)") and "11월 29일 브리핑 기준" in out["notice"]
