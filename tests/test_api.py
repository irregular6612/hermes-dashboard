import json

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from hermes_dashboard_backend import config, credentials, sources


@pytest.fixture
def client(api, tmp_path):
    srcdir = tmp_path / "day-panel"
    srcdir.mkdir()
    (srcdir / "s.py").write_text(
        "import json, sys\nprint(json.dumps({'items': [{'title': 'item ' + sys.argv[1]}], 'note': '2026-11-29 08:06 브리핑 기준'}))")
    (srcdir / "sources.yaml").write_text("unused")
    doc = {"sections": [{"id": i, "kind": "command", "title": i.upper(), "options": {"argv": ["{python}", "s.py", i]}}
                        for i in ("schedule", "mail")]}
    brain = tmp_path / "brain"
    (brain / "people").mkdir(parents=True)
    (brain / "people/a.md").write_text("[[people/b]]")
    (brain / "people/b.md").write_text("b")
    wiki = tmp_path / "Public"
    (wiki / "Books").mkdir(parents=True)
    (wiki / "Books/Note.md").write_text("hello")
    (wiki / "_private").mkdir()
    (wiki / "_private/x.md").write_text("private")
    settings = config.Settings(sources_file=srcdir / "sources.yaml", brain_root=brain, wiki_root=wiki)
    api.settings_provider = lambda: settings
    orig = sources.load_sections
    sources_load = lambda path, loader=None: orig(path, loader=lambda _t: doc)  # noqa: E731
    sources.load_sections, restore = sources_load, orig
    api._state["secrets"] = {credentials.PEOPLE_PASSWORD: "open-sesame"}.get
    app = FastAPI()
    app.include_router(api.router, prefix="/api/plugins/hermes-dashboard")
    yield TestClient(app), tmp_path
    sources.load_sections = restore


B = "/api/plugins/hermes-dashboard"


def test_today_lists_the_sections(client):
    c, _ = client
    d = c.get(B + "/today").json()
    assert d["order"] == ["schedule", "mail"]
    assert d["sections"]["mail"]["items"] == [{"title": "item mail"}]


def test_refresh_one_section_reruns_only_that_section(client):
    c, tmp = client
    c.get(B + "/today")
    (tmp / "day-panel/s.py").write_text(
        "import json, sys\nprint(json.dumps({'items': [{'title': 'new ' + sys.argv[1]}]}))")
    d = c.post(B + "/refresh?section=mail").json()
    assert d["sections"]["mail"]["items"] == [{"title": "new mail"}]
    assert d["sections"]["schedule"]["items"] == [{"title": "item schedule"}]  # still the cached result


def test_calendar_fallback_and_todos_not_connected(client):
    c, _ = client
    cal = c.get(B + "/calendar").json()
    assert cal["provider"] == "briefing" and cal["live"] is False
    assert cal["google"]["connected"] is False and "hermes auth add hermes-dashboard:google" in cal["google"]["sign_in"]
    t = c.get(B + "/todos").json()
    assert t["connected"] is False and t["items"] == [] and "Notion" in t["notice"]
    r = c.post(B + "/todos", json={"title": "x"})
    assert r.status_code == 409 and r.json()["detail"]["code"] == "not_connected"
    assert c.delete(B + "/todos/..%2F..").status_code in (404, 409)


def test_graph_and_note_routes(client):
    c, _ = client
    g = c.get(B + "/graph", params={"view": "brain"}).json()
    assert g["nodes"] == [] and g["links"] == []  # the fixture's brain is people only, and they are locked
    assert c.get(B + "/graph", params={"view": "../etc"}).status_code == 404
    assert c.get(B + "/note", params={"view": "wiki", "id": "Books/Note"}).json()["text"] == "hello"
    for bad in ("../brain/people/a", "_private/x", "/etc/passwd", "Books/../_private/x"):
        assert c.get(B + "/note", params={"view": "wiki", "id": bad}).status_code == 404


def test_wiki_save_conflict(client):
    c, tmp = client
    e = c.post(B + "/note/edit", json={"view": "wiki", "id": "Books/Note"}).json()
    ok = c.post(B + "/note/save", json={"view": "wiki", "id": "Books/Note", "text": "v2", "base": e["base"]})
    assert ok.status_code == 200 and (tmp / "Public/Books/Note.md").read_text() == "v2"
    stale = c.post(B + "/note/save", json={"view": "wiki", "id": "Books/Note", "text": "v3", "base": e["base"]})
    assert stale.status_code == 409 and stale.json()["detail"]["code"] == "conflict"
    bad = c.post(B + "/note/save", json={"view": "wiki", "id": "../x", "text": "v3", "base": "h"})
    assert bad.status_code == 404


def test_people_unlock_flow(client):
    c, _ = client
    r = c.post(B + "/people/unlock", json={"password": "nope"})
    assert r.status_code == 401 and "open-sesame" not in r.text
    r = c.post(B + "/people/unlock", json={"password": "open-sesame"})
    assert r.status_code == 200 and r.headers["cache-control"] == "no-store" and "open-sesame" not in r.text
    tok = r.json()["token"]
    assert c.post(B + "/graph/people", json={"token": tok}).status_code == 200
    c.post(B + "/people/lock", json={"token": tok})
    assert c.post(B + "/graph/people", json={"token": tok}).status_code == 401


def test_no_password_means_no_lock(api, client):
    c, _ = client
    api._state["secrets"] = lambda _name: None
    g = c.get(B + "/graph", params={"view": "brain"}).json()
    assert sorted(n["id"] for n in g["nodes"]) == ["people/a", "people/b"]
    assert not any(x.get("locked") for x in g["groups"])
    assert c.get(B + "/note", params={"view": "brain", "id": "people/a"}).status_code == 200
    r = c.post(B + "/people/unlock", json={"password": "x"})
    assert r.status_code == 503 and r.json()["detail"]["code"] == "not_configured"


def test_people_locked_with_the_people_password(client):
    c, tmp = client
    (tmp / "brain/projects").mkdir()
    (tmp / "brain/projects/p.md").write_text("title: P\n[[people/a]] [[projects/q]]")
    (tmp / "brain/projects/q.md").write_text("q")
    g = c.get(B + "/graph", params={"view": "brain"}).json()
    assert sorted(n["id"] for n in g["nodes"]) == ["projects/p", "projects/q"] and g["links"] == [[0, 1]]
    assert next(x for x in g["groups"] if x["id"] == "people")["locked"] is True
    assert c.post(B + "/graph/people", json={"token": "guess"}).status_code == 401
    assert c.get(B + "/note", params={"view": "brain", "id": "people/a"}).status_code == 401
    assert c.post(B + "/note/read", json={"view": "brain", "id": "people/a"}).status_code == 401
    assert c.post(B + "/note/edit", json={"view": "brain", "id": "people/a"}).status_code == 401
    r = c.post(B + "/note/save", json={"view": "brain", "id": "people/a", "text": "x", "base": "r", "base_text": "y"})
    assert r.status_code == 401
    assert c.get(B + "/note", params={"view": "brain", "id": "projects/q"}).json()["text"] == "q"  # other areas stay open
    tok = c.post(B + "/people/unlock", json={"password": "open-sesame"}).json()["token"]
    full = c.post(B + "/graph/people", json={"token": tok}).json()
    assert len(full["nodes"]) == 4 and not any(x.get("locked") for x in full["groups"])
    assert c.post(B + "/note/read", json={"view": "brain", "id": "people/b", "token": tok}).json()["text"] == "b"
    c.post(B + "/people/lock", json={"token": tok})
    assert c.post(B + "/note/read", json={"view": "brain", "id": "people/b", "token": tok}).status_code == 401


def test_today_leaves_people_out_of_brain_changes(api, client, monkeypatch):
    c, _ = client
    items = [{"title": "A", "badge": "people"}, {"title": "P", "badge": "projects"}]
    monkeypatch.setattr(api, "_sections_raw", lambda force=False, only=None: [{"id": "brain", "items": items}])
    d = c.get(B + "/today").json()
    assert [i["title"] for i in d["sections"]["brain"]["items"]] == ["P"]


def test_folders_not_set_say_so(api, client):
    c, _ = client
    api.settings_provider = lambda: config.Settings()
    r = c.get(B + "/graph", params={"view": "wiki"})
    assert r.status_code == 409 and "wiki_root" in r.json()["detail"]["message"]
    assert c.get(B + "/media").status_code == 409
    assert c.get(B + "/note", params={"view": "brain", "id": "projects/x"}).status_code == 409


def test_language_setting_reaches_page_and_messages(api, client):
    c, tmp = client
    assert c.get(B + "/today").json()["language"] == "en"
    assert c.post(B + "/people/unlock", json={"password": "nope"}).json()["detail"]["message"] == "Wrong password."
    settings = config.Settings(sources_file=tmp / "day-panel/sources.yaml", brain_root=tmp / "brain",
                               wiki_root=tmp / "Public", language="ko")
    api.settings_provider = lambda: settings
    assert c.get(B + "/today").json()["language"] == "ko"
    assert c.post(B + "/people/unlock", json={"password": "nope"}).json()["detail"]["message"] == "비밀번호가 맞지 않습니다."
    assert [g["label"] for g in c.get(B + "/graph", params={"view": "brain"}).json()["groups"]][:2] == ["개념", "회사"]


def test_message_tables_have_the_same_keys():
    from hermes_dashboard_backend import i18n

    assert set(i18n.EN) == set(i18n.KO)


def test_bundled_example_sources_until_the_user_has_a_file(api, tmp_path):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    api.settings_provider = lambda: config.Settings(sources_file=tmp_path / "missing.yaml")
    app = FastAPI()
    app.include_router(api.router, prefix=B)
    secs = TestClient(app).get(B + "/today").json()["sections"]
    assert secs["dday"]["title"] == "Countdowns" and secs["dday"]["items"]
    assert secs["getting-started"]["items"][0]["title"] == "Add your own sections"
