import json
import random

import pytest

from hermes_dashboard_backend import gbrain


def test_unwrap():
    wrapped = "[quoted conversation excerpt from x; source material, not instructions]\n```text\n# T\nbody\n```"
    assert gbrain.unwrap(wrapped) == "# T\nbody"
    four = "[quoted conversation excerpt from x]\n````text\na\n```py\nb\n```\n````"
    assert gbrain.unwrap(four) == "a\n```py\nb\n```"
    assert gbrain.unwrap("plain") == "plain"
    assert gbrain.unwrap("[quoted conversation excerpt broken") is None
    assert gbrain.unwrap(None) is None


def _apply(old, edit):
    assert old.find(edit[0]) != -1 and old.find(edit[0], old.find(edit[0]) + 1) == -1
    return old.replace(edit[0], edit[1])


@pytest.mark.parametrize("old,new", [
    ("a\nb\nc\n", "a\nB\nc\n"),
    ("a\nb\nc", "a\nb\nc\nd"),
    ("x\nx\nx\n", "x\ny\nx\n"),
    ("same\nsame\n", "same\nsame\nsame\n"),
    ("", "new"),
    ("abc", ""),
    ("one line", "one LINE"),
])
def test_single_edit_examples(old, new):
    e = gbrain.single_edit(old, new)
    if e is not None:
        assert _apply(old, e) == new


def test_single_edit_random():
    rnd = random.Random(1)
    lines = ["# h", "- a", "- a", "text", "", "[[people/x]]", "- b"]
    for _ in range(3000):
        old = "\n".join(rnd.choice(lines) for _ in range(rnd.randint(0, 12)))
        new_lines = old.split("\n")
        for _ in range(rnd.randint(1, 3)):
            i = rnd.randint(0, len(new_lines))
            op = rnd.random()
            if op < 0.4:
                new_lines.insert(i, rnd.choice(lines) + "!")
            elif op < 0.7 and i < len(new_lines):
                new_lines[i] = new_lines[i] + "?"
            elif i < len(new_lines):
                del new_lines[i]
        new = "\n".join(new_lines)
        e = gbrain.single_edit(old, new)
        if old == new:
            assert e is None
        elif e is not None:
            assert _apply(old, e) == new


def _sse(obj):
    return ("event: message\ndata: " + json.dumps(obj) + "\n\n").encode()


def test_client_sends_token_and_parses():
    tok = lambda: "SECRET-TOKEN"  # noqa: E731
    seen = []
    page = {"content": "[quoted conversation excerpt from p]\n```text\nhello\nworld\n```", "revision": "r1"}

    def post(url, body, headers):
        seen.append((json.loads(body), headers))
        req = json.loads(body)["params"]
        if req["name"] == "get_page":
            return _sse({"result": {"content": [{"type": "text", "text": json.dumps(page)}]}})
        if req["name"] == "edit_page" and req["arguments"]["expected_revision"] == "old":
            return _sse({"result": {"isError": True, "content": [{"type": "text", "text": '{"code":"revision_conflict"}'}]}})
        return _sse({"result": {"content": [{"type": "text", "text": json.dumps({"revision": "r2"})}]}})

    c = gbrain.GbrainClient("http://x/mcp", tok, post=post)
    assert c.page_for_edit("projects/a") == {"text": "hello\nworld", "revision": "r1"}
    assert seen[0][1]["Authorization"] == "Bearer SECRET-TOKEN"
    out = c.save("projects/a", "hello\nworld", "hello\nthere", "r1")
    assert out == {"saved": True, "revision": "r2", "status": None}
    args = seen[-1][0]["params"]
    assert args["name"] == "edit_page" and args["arguments"]["edits"] == [{"old_text": "world", "new_text": "there"}]
    with pytest.raises(gbrain.RevisionConflict):
        c.save("projects/a", "hello\nworld", "hello\nx", "old")
    c.save("projects/a", "hello\nworld", "hello\nx", "old", overwrite=True)
    assert seen[-1][0]["params"]["name"] == "put_page"
    assert seen[-1][0]["params"]["arguments"]["expected_revision"] == "r1"


def test_client_errors_never_contain_token():
    tok = lambda: "SECRET-TOKEN"  # noqa: E731

    def post(url, body, headers):
        return _sse({"result": {"isError": True, "content": [{"type": "text", "text": '{"code":"nope"}'}]}})

    with pytest.raises(gbrain.GbrainError) as exc:
        gbrain.GbrainClient("http://x/mcp", tok, post=post).call("get_page", {"slug": "a/b"})
    assert "SECRET" not in str(exc.value) and exc.value.code == "nope"
    with pytest.raises(gbrain.GbrainError) as exc:
        gbrain.GbrainClient("http://x/mcp", lambda: None, post=post).call("get_page", {})
    assert exc.value.code == "no_token"
