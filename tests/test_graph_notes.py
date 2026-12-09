import os

import pytest

from hermes_dashboard_backend import graph, notes


@pytest.fixture
def brain(tmp_path):
    root = tmp_path / "brain"
    for d in ("people", "projects", "concepts", "conversations", "ops"):
        (root / d).mkdir(parents=True)
    (root / "people/alex.md").write_text("---\ntitle: Alex Kim\n---\nworks on [[projects/dash|대시보드]] and [[concepts/graph]]")
    (root / "projects/dash.md").write_text("[[people/alex]] [[missing/x]] [[graph]]")
    (root / "concepts/graph.md").write_text("plain")
    (root / "conversations/c.md").write_text("[[people/alex]]")
    (root / "ops/o.md").write_text("x")
    return root


@pytest.fixture
def wiki(tmp_path):
    root = tmp_path / "Public"
    for d in ("AI/Papers", "AI/Concepts", "Psychology", "_private", "_generated", ".git", "Books"):
        (root / d).mkdir(parents=True)
    (root / "AI/Papers/Paper A.md").write_text("see [[ECE]] and [[ECE|alias]] ![[assets/fig.webp]] [[RL.base]]")
    (root / "AI/Concepts/ECE.md").write_text("[[Brier Score#def]] [[Paper A]]")
    (root / "Psychology/Brier Score.md").write_text("x")
    (root / "Books/Book.md").write_text("[[paper a]]")
    (root / "_private/secret.md").write_text("[[ECE]]")
    (root / "_generated/g.md").write_text("x")
    (root / ".git/h.md").write_text("x")
    (root / "AGENTS.md").write_text("x")
    (root / "index.md").write_text("[[Book]]")
    return root


def test_brain_graph(brain):
    g = graph.build("brain", brain)
    ids = {n["id"]: n for n in g["nodes"]}
    assert set(ids) == {"people/alex", "projects/dash", "concepts/graph"}
    assert ids["people/alex"]["title"] == "Alex Kim"
    names = {tuple(sorted((g["nodes"][a]["id"], g["nodes"][b]["id"]))) for a, b in g["links"]}
    assert names == {("people/alex", "projects/dash"), ("concepts/graph", "people/alex"), ("concepts/graph", "projects/dash")}
    assert {x["id"]: x["count"] for x in g["groups"]}["people"] == 1


def test_wiki_graph_excludes_and_links_by_name(wiki):
    g = graph.build("wiki", wiki)
    ids = {n["id"]: n["group"] for n in g["nodes"]}
    assert ids == {"AI/Papers/Paper A": "papers", "AI/Concepts/ECE": "concepts", "Psychology/Brier Score": "mind",
                   "Books/Book": "books", "index": "books"}
    assert len(g["links"]) == 4  # paper-ece, ece-brier, book-paper (case-insensitive), index-book


def test_graph_cache_rebuilds_on_change(wiki):
    cache = graph.GraphCache()
    a = cache.get("wiki", wiki)
    assert cache.get("wiki", wiki)["nodes"] is a["nodes"]  # not rebuilt
    (wiki / "Books/New.md").write_text("x")
    assert len(cache.get("wiki", wiki)["nodes"]) == len(a["nodes"]) + 1


@pytest.mark.parametrize("bad", [
    "../brain/people/alex", "people/../../etc/passwd", "/etc/passwd", "people/.hidden", "conversations/c",
    "ops/o", "people", "people/alex.md", "people\\alex", "people/missing", "", "a" * 500, "people/x\x00",
    "C:/people/alex",
])
def test_resolve_brain_refuses(brain, bad):
    with pytest.raises(graph.NoteNotFound):
        graph.resolve_note("brain", bad, brain)


@pytest.mark.parametrize("bad", ["_private/secret", "_generated/g", ".git/h", "AGENTS", "../brain/people/alex",
                                 "AI/../_private/secret", "AI/Papers/../../_private/secret"])
def test_resolve_wiki_refuses(wiki, bad):
    with pytest.raises(graph.NoteNotFound):
        graph.resolve_note("wiki", bad, wiki)


def test_resolve_refuses_symlink_out(wiki, tmp_path):
    outside = tmp_path / "outside.md"
    outside.write_text("secret")
    os.symlink(outside, wiki / "Books/link.md")
    with pytest.raises(graph.NoteNotFound):
        graph.resolve_note("wiki", "Books/link", wiki)
    with pytest.raises(graph.NoteNotFound):
        graph.resolve_note("nope", "Books/Book", wiki)


def test_read_and_save_wiki_with_conflict_check(wiki):
    before = {p: p.stat().st_mtime_ns for p in wiki.rglob("*") if p.is_file()}
    n = notes.read("wiki", "Books/Book", wiki)
    assert n["text"] == "[[paper a]]" and n["title"] == "Book"
    out = notes.save_wiki("Books/Book", "new text", n["hash"], wiki)
    assert (wiki / "Books/Book.md").read_text() == "new text" and out["hash"] != n["hash"]
    changed = [p for p in wiki.rglob("*") if p.is_file() and before.get(p) != p.stat().st_mtime_ns]
    assert changed == [wiki / "Books/Book.md"]           # nothing else written, nothing created
    with pytest.raises(notes.Conflict):
        notes.save_wiki("Books/Book", "stale", n["hash"], wiki)
    assert (wiki / "Books/Book.md").read_text() == "new text"
    notes.save_wiki("Books/Book", "forced", n["hash"], wiki, overwrite=True)
    assert (wiki / "Books/Book.md").read_text() == "forced"
    with pytest.raises(graph.NoteNotFound):
        notes.save_wiki("Books/Missing", "x", "h", wiki)
    assert not (wiki / "Books/Missing.md").exists()


def test_wiki_nodes_carry_reading_and_review_state(tmp_path):
    root = tmp_path / "Public"
    (root / "AI/Papers").mkdir(parents=True)
    (root / "AI/Papers/Read.md").write_text("---\ntype: paper\nReading-Status:\n  - \"✅ Done\"\nRead-Depth: x\n---\nbody")
    (root / "AI/Papers/Doing.md").write_text("---\nReading-Status: ▶️ In progress\n---\n")
    (root / "AI/Papers/Empty.md").write_text("---\nReading-Status:\n---\nVerified: ✅ Done (body, not frontmatter)")
    (root / "AI/C.md").write_text("---\ntype: concept\nVerified:\n  - ☑️ Not Started\n---\n")
    (root / "AI/None.md").write_text("no frontmatter\nReading-Status: ✅ Done")
    g = graph.build("wiki", root)
    st = {n["title"]: {k: n[k] for k in ("read", "verified") if k in n} for n in g["nodes"]}
    assert st == {"Read": {"read": "done"}, "Doing": {"read": "doing"}, "Empty": {"read": "todo"},
                  "C": {"verified": "todo"}, "None": {}}
