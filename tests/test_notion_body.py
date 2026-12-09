import json
import random

import pytest

from hermes_dashboard_backend import notion_body as nb
from hermes_dashboard_backend import notion_tasks as nt

from fakes import FakeHttp


def blk(i, t, text="", **kw):
    data = {"rich_text": [{"plain_text": text}] if text else []}
    data.update({k: v for k, v in kw.items() if k in ("checked", "language")})
    return {"id": f"{i:08x}-0000-0000-0000-000000000000", "type": t, t: data, "has_children": kw.get("kids", False)}


PAGE = [blk(1, "heading_2", "목표"), blk(2, "paragraph", "줄 하나\n이어지는 줄"), blk(3, "bulleted_list_item", "항목"),
        blk(4, "to_do", "할 것", checked=True), blk(5, "image"), blk(6, "bulleted_list_item", "하위 있음", kids=True),
        blk(7, "code", "print(1)", language="python"), blk(8, "divider"), blk(9, "paragraph", "")]


def test_serialize_roundtrip():
    text = nb.serialize(PAGE)
    lines = text.split("\n")
    assert lines[0] == "## 목표" and lines[1:3] == ["줄 하나\\", "이어지는 줄"]
    assert "- [x] 할 것" in lines and "```python" in lines and "---" in lines and lines[-1] == ""
    assert lines[5].startswith("⟦read-only · image · 00000005⟧")
    assert "(has children)" in lines[6]
    assert nb.plan(PAGE, text) == []            # unchanged text → no operation


def test_plan_update_insert_delete_and_placeholders_untouched():
    text = nb.serialize(PAGE)
    text = text.replace("- 항목", "- 항목 고침").replace("- [x] 할 것", "- [ ] 할 것")
    text = text.replace("## 목표", "## 목표\n새 문단")
    text = text.replace("```python\nprint(1)\n```\n", "")                  # remove the code block
    text = "\n".join(l for l in text.split("\n") if "이미지" not in l)    # user deletes a placeholder line
    ops = nb.plan(PAGE, text)
    kinds = [(o[0], o[1] if o[0] != "insert" else o[1]) for o in ops]
    assert ("insert", PAGE[0]["id"]) in kinds
    ins = [o for o in ops if o[0] == "insert"][0]
    assert ins[2][0]["type"] == "paragraph" and ins[2][0]["text"] == "새 문단"
    assert ("update", PAGE[2]["id"]) in kinds and ("update", PAGE[3]["id"]) in kinds
    assert ("delete", PAGE[6]["id"]) in kinds
    touched = {o[1] for o in ops if o[0] in ("update", "delete")}
    assert PAGE[4]["id"] not in touched and PAGE[5]["id"] not in touched   # image, block with children


def test_type_change_is_delete_plus_insert():
    ops = nb.plan(PAGE, nb.serialize(PAGE).replace("- 항목", "1. 항목"))
    assert ("delete", PAGE[2]["id"]) in ops
    assert any(o[0] == "insert" and o[2][0]["type"] == "numbered_list_item" for o in ops)


def test_insert_above_first_block_goes_after_it():
    ops = nb.plan(PAGE[:2], "맨 위\n" + nb.serialize(PAGE[:2]))
    assert ("note", "top") in ops
    ins = [o for o in ops if o[0] == "insert"][0]
    assert ins[1] == PAGE[0]["id"] and ins[2][0]["text"] == "맨 위"


def test_empty_page_append_and_parse_kinds():
    ops = nb.plan([], "# 제목\n- [ ] a\n> 인용\\\n> 둘째\n1. 하나\n```weird\nx\n```\n---")
    items = ops[0][2]
    assert ops[0][1] is None
    assert [i["type"] for i in items] == ["heading_1", "to_do", "quote", "numbered_list_item", "code", "divider"]
    assert items[2]["text"] == "인용\n둘째" and items[4]["language"] == "plain text"


def test_random_edits_never_touch_readonly():
    rnd = random.Random(3)
    for _ in range(300):
        lines = nb.serialize(PAGE).split("\n")
        for _ in range(rnd.randint(1, 4)):
            i = rnd.randrange(len(lines) + 1)
            r = rnd.random()
            if r < 0.4:
                lines.insert(i, rnd.choice(["- x", "새 줄", "## h", "- [ ] t", ""]))
            elif r < 0.7 and i < len(lines):
                lines[i] = lines[i] + "!"
            elif i < len(lines):
                del lines[i]
        ops = nb.plan(PAGE, "\n".join(lines))
        touched = {o[1] for o in ops if o[0] in ("update", "delete")}
        assert PAGE[4]["id"] not in touched and PAGE[5]["id"] not in touched
        for o in ops:
            if o[0] == "update":
                old = next(b for b in PAGE if b["id"] == o[1])
                assert old["type"] == o[2]["type"]


def test_rich_splits_long_text():
    assert [len(r["text"]["content"]) for r in nb.rich("a" * 4500)] == [2000, 2000, 500]


# ── provider ────────────────────────────────────────────────────────────────
TOKEN = "secret_NOTION"
SPACED_DB = {"properties": {"Name": {"type": "title"}, " Priority ": {"type": "select"}, "Due Date ": {"type": "date"},
                            "Project ": {"type": "relation", "relation": {"database_id": "proj"}}, "Archive": {"type": "checkbox"},
                            "Status": {"type": "status", "status": {"options": [{"name": n} for n in nt.COLUMNS]}}}}


def provider(routes):
    http = FakeHttp(routes)
    return nt.NotionTasks(lambda: TOKEN, http=http, db_override="db", sleep=lambda s: None), http


def test_spaced_property_names_read_and_write():
    page = {"id": "t1", "properties": {"Name": {"title": [{"plain_text": "a"}]}, " Priority ": {"select": {"name": "High"}},
                                       "Due Date ": {"date": {"start": "2026-12-01"}}, "Project ": {"relation": [{"id": "p"}]},
                                       "Status": {"status": {"name": "Inbox"}}, "Archive": {"checkbox": False}}}
    p, http = provider({("GET", nt.API + "/databases/db"): SPACED_DB, ("POST", nt.API + "/databases/db/query"): {"results": [page]},
                        ("POST", nt.API + "/databases/proj/query"): {"results": []}, ("PATCH", nt.API + "/pages/t1"): page})
    t = p.list()[0]
    assert t["priority"] == 1 and t["due"] == "2026-12-01" and t["project_ids"] == ["p"]
    assert p._schema()["project_db"] == "proj"
    p.update("t1", {"priority": 2, "due": None})
    props = json.loads(http.calls[-1][3])["properties"]
    assert set(props) == {" Priority ", "Due Date "}


def test_delete_trashes_page_and_restore_brings_it_back():
    page = {"id": "t1", "properties": {}}
    p, http = provider({("GET", nt.API + "/databases/db"): SPACED_DB, ("PATCH", nt.API + "/pages/t1"): page})
    p.delete("t1")
    assert http.calls[-1][0] == "PATCH" and json.loads(http.calls[-1][3]) == {"archived": True}
    p.restore("t1")
    assert json.loads(http.calls[-1][3]) == {"archived": False}


def test_body_read_and_save_with_conflict():
    blocks = [blk(1, "paragraph", "첫 줄"), blk(2, "toggle", "접기", kids=True), blk(3, "bulleted_list_item", "b")]
    kids = [blk(10, "paragraph", "안쪽")]
    state = {"blocks": blocks}
    routes = {
        ("GET", nt.API + "/blocks/t1/children"): lambda body: {"results": state["blocks"], "has_more": False},
        ("GET", nt.API + "/blocks/" + blocks[1]["id"] + "/children"): {"results": kids, "has_more": False},
        ("PATCH", nt.API + "/blocks/t1/children"): lambda body: {"results": [{"id": "new-1"}]},
        ("PATCH", nt.API + "/blocks/"): {"id": "x"},
        ("DELETE", nt.API + "/blocks/"): {"id": "x"},
    }
    p, http = provider(routes)
    b = p.body("t1")
    assert b["editable"] and not b["only_unsupported"]
    assert b["blocks"][1]["type"] == "toggle" and b["blocks"][1]["children"][0]["text"] == "안쪽"
    text = b["text"]
    new = text.replace("첫 줄", "첫 줄 고침") + "\n- 새 항목"
    out = p.save_body("t1", text, new)
    calls = [(c[0], c[1].split("/v1")[1], json.loads(c[3]) if c[3] else None) for c in http.calls if c[0] in ("PATCH", "DELETE")]
    assert ("PATCH", "/blocks/" + blocks[0]["id"], {"paragraph": {"rich_text": [{"type": "text", "text": {"content": "첫 줄 고침"}}]}}) in calls
    assert not any(blocks[1]["id"] in c[1] for c in calls)        # toggle (read-only) untouched
    appended = [c for c in calls if c[1] == "/blocks/t1/children"]
    assert appended and appended[0][2]["children"][0]["type"] == "bulleted_list_item"
    assert out["changes"]["updated"] >= 1
    with pytest.raises(nt.BodyConflict):
        p.save_body("t1", "stale", "x")


def test_only_unsupported_page_is_read_only():
    p, _ = provider({("GET", nt.API + "/blocks/t1/children"): {"results": [blk(1, "image"), blk(2, "child_database")], "has_more": False}})
    b = p.body("t1")
    assert b["only_unsupported"] and not b["editable"] and b["blocks"][0]["type"] == "unsupported"
