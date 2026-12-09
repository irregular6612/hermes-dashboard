import pytest

from hermes_dashboard_backend import bases


@pytest.fixture
def vault(tmp_path):
    wiki = tmp_path / "Public"
    (wiki / "AI/Papers").mkdir(parents=True)
    (wiki / "Books").mkdir()
    (tmp_path / "_wiki/bases/AI").mkdir(parents=True)
    (wiki / "AI/Papers/P1.md").write_text('---\nlinked-bases:\n  - "[[Agents.base]]"\nYear: 2024\nReading-Status: ✅ Done\n---\nx')
    (wiki / "AI/Papers/P2.md").write_text('---\nlinked-bases: "[[Agents.base]], [[XAI.base]]"\nYear: 2019\n---\nx')
    (wiki / "AI/Papers/P3.md").write_text('---\nlinked-bases: "[[XAI.base]]"\nYear: 2021\n---\nx')
    (wiki / "Books/B.md").write_text('---\nSNU-No: 2\nHF: 3\nLF: 5\n---\n')
    (wiki / "Books/A.md").write_text('---\nSNU-No: 10\nHF: 4\nLF: 1\n---\n')
    (tmp_path / "_wiki/bases/AI/Agents.base").write_text(
        'views:\n  - type: table\n    name: Agents\n    filters:\n      and:\n'
        '        - note["linked-bases"].contains(link("Agents.base"))\n'
        '    order: [file.name, Year, Reading-Status]\n    sort:\n      - property: Year\n        direction: DESC\n')
    (tmp_path / "_wiki/bases/Books.base").write_text(
        'filters:\n  and:\n    - file.path.startsWith("Public/Books")\n    - file.ext == "md"\n'
        'formulas:\n  up: note["HF"] > note["LF"]\n'
        'properties:\n  formula.up:\n    displayName: HF>LF\n'
        'views:\n  - type: table\n    name: Books\n    order: [SNU-No, file.name, formula.up]\n'
        '    sort:\n      - property: SNU-No\n        direction: ASC\n'
        '  - type: table\n    name: Not B\n    filters:\n      not:\n        - file.name == "B.md"\n    order: [file.name]\n')
    return wiki


def test_link_filter_sort_and_multi_link_strings(vault):
    v = bases.view("[[Agents.base|에이전트]]", vault)["views"][0]
    assert [r["name"] for r in v["rows"]] == ["P1", "P2"]          # Year DESC; P2 has two links in one string
    assert [c["label"] for c in v["columns"]] == ["Name", "Year", "Reading-Status"]
    assert v["rows"][0] == {"id": "AI/Papers/P1", "name": "P1", "cells": ["P1", 2024, "✅ Done"]}


def test_path_filter_numeric_sort_formulas_and_views(vault):
    d = bases.view("Books", vault)
    books, not_b = d["views"]
    assert [r["name"] for r in books["rows"]] == ["B", "A"]         # 2 before 10: numbers, not text
    assert books["columns"][2]["label"] == "HF>LF"
    assert [r["cells"][2] for r in books["rows"]] == ["false", "true"]
    assert [r["name"] for r in not_b["rows"]] == ["A"]


def test_unknown_base_and_bad_expressions(vault):
    with pytest.raises(bases.BaseNotFound):
        bases.view("../../etc/passwd", vault)
    with pytest.raises(bases.BaseNotFound):
        bases.view("Missing.base", vault)
    assert bases.parse('note["x"].nope(') == ("lit", None)
