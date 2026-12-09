#!/usr/bin/env python3
"""Example data source for the dashboard's Today sections. Standard library only; reads and writes no file.

  today_example.py countdown "Label=YYYY-MM-DD" "Label=MM-DD" ...   # days left (MM-DD = next occurrence)
  today_example.py hello                                            # a short getting-started list

Each subcommand prints one JSON object: {"items": [...], "note": ...}. See the README, "Today sections".
"""

import datetime as dt
import json
import sys


def out(items, note=None):
    print(json.dumps({"items": items, "note": note}, ensure_ascii=False))


def countdown(specs):
    today = dt.date.today()
    rows = []
    for spec in specs:
        label, _, when = spec.partition("=")
        try:
            if len(when) == 5:  # MM-DD: the next time that day comes round
                day = dt.date(today.year, int(when[:2]), int(when[3:]))
                if day < today:
                    day = day.replace(year=today.year + 1)
            else:
                day = dt.date.fromisoformat(when)
        except ValueError:
            rows.append((10**6, {"title": f"{label}: not a date ({when})", "tone": "muted"}))
            continue
        days = (day - today).days
        if days >= 0:
            item = {"title": f"{label}: {day.isoformat()} · D-{days}"}
            if days <= 14:
                item["tone"] = "warn"
            rows.append((days, item))
    out([item for _, item in sorted(rows, key=lambda r: r[0])], f"as of {today.isoformat()}")


def hello():
    out([
        {"title": "Add your own sections", "detail": "Copy examples/sources.yaml to $HERMES_HOME/dashboard/sources.yaml and edit it"},
        {"title": "Connect Google Calendar", "detail": "Plugin settings, then: hermes auth add hermes-dashboard:google"},
        {"title": "Connect Notion tasks", "detail": "Plugin settings: notion_token"},
        {"title": "Point the graph at your notes", "detail": "Plugin settings: brain_root, wiki_root"},
    ], "This list comes from the bundled example sources file.")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "countdown":
        countdown(sys.argv[2:])
    elif cmd == "hello":
        hello()
    else:
        sys.exit(f"unknown subcommand: {cmd!r}")
