import json

import pytest

from hermes_dashboard_backend import notion_tasks as nt
from hermes_dashboard_backend.http import HttpFailure

from fakes import FakeHttp

TOKEN = "secret_NOTION"
DB = {"properties": {
    "Name": {"type": "title"},
    "Status": {"type": "status", "status": {"options": [{"name": n} for n in nt.COLUMNS]}},
    "Project": {"type": "relation", "relation": {"database_id": "proj-db"}}}}


def page(pid, title, status="Inbox", pri=None, due=None, archived=False):
    return {"id": pid, "url": f"https://notion.so/{pid}", "last_edited_time": "2026-11-29T00:00:00Z", "properties": {
        "Name": {"type": "title", "title": [{"plain_text": title}]},
        "Status": {"status": {"name": status}}, "Priority": {"select": {"name": pri} if pri else None},
        "Due Date": {"date": {"start": due} if due else None}, "Project": {"relation": [{"id": "p1"}]},
        "Archive": {"checkbox": archived}}}


def make(routes, items=TOKEN, **kw):
    http = FakeHttp(routes)
    return nt.NotionTasks(lambda: items, http=http, sleep=lambda s: None, **kw), http


def search_routes():
    return {
        ("POST", nt.API + "/search"): {"results": [
            {"id": "other-db", "title": [{"plain_text": "Tasks"}], "parent": {"type": "page_id", "page_id": "elsewhere"}},
            {"id": "tasks-db", "title": [{"plain_text": "Tasks"}], "parent": {"type": "block_id", "block_id": "blk"}}]},
        ("GET", nt.API + "/pages/elsewhere"): {"properties": {"title": {"type": "title", "title": [{"plain_text": "Other"}]}},
                                                "parent": {"type": "workspace"}},
        ("GET", nt.API + "/blocks/blk"): {"parent": {"type": "page_id", "page_id": "backend"}},
        ("GET", nt.API + "/pages/backend"): {"properties": {"title": {"type": "title", "title": [{"plain_text": "Backend"}]}},
                                              "parent": {"type": "page_id", "page_id": "root"}},
        ("GET", nt.API + "/pages/root"): {"properties": {"title": {"type": "title", "title": [{"plain_text": "Team’s TODO"}]}},
                                           "parent": {"type": "workspace"}},
        ("GET", nt.API + "/databases/tasks-db"): DB,
        ("POST", nt.API + "/databases/tasks-db/query"): {"results": [
            page("t1", "발표 준비", "In progress", "High", "2026-11-30T15:00:00.000+09:00"),
            page("t2", "버린 것", archived=True)], "has_more": False},
        ("POST", nt.API + "/databases/proj-db/query"): {"results": [{"id": "p1", "properties": {
            "Name": {"type": "title", "title": [{"plain_text": "학위 논문"}]}, "Area": {"select": {"name": "Research"}}}}]},
    }


def test_not_connected_without_token():
    tasks, http = make({}, items=None)
    assert not tasks.connected and "notion_token" in tasks.notice
    with pytest.raises(nt.NotionNotReady):
        tasks.list()
    assert http.calls == []


def test_discover_under_root_page_and_cache(tmp_path):
    tasks, http = make(search_routes(), state_file=tmp_path / "notion.json", parent_title="Team's TODO")
    board = tasks.board()
    assert board["columns"] == nt.COLUMNS
    assert [t["title"] for t in board["items"]] == ["발표 준비"]          # archived one hidden
    t = board["items"][0]
    assert t["priority"] == 1 and t["due_has_time"] and t["project_ids"] == ["p1"] and t["status"] == "In progress"
    assert board["projects"] == [{"id": "p1", "name": "학위 논문", "status": None, "area": "Research", "deadline": None}]
    assert json.loads((tmp_path / "notion.json").read_text()) == {"tasks_db": "tasks-db", "parent": "team's todo"}
    assert all(c[2]["Authorization"] == "Bearer secret_NOTION" and c[2]["Notion-Version"] == nt.VERSION for c in http.calls)
    q = json.loads([c for c in http.calls if c[1].endswith("tasks-db/query")][0][3])
    assert q["filter"]["and"][0] == {"property": "Archive", "checkbox": {"equals": False}}
    # a second instance reuses the cached id without searching
    again, http2 = make(search_routes(), state_file=tmp_path / "notion.json", parent_title="Team's TODO")
    again.list()
    assert not any(c[1].endswith("/search") for c in http2.calls)


def test_discover_without_a_parent_title_needs_a_single_tasks_database(tmp_path):
    tasks, _ = make(search_routes(), state_file=tmp_path / "notion.json")
    with pytest.raises(nt.NotionNotReady) as exc:
        tasks.list()
    assert "notion_tasks_db" in str(exc.value)
    routes = search_routes()
    routes[("POST", nt.API + "/search")] = {"results": [{"id": "tasks-db", "title": [{"plain_text": "Tasks"}], "parent": {"type": "workspace"}}]}
    one, _ = make(routes, state_file=tmp_path / "notion.json")
    assert [t["title"] for t in one.list()] == ["발표 준비"]


def test_override_db_and_writes():
    routes = search_routes()
    routes[("PATCH", nt.API + "/pages/t1")] = lambda body: page("t1", "발표 준비", "Completed")
    routes[("POST", nt.API + "/pages")] = lambda body: page("new", json.loads(body)["properties"]["Name"]["title"][0]["text"]["content"])
    tasks, http = make(routes, db_override="tasks-db")
    tasks.list()
    assert not any(c[1].endswith("/search") for c in http.calls)
    assert tasks.complete("t1", True)["done"]
    patch = json.loads([c for c in http.calls if c[0] == "PATCH"][-1][3])
    assert patch == {"properties": {"Status": {"status": {"name": "Completed"}}}}
    tasks.update("t1", {"priority": 3, "due": "2026-12-01", "project": None, "title": "새 제목", "archived": True})
    patch = json.loads([c for c in http.calls if c[0] == "PATCH"][-1][3])["properties"]
    assert patch["Priority"] == {"select": {"name": "Low"}} and patch["Due Date"] == {"date": {"start": "2026-12-01"}}
    assert patch["Project"] == {"relation": []} and patch["Archive"] == {"checkbox": True}
    with pytest.raises(ValueError):
        tasks.update("t1", {"status": "Nope"})
    with pytest.raises(ValueError):
        tasks.update("t1", {"due": "tomorrow"})
    added = tasks.add("새 일", None, 2)
    body = json.loads([c for c in http.calls if c[0] == "POST" and c[1].endswith("/pages")][-1][3])
    assert body["parent"] == {"database_id": "tasks-db"} and body["properties"]["Status"] == {"status": {"name": "Inbox"}}
    assert added["title"] == "새 일"


def test_rate_limit_spacing_and_429_retry():
    clock = [100.0]
    slept = []
    state = {"n": 0}

    def flaky(body):
        state["n"] += 1
        return (429, {"message": "slow down"}) if state["n"] == 1 else {"results": [], "has_more": False}

    http = FakeHttp({("GET", nt.API + "/databases/x"): DB, ("POST", nt.API + "/databases/x/query"): flaky,
                     ("POST", nt.API + "/databases/proj-db/query"): {"results": []}})

    def sleep(s):
        slept.append(s)
        clock[0] += s

    tasks = nt.NotionTasks(lambda: TOKEN, http=http, db_override="x", clock=lambda: clock[0], sleep=sleep)
    tasks.list()
    assert any(s >= 1.0 for s in slept)                       # backed off after 429
    assert all(s <= nt.MIN_GAP_S + 1e-9 or s >= 1.0 for s in slept)


def test_401_is_reported_not_raised_by_route_shape():
    tasks, _ = make({("POST", nt.API + "/search"): (401, {"message": "API token is invalid."})})
    with pytest.raises(HttpFailure) as exc:
        tasks.list()
    assert exc.value.status == 401 and "secret_NOTION" not in str(exc.value)
