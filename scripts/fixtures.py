"""Dev only: synthetic fixture JSON for the preview harness (scripts/preview.mjs), made by the real backend.

  python scripts/fixtures.py <out.json> [en|ko]

Builds a made-up brain, wiki and media folder in a temporary directory, fakes Google Calendar and Notion with
canned answers, runs the dashboard's routes against them and writes one JSON object keyed like the harness
expects. Every name, note, event and task in it is invented here. Times are relative to today.
"""

import json
import sys
import tempfile
from datetime import date, datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tests"))

import conftest  # noqa: E402  (loads hermes_dashboard_backend from hd_backend/)
from fakes import FakeHttp  # noqa: E402
from fastapi import FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from hermes_dashboard_backend import config, google_calendar as g, notion_tasks as nt  # noqa: E402

TODAY = date.today()
NOW = datetime.now().astimezone()

BRAIN = {
    "concepts": ["Spaced repetition", "Retrieval practice", "Attention", "Working memory", "Graph layout",
                 "Force simulation", "Embeddings", "Calibration", "Active recall", "Chunking", "Note linking",
                 "Zettelkasten", "Feedback loops", "Habit stacking"],
    "companies": ["Acme Labs", "Northwind", "Globex", "Initech", "Umbrella Press", "Contoso"],
    "projects": ["Home dashboard", "Reading club", "Garden planner", "Thesis draft", "Recipe archive",
                 "Bike repair log", "Photo backup"],
    "people": ["Alex Kim", "Sam Rivera", "Jordan Lee", "Taylor Park", "Morgan Chen", "Riley Novak"],
    "decisions": ["Use weekly reviews", "Move notes to plain text", "Drop the second monitor",
                  "Read one paper a week", "Keep a single inbox"],
}
WIKI = {
    "AI/Concepts": ["Transformer", "Attention head", "Sparse autoencoder", "Tokenizer", "Fine-tuning", "Distillation"],
    "AI/Papers": ["Attention Is All You Need", "Scaling Laws", "Chain of Thought", "Toy Models of Superposition"],
    "Mathematics": ["Bayes rule", "Entropy", "KL divergence", "Eigenvectors"],
    "Psychology": ["Brier score", "Overconfidence", "Dual process theory"],
    "Books": ["Thinking in Systems", "How to Read a Book", "The Design of Everyday Things"],
}


def slug(title):
    return title.lower().replace(" ", "-")


def write_vault(tmp: Path):
    brain = tmp / "brain"
    titles = [(group, t) for group, ts in BRAIN.items() for t in ts]
    for i, (group, title) in enumerate(titles):
        links = {titles[(i * 7 + k * 5) % len(titles)] for k in range(1, 4)}
        body = " ".join(f"[[{g}/{slug(t)}]]" for g, t in links if (g, t) != (group, title))
        p = brain / group / f"{slug(title)}.md"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(f"---\ntitle: {title}\n---\n# {title}\n\nNotes on {title.lower()}. See {body}.\n")
    wiki = tmp / "Wiki"
    names = [(folder, t) for folder, ts in WIKI.items() for t in ts]
    for i, (folder, title) in enumerate(names):
        links = {names[(i * 5 + k * 3) % len(names)][1] for k in range(1, 3)} - {title}
        p = wiki / folder / f"{title}.md"
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text("---\ntype: concept\nReading-Status:\n  - ☑️ Not Started\n---\n"
                     f"# {title}\n\nA short made-up note. Related: " + ", ".join(f"[[{x}]]" for x in sorted(links)) + "\n")
    media = wiki / "Media"
    media.mkdir()
    for title, status, speaker in [("Building a second brain, part 1", "▶️ In progress", "Pat Example"),
                                   ("How memory consolidates", "☑️ Not Started", "Dr. Ada Sample"),
                                   ("Graph drawing in the browser", "✅ Done", "Lee Demo")]:
        (media / f"{slug(title)}.md").write_text(
            f"---\ntemplate-id: media-v1\nReading-Status:\n  - {status}\nSpeaker: {speaker}\nChannel: Example Talks\n"
            f"Video-Duration: 42:00\nTopic: learning, notes\nURL: https://example.com/watch\n---\n# {title}\n")
    return brain, wiki


def sources(tmp: Path, lang: str):
    d = tmp / "sources"
    d.mkdir()
    ko = lang == "ko"
    t = lambda en, k: k if ko else en  # noqa: E731
    at = lambda h, m=0: NOW.replace(hour=h, minute=m, second=0, microsecond=0).isoformat()  # noqa: E731
    docs = {
        "dday": {"items": [
            {"title": f"{t('Conference talk', '학회 발표')}: {(TODAY + timedelta(days=9)).isoformat()} · D-9", "tone": "warn"},
            {"title": f"{t('Grant report due', '과제 보고서 마감')}: {(TODAY + timedelta(days=23)).isoformat()} · D-23"},
            {"title": f"{t('Half marathon', '하프 마라톤')}: {(TODAY + timedelta(days=61)).isoformat()} · D-61"}],
            "note": t(f"as of {TODAY.isoformat()}", f"{TODAY.isoformat()} 기준")},
        "brain": {"items": [
            {"title": "Home dashboard", "detail": t("timeline +1", "타임라인 +1"), "badge": "projects", "time": at(9, 40)},
            {"title": "Spaced repetition", "detail": t("links +2", "링크 +2"), "badge": "concepts", "time": at(8, 5)},
            {"title": "Use weekly reviews", "detail": t("new page", "새 페이지"), "badge": "decisions", "time": at(7, 30)},
            {"title": "Acme Labs", "detail": t("summary updated", "요약 갱신"), "badge": "companies", "time": at(6, 50)}]},
        "chores": {"items": [
            {"title": t("Morning briefing", "아침 브리핑"), "detail": "ok", "time": at(7, 0), "tone": "good"},
            {"title": t("Mail triage", "메일 정리"), "detail": t("token expired", "인증 만료"), "time": at(7, 30), "tone": "bad",
             "badge": t("failed", "실패")},
            {"title": t("Notes backup", "노트 백업"), "detail": "ok", "time": at(3, 20), "tone": "good"}]},
        "mail": {"items": [
            {"title": t("Slides for Friday's talk", "금요일 발표 슬라이드"), "detail": "Sam Rivera", "time": at(9, 12)},
            {"title": t("Room booking confirmed", "회의실 예약 확인"), "detail": "Facilities", "time": at(8, 41)}],
            "total": 2},
    }
    for sid, doc in docs.items():
        (d / f"{sid}.json").write_text(json.dumps(doc, ensure_ascii=False))
    (d / "cat.py").write_text("import sys\nprint(open(sys.argv[1] + '.json', encoding='utf-8').read())\n")
    titles = {"dday": t("Countdowns", "주요 D-day"), "brain": t("Brain changes", "brain 최근 변경"),
              "chores": t("Automations", "자동 작업"), "mail": t("Urgent mail", "긴급 메일")}
    import yaml
    (d / "sources.yaml").write_text(yaml.safe_dump({"sections": [
        {"id": sid, "title": titles[sid], "kind": "command", "options": {"argv": ["{python}", "cat.py", sid]}} for sid in docs]},
        allow_unicode=True))
    return d / "sources.yaml"


def google(lang):
    ko = lang == "ko"
    t = lambda en, k: k if ko else en  # noqa: E731

    def ev(day, h, m, mins, title, where=""):
        s = (NOW + timedelta(days=day)).replace(hour=h, minute=m, second=0, microsecond=0)
        return {"summary": title, "location": where, "start": {"dateTime": s.isoformat()},
                "end": {"dateTime": (s + timedelta(minutes=mins)).isoformat()}}
    events = [ev(0, 9, 30, 30, t("Stand-up", "아침 회의")), ev(0, 11, 0, 60, t("Paper review", "논문 리뷰"), "Room 204"),
              ev(0, 12, 30, 60, t("Lunch with Jordan", "Jordan과 점심")), ev(0, 15, 0, 90, t("Focus block", "집중 시간")),
              ev(0, 18, 30, 60, t("Climbing", "클라이밍"), "Gym"), ev(1, 10, 0, 60, t("Design sync", "디자인 회의")),
              ev(2, 14, 0, 45, t("1:1 with Alex", "Alex와 1:1")), ev(3, 16, 0, 60, t("Reading club", "독서 모임"))]
    return g.GoogleCalendar(http=FakeHttp({
        ("GET", g.API + "/users/me/calendarList"): {"items": [{"id": "work", "summary": "Work", "backgroundColor": "#5b8def"}]},
        ("GET", g.API + "/calendars/work/events"): {"items": events}}))


def notion(lang):
    ko = lang == "ko"
    t = lambda en, k: k if ko else en  # noqa: E731
    db = {"properties": {"Name": {"type": "title"},
                         "Status": {"type": "status", "status": {"options": [{"name": n} for n in nt.COLUMNS]}},
                         "Project": {"type": "relation", "relation": {"database_id": "proj-db"}}}}

    def page(pid, title, status, pri=None, due=None):
        return {"id": pid, "url": "https://www.notion.so/example", "last_edited_time": NOW.isoformat(), "properties": {
            "Name": {"type": "title", "title": [{"plain_text": title}]}, "Status": {"status": {"name": status}},
            "Priority": {"select": {"name": pri} if pri else None},
            "Due Date": {"date": {"start": due} if due else None}, "Project": {"relation": [{"id": "p1"}]},
            "Archive": {"checkbox": False}}}
    due = lambda d, h: (NOW + timedelta(days=d)).replace(hour=h, minute=0, second=0, microsecond=0).isoformat()  # noqa: E731
    pages = [page("t1", t("Draft the talk slides", "발표 슬라이드 초안"), "In progress", "High", due(0, 17)),
             page("t2", t("Reply to the reading club", "독서 모임 답장"), "Inbox", "Medium", due(1, 10)),
             page("t3", t("Renew library books", "도서관 책 연장"), "Inbox", None, due(2, 12)),
             page("t4", t("Back up photos", "사진 백업"), "Inbox", "Low"),
             page("t5", t("Book the meeting room", "회의실 예약"), "Completed", "Medium", due(0, 9))]
    http = FakeHttp({
        ("GET", nt.API + "/databases/tasks-db"): db,
        ("POST", nt.API + "/databases/tasks-db/query"): {"results": pages, "has_more": False},
        ("POST", nt.API + "/databases/proj-db/query"): {"results": [{"id": "p1", "properties": {
            "Name": {"type": "title", "title": [{"plain_text": "Home dashboard"}]}}}]},
        ("GET", nt.API + "/blocks/t1/children"): {"results": [
            {"id": "b1", "type": "paragraph", "paragraph": {"rich_text": [{"plain_text": t("Ten slides, one idea each.", "슬라이드 10장, 장마다 한 가지.")}]}}],
            "has_more": False}})
    return nt.NotionTasks(lambda: "fake", http=http, db_override="tasks-db", sleep=lambda s: None)


def main(out: str, lang: str = "en"):
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        brain, wiki = write_vault(tmp)
        api = conftest._load("hd_plugin_api", ROOT / "dashboard" / "plugin_api.py")
        s = config.Settings(sources_file=sources(tmp, lang), brain_root=brain, wiki_root=wiki, language=lang)
        api.settings_provider = lambda: s
        api._state.clear()
        api._state["secrets"] = {}.get
        api._state["calendar"] = g.GoogleCalendarProvider(google(lang), None)
        api._state["todo"] = notion(lang)
        app = FastAPI()
        app.include_router(api.router)
        c = TestClient(app)
        get = lambda path: c.get(path).raise_for_status().json()  # noqa: E731
        fx = {"today": get("/today"), "calendar": get("/calendar?days=7"), "todos": get("/todos"),
              "graph": get("/graph?view=brain"), "graph:wiki": get("/graph?view=wiki"), "media": get("/media"),
              "todos/body": get("/todos/t1/body"), "note": get("/note?view=brain&id=projects/home-dashboard")}
    Path(out).write_text(json.dumps(fx, ensure_ascii=False, indent=1))
    print(out)


if __name__ == "__main__":
    main(*sys.argv[1:])
