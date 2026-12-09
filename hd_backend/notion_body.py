"""A Notion page body as a markdown-ish text, and the block operations that apply an edit of it.

One line is one top-level block (a trailing backslash continues the same block on the next line; a
blank line is an empty paragraph):

    # / ## / ###      heading_1..3          - text        bulleted_list_item
    1. text           numbered_list_item    - [ ] / - [x] to_do
    > text            quote                 ---           divider
    ```lang … ```     code                  plain text    paragraph

Every other block (images, callouts, toggles, tables, …) and any block with children is shown as a
read-only placeholder line `⟦read-only · <type> … · <id8>⟧` (in the dashboard's language). Placeholders are never changed, moved or
deleted, whatever happens to their line.
"""

from __future__ import annotations

import difflib
import re
from typing import Any, Dict, List, Optional, Tuple

from .i18n import t as tr

EDITABLE = {"paragraph", "heading_1", "heading_2", "heading_3", "bulleted_list_item", "numbered_list_item",
            "to_do", "quote", "code", "divider"}
SHOWN = EDITABLE | {"callout", "toggle"}
PLACEHOLDER = re.compile(r"^⟦.* · ([0-9a-f]{8})⟧$")
CODE_LANGS = {"plain text", "python", "javascript", "typescript", "bash", "shell", "json", "markdown", "html", "css",
              "sql", "yaml", "java", "c", "c++", "c#", "go", "rust", "r", "latex", "swift", "kotlin", "ruby", "php"}
LABELLED = {"image", "callout", "toggle", "table", "child_page", "child_database", "bookmark", "file", "pdf", "video",
            "embed", "equation", "column_list", "synced_block", "link_to_page"}


def plain(rich: Any) -> str:
    return "".join(r.get("plain_text", "") for r in rich or [] if isinstance(r, dict))


def rich(text: str) -> List[Dict[str, Any]]:
    """Plain text as rich text, cut in 2000-character pieces (Notion's limit per text object)."""
    return [{"type": "text", "text": {"content": text[i:i + 2000]}} for i in range(0, len(text), 2000)] if text else []


def short_id(block_id: str) -> str:
    return block_id.replace("-", "")[:8]


def editable(block: Dict[str, Any]) -> bool:
    return block.get("type") in EDITABLE and not block.get("has_children")


def block_text(block: Dict[str, Any]) -> str:
    data = block.get(block.get("type", ""), {}) or {}
    return plain(data.get("rich_text"))


def placeholder(block: Dict[str, Any]) -> str:
    t = block.get("type", "?")
    label = tr(f"nb_{t}") if t in LABELLED else t
    text = block_text(block).replace("\n", " ")
    extra = tr("nb_children") if block.get("has_children") else ""
    preview = f" “{text[:40]}{'…' if len(text) > 40 else ''}”" if text else ""
    return f"⟦{tr('nb_readonly')} · {label}{extra}{preview} · {short_id(block['id'])}⟧"


def _cont(text: str, prefix: str = "") -> str:
    """Internal newlines become a trailing backslash plus the prefix on the next line."""
    return ("\\\n" + prefix).join(text.split("\n"))


def to_line(block: Dict[str, Any]) -> str:
    """One top-level block → its text form (placeholders for the rest)."""
    if not editable(block):
        return placeholder(block)
    t = block["type"]
    data = block.get(t) or {}
    text = plain(data.get("rich_text"))
    if t == "paragraph":
        return _cont(text)
    if t.startswith("heading_"):
        return "#" * int(t[-1]) + " " + _cont(text)
    if t == "bulleted_list_item":
        return "- " + _cont(text)
    if t == "numbered_list_item":
        return "1. " + _cont(text)
    if t == "to_do":
        return ("- [x] " if data.get("checked") else "- [ ] ") + _cont(text)
    if t == "quote":
        return "> " + _cont(text, "> ")
    if t == "code":
        return f"```{data.get('language') or 'plain text'}\n{text}\n```"
    return "---"  # divider


def serialize(blocks: List[Dict[str, Any]]) -> str:
    return "\n".join(to_line(b) for b in blocks)


def parse(text: str) -> List[Dict[str, Any]]:
    """Text → items: {"kind": "ph", "id8"} or {"kind": "blk", "type", "text", "checked"?, "language"?}."""
    lines = text.replace("\r\n", "\n").split("\n")
    items: List[Dict[str, Any]] = []
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.startswith("```"):
            lang = line[3:].strip().lower() or "plain text"
            body: List[str] = []
            i += 1
            while i < len(lines) and lines[i].strip() != "```":
                body.append(lines[i])
                i += 1
            items.append({"kind": "blk", "type": "code", "text": "\n".join(body),
                          "language": lang if lang in CODE_LANGS else "plain text"})
            i += 1
            continue
        m = PLACEHOLDER.match(line.strip())
        if m:
            items.append({"kind": "ph", "id8": m.group(1)})
            i += 1
            continue
        parts = [line]
        while parts[-1].endswith("\\") and i + 1 < len(lines):
            parts[-1] = parts[-1][:-1]
            i += 1
            parts.append(lines[i])
        items.append(_item(parts))
        i += 1
    return items


def _item(parts: List[str]) -> Dict[str, Any]:
    first = parts[0]
    rest = parts[1:]

    def joined(head: str, strip: str = "") -> str:
        return "\n".join([head] + [p[len(strip):] if strip and p.startswith(strip) else p for p in rest])

    for level in (3, 2, 1):
        mark = "#" * level + " "
        if first.startswith(mark):
            return {"kind": "blk", "type": f"heading_{level}", "text": joined(first[len(mark):])}
    m = re.match(r"^- \[( |x|X)\] (.*)$", first)
    if m:
        return {"kind": "blk", "type": "to_do", "text": joined(m.group(2)), "checked": m.group(1) != " "}
    if first.startswith("- ") or first.startswith("* "):
        return {"kind": "blk", "type": "bulleted_list_item", "text": joined(first[2:])}
    m = re.match(r"^\d+[.)] (.*)$", first)
    if m:
        return {"kind": "blk", "type": "numbered_list_item", "text": joined(m.group(1))}
    if first.startswith("> ") or first == ">":
        return {"kind": "blk", "type": "quote", "text": joined(first[2:], "> ")}
    if first.strip() in ("---", "***") and not rest:
        return {"kind": "blk", "type": "divider", "text": ""}
    return {"kind": "blk", "type": "paragraph", "text": joined(first)}


def item_line(item: Dict[str, Any], by8: Dict[str, Dict[str, Any]]) -> str:
    if item["kind"] == "ph":
        b = by8.get(item["id8"])
        return placeholder(b) if b else f"⟦? · {item['id8']}⟧"
    fake = {"id": "0" * 32, "type": item["type"], "has_children": False,
            item["type"]: {"rich_text": [{"plain_text": item["text"]}], "checked": item.get("checked"),
                           "language": item.get("language")}}
    return to_line(fake)


def payload(item: Dict[str, Any]) -> Dict[str, Any]:
    """The type-specific body for creating or updating a block."""
    t = item["type"]
    if t == "divider":
        return {}
    body: Dict[str, Any] = {"rich_text": rich(item["text"])}
    if t == "to_do":
        body["checked"] = bool(item.get("checked"))
    if t == "code":
        body["language"] = item.get("language") or "plain text"
    return body


def plan(old: List[Dict[str, Any]], text: str) -> List[Tuple[str, Any]]:
    """Operations that turn the page's top-level blocks *old* into *text*, in order:
       ("update", block_id, item) · ("delete", block_id) · ("insert", after_block_id | None, [items]).
    Read-only blocks are never updated, deleted or created."""
    by8 = {short_id(b["id"]): b for b in old}
    new = parse(text)
    a = [to_line(b) for b in old]
    b = [item_line(it, by8) for it in new]
    ops: List[Tuple[str, Any]] = []
    anchor: Optional[str] = None            # last block that stays where it is
    pending: List[Dict[str, Any]] = []

    def flush(final: bool = False) -> None:
        nonlocal pending
        # The 2022-06-28 API can only insert *after* a block. Lines typed above the first surviving block
        # wait for it and go right after it (noted), unless nothing survives (then appending is exact).
        if pending and (anchor is not None or final):
            ops.append(("insert", anchor, pending))
            pending = []

    def add(item: Dict[str, Any]) -> None:
        if item["kind"] == "blk":
            pending.append(item)

    def settle(block_id: str) -> None:
        nonlocal anchor
        if anchor is None and pending:
            anchor = block_id
            ops.append(("note", "top"))
            flush()
            return
        flush()
        anchor = block_id

    def keep(block: Dict[str, Any]) -> None:
        settle(block["id"])

    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
        if tag == "equal":
            for blk in old[i1:i2]:
                keep(blk)
            continue
        olds, news = old[i1:i2], new[j1:j2]
        # inside a changed run, pair blocks of the same type (in order) so they are edited in place
        ta = [o["type"] if editable(o) else f"ro:{o['id']}" for o in olds]
        tb = [n["type"] if n["kind"] == "blk" else f"ph:{n['id8']}" for n in news]
        for t2, a1, a2, b1, b2 in difflib.SequenceMatcher(a=ta, b=tb, autojunk=False).get_opcodes():
            if t2 == "equal":
                for o, n in zip(olds[a1:a2], news[b1:b2]):
                    if editable(o):
                        ops.append(("update", o["id"], n))
                    settle(o["id"])
                continue
            for o in olds[a1:a2]:
                if editable(o):
                    ops.append(("delete", o["id"]))
                else:
                    settle(o["id"])           # read-only: stays, whatever the text says
            for n in news[b1:b2]:
                add(n)
    flush(final=True)
    return ops


def display(blocks: List[Dict[str, Any]], children: Dict[str, List[Dict[str, Any]]]) -> List[Dict[str, Any]]:
    """Blocks for the read view: shown types with their text, toggles with their first level."""
    out = []
    for b in blocks:
        t = b.get("type", "")
        data = b.get(t) or {}
        item: Dict[str, Any] = {"id": b["id"], "type": t if t in SHOWN else "unsupported", "text": block_text(b)}
        if t == "to_do":
            item["checked"] = bool(data.get("checked"))
        if t == "code":
            item["language"] = data.get("language")
        if t == "callout":
            icon = data.get("icon") or {}
            item["icon"] = icon.get("emoji") if icon.get("type") == "emoji" else None
        if t not in SHOWN:
            item["label"] = tr(f"nb_{t}") if t in LABELLED else t
        if b.get("has_children") and b["id"] in children:
            item["children"] = display(children[b["id"]], {})
        out.append(item)
    return out
