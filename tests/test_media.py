import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from hermes_dashboard_backend import config, graph, media

NOTE = ('---\ntype: lecture\nReading-Status: "☑️ Not Started"\nSpeaker: "Josh Tenenbaum"\nChannel: "Yale University"\n'
        'Published-Date: "2022-03-15"\nVideo-Duration: "01:18:09"\nTopic: "a, b, c, d, e"\nReview-Date: "2026-11-30"\n'
        'Comment: "상식은 게임 엔진 위의 확률 추론"\nURL: "https://www.youtube.com/watch?v=NsID1iM8gRw"\nlinked-bases:\n'
        'template-id: media-v1\nsource-coverage: transcript-manual\nquality-status: review\npublish: draft\n---\n'
        '# What Kind of Computation Is Cognition?\n\nReading-Status: "body line, not frontmatter"\n')


@pytest.mark.parametrize("value,expected", [
    ('"☑️ Not Started"', "todo"), ("☑️ Not Started", "todo"), ("", "todo"), (None, "todo"), ("null", "todo"),
    ('"▶️ In progress"', "doing"), ("▶️ In progress", "doing"), ("'In Progress'", "doing"),
    ('"✅ Done"', "done"), ("✅ Done", "done"), ("Done", "done"),
])
def test_status_variants(value, expected):
    assert media.status_of(value) == expected


def _diff_lines(a: bytes, b: bytes):
    return [(x, y) for x, y in zip(a.split(b"\n"), b.split(b"\n")) if x != y]


@pytest.mark.parametrize("old", [
    'Reading-Status: "☑️ Not Started"', "Reading-Status: ☑️ Not Started", "Reading-Status: '▶️ In progress'",
    "Reading-Status:", 'Reading-Status:  "✅ Done"  ',
    "Reading-Status:\n  - ✅ Done",                      # Obsidian's list form
    "Reading-Status:\n  - ✅ Done\n  - ▶️ In progress",  # several items
])
def test_rewrite_writes_the_list_form_and_keeps_every_other_byte(old):
    data = NOTE.replace('Reading-Status: "☑️ Not Started"', old).encode()
    out = media.set_status_bytes(data, "doing")
    assert out == NOTE.replace('Reading-Status: "☑️ Not Started"', "Reading-Status:\n  - ▶️ In progress").encode()


def test_list_value_is_read():
    data = NOTE.replace('Reading-Status: "☑️ Not Started"', "Reading-Status:\n  - ✅ Done").encode()
    assert media.status_of(media.frontmatter(data).get("Reading-Status")) == "done"
    assert media.frontmatter(data)["Speaker"] == "Josh Tenenbaum"


def test_crlf_file_keeps_crlf():
    data = NOTE.replace("\n", "\r\n").encode()
    out = media.set_status_bytes(data, "done")
    assert out == data.replace('Reading-Status: "☑️ Not Started"\r\n'.encode(), "Reading-Status:\r\n  - ✅ Done\r\n".encode())


def test_missing_key_or_frontmatter_refused():
    with pytest.raises(ValueError):
        media.set_status_bytes(NOTE.replace('Reading-Status: "☑️ Not Started"\n', "").encode(), "done")
    with pytest.raises(ValueError):
        media.set_status_bytes(b"# no frontmatter\n", "done")
    with pytest.raises(ValueError):
        media.set_status_bytes(NOTE.encode(), "publish")


@pytest.fixture
def wiki(tmp_path):
    root = tmp_path / "Public"
    (root / "Media").mkdir(parents=True)
    (root / "Media/Talk.md").write_text(NOTE)
    (root / "Media/Not media.md").write_text("---\ntype: note\n---\nx")
    (root / "AI").mkdir()
    (root / "AI/Other.md").write_text(NOTE)   # media-v1 but outside the media folder
    return root


def test_list_only_media_v1_in_folder(wiki):
    items = media.list_notes(wiki, "Media")
    assert [i["id"] for i in items] == ["Media/Talk"]
    it = items[0]
    assert it["title"] == "What Kind of Computation Is Cognition?" and it["status"] == "todo"
    assert it["speaker"] == "Josh Tenenbaum" and it["topics"] == ["a", "b", "c", "d", "e"] and it["quality"] == "review"
    assert it["url"].startswith("https://www.youtube.com/")


def test_set_status_with_conflict_and_traversal(wiki):
    it = media.list_notes(wiki, "Media")[0]
    before = {p: p.read_bytes() for p in wiki.rglob("*.md")}
    out = media.set_status("Media/Talk", "doing", it["hash"], wiki, "Media")
    after = {p: p.read_bytes() for p in wiki.rglob("*.md")}
    assert [p.name for p in after if after[p] != before[p]] == ["Talk.md"]
    assert media.status_of(media.frontmatter(after[wiki / "Media/Talk.md"])["Reading-Status"]) == "doing"
    with pytest.raises(media.Conflict):
        media.set_status("Media/Talk", "done", it["hash"], wiki, "Media")     # stale hash
    assert out["hash"] == media.digest((wiki / "Media/Talk.md").read_bytes())
    for bad in ("AI/Other", "Media/../AI/Other", "Media/Not media", "../Public/Media/Talk", "Media/Missing", "/etc/passwd"):
        with pytest.raises(graph.NoteNotFound):
            media.set_status(bad, "done", "h", wiki, "Media")
    with pytest.raises(ValueError):
        media.list_notes(wiki, "../x")


def test_routes(api, wiki):
    s = config.Settings(wiki_root=wiki, media_dir="Media")
    api.settings_provider = lambda: s
    app = FastAPI()
    app.include_router(api.router)
    c = TestClient(app)
    d = c.get("/media").json()
    assert [col["id"] for col in d["columns"]] == ["todo", "doing", "done"] and len(d["items"]) == 1
    h = d["items"][0]["hash"]
    assert c.post("/media/status", json={"id": "Media/Talk", "status": "done", "base": h}).status_code == 200
    r = c.post("/media/status", json={"id": "Media/Talk", "status": "todo", "base": h})
    assert r.status_code == 409 and r.json()["detail"]["code"] == "conflict"
    assert c.post("/media/status", json={"id": "AI/Other", "status": "done", "base": h}).status_code == 404
    assert c.post("/media/status", json={"id": "Media/Talk", "status": "publish", "base": h}).status_code == 400
