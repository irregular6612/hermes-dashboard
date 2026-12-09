import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from hermes_dashboard_backend import config, notes

DOC = "---\ntype: concept\ntags: [a, b]\nlinked-bases: '[[Benchmarks.base]]'\n---\n# Title\n\n본문 ---\n---\nafter rule\n"


def test_split_roundtrip_and_parts():
    p = notes.split_frontmatter(DOC)
    assert p["present"] and p["inner"] == "type: concept\ntags: [a, b]\nlinked-bases: '[[Benchmarks.base]]'\n"
    assert p["open"] + p["inner"] + p["close"] + p["body"] == DOC
    assert p["body"].startswith("# Title") and "---\nafter rule" in p["body"]   # a later --- is body


def test_replace_keeps_body_bytes_lf_and_crlf():
    out = notes.replace_frontmatter(DOC, "type: note\nnew: 1")
    assert out == "---\ntype: note\nnew: 1\n---\n" + notes.split_frontmatter(DOC)["body"]
    crlf = DOC.replace("\n", "\r\n")
    out = notes.replace_frontmatter(crlf, "type: note\r\n")
    assert out.endswith(notes.split_frontmatter(crlf)["body"]) and out.startswith("---\r\ntype: note\r\n---\r\n")
    assert notes.replace_frontmatter(DOC, notes.split_frontmatter(DOC)["inner"]) == DOC          # unchanged → identical


def test_no_frontmatter_view_and_add():
    plain = "# Just a note\n---\nnot frontmatter\n"
    assert notes.split_frontmatter(plain)["present"] is False
    assert notes.frontmatter_view(plain) == {"present": False, "raw": "", "entries": [], "error": None}
    assert notes.replace_frontmatter(plain, "type: note") == "---\ntype: note\n---\n" + plain
    assert notes.replace_frontmatter("a\r\nb\r\n", "k: v").startswith("---\r\nk: v\r\n---\r\n")


def test_view_entries_in_file_order():
    v = notes.frontmatter_view(DOC)
    assert v["entries"] == [{"key": "type", "value": "concept"}, {"key": "tags", "value": ["a", "b"]},
                            {"key": "linked-bases", "value": "[[Benchmarks.base]]"}]


@pytest.mark.parametrize("inner", ["key: [unclosed\n", "- just\n- a list\n", "just a string\n", "k: v\n  bad: indent\n"])
def test_invalid_yaml_rejected(inner):
    with pytest.raises(notes.BadFrontmatter):
        notes.check_frontmatter("---\n" + inner + "---\nbody")


def test_save_route_rejects_bad_yaml_and_conflicts(api, tmp_path):
    root = tmp_path / "Public"
    (root / "AI").mkdir(parents=True)
    f = root / "AI/Note.md"
    f.write_text(DOC)
    api.settings_provider = lambda: config.Settings(wiki_root=root)
    app = FastAPI()
    app.include_router(api.router)
    c = TestClient(app)
    got = c.get("/note", params={"view": "wiki", "id": "AI/Note"}).json()
    assert [e["key"] for e in got["fm"]["entries"]] == ["type", "tags", "linked-bases"]
    e = c.post("/note/edit", json={"view": "wiki", "id": "AI/Note"}).json()
    bad = notes.replace_frontmatter(e["text"], "key: [unclosed")
    r = c.post("/note/save", json={"view": "wiki", "id": "AI/Note", "text": bad, "base": e["base"]})
    assert r.status_code == 400 and r.json()["detail"]["code"] == "bad_frontmatter" and f.read_text() == DOC
    good = notes.replace_frontmatter(e["text"], "type: note\n")
    assert c.post("/note/save", json={"view": "wiki", "id": "AI/Note", "text": good, "base": e["base"]}).status_code == 200
    assert f.read_text() == "---\ntype: note\n---\n" + notes.split_frontmatter(DOC)["body"]
    stale = c.post("/note/save", json={"view": "wiki", "id": "AI/Note", "text": DOC, "base": e["base"]})
    assert stale.status_code == 409
