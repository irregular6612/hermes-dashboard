import json
import sys

import pytest

from hermes_dashboard_backend import sources


def test_load_sections_keeps_enabled_valid_in_order(tmp_path):
    f = tmp_path / "s.yaml"
    f.write_text("x")
    doc = {"sections": [
        {"id": "study", "kind": "command", "options": {"argv": ["{python}", "a.py"]}, "refresh_minutes": 60},
        {"id": "Bad Id", "kind": "command"},
        {"id": "off", "kind": "command", "enabled": False},
        {"id": "study", "kind": "command"},
        {"id": "usage", "kind": "command", "options": {"argv": ["x"]}, "refresh_minutes": 99999},
    ]}
    got = sources.load_sections(f, loader=lambda _t: doc)
    assert [s["id"] for s in got] == ["study", "usage"]
    assert got[0]["argv"] == ["{python}", "a.py"] and got[0]["refresh_minutes"] == 60
    assert got[1]["refresh_minutes"] == 15  # out of bounds -> default


def test_load_sections_errors(tmp_path):
    with pytest.raises(sources.SourcesError):
        sources.load_sections(tmp_path / "missing.yaml", loader=lambda t: {})
    f = tmp_path / "s.yaml"
    f.write_text("x")
    with pytest.raises(sources.SourcesError):
        sources.load_sections(f, loader=lambda t: {"nope": 1})


def test_clean_items_drops_bad_fields():
    out = sources.clean_items({"items": [
        {"title": "ok", "tone": "weird", "progress": 140, "url": "javascript:alert(1)", "detail": "d" * 400},
        {"title": ""}, {"nope": 1}, "str",
        {"title": "b", "tone": "bad", "progress": 30, "url": "https://x.y", "note": "AI/Papers/B"},
    ], "note": 5, "total": "x"}, 10)
    assert out["items"][0] == {"title": "ok", "detail": "d" * 300}
    assert out["items"][1] == {"title": "b", "tone": "bad", "progress": 30, "url": "https://x.y", "note": "AI/Papers/B"}
    assert out["note"] is None and out["total"] == 2


def test_run_command_real_process(tmp_path):
    (tmp_path / "p.py").write_text("import json; print(json.dumps({'items': [{'title': 'hi'}]}))")
    assert sources.run_command(["{python}", "p.py"], tmp_path, 10) == {"items": [{"title": "hi"}]}
    (tmp_path / "bad.py").write_text("import sys; sys.stderr.write('boom\\n'); sys.exit(3)")
    with pytest.raises(sources.SourcesError, match="exit 3: boom"):
        sources.run_command(["{python}", "bad.py"], tmp_path, 10)
    (tmp_path / "slow.py").write_text("import time; time.sleep(5)")
    with pytest.raises(sources.SourcesError, match="timed out"):
        sources.run_command(["{python}", "slow.py"], tmp_path, 1)


def test_panel_caches_and_keeps_last_good_items(tmp_path):
    calls = []
    clock = [1000.0]
    result = [{"items": [{"title": "a"}]}]

    def runner(argv, cwd, timeout):
        calls.append(argv)
        if isinstance(result[0], Exception):
            raise result[0]
        return result[0]

    panel = sources.Panel(runner, clock=lambda: clock[0])
    sec = [{"id": "x", "title": "X", "kind": "command", "argv": ["p"], "refresh_minutes": 1, "max_items": 10, "timeout_s": 5}]
    assert panel.sections(sec, tmp_path)[0]["items"] == [{"title": "a"}]
    panel.sections(sec, tmp_path)
    assert len(calls) == 1                       # cached
    clock[0] += 61
    result[0] = sources.SourcesError("exit 1")
    v = panel.sections(sec, tmp_path)[0]
    assert v["status"] == "stale" and v["items"] == [{"title": "a"}] and v["error"] == "exit 1"
    v = panel.sections(sec, tmp_path, force=True)[0]
    assert len(calls) == 3
