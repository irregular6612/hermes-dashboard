"""Settings: plugins.entries.hermes-dashboard.settings in config.yaml, with neutral defaults."""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Dict, Optional

PLUGIN_ID = "hermes-dashboard"
HOME = Path.home()


def hermes_home() -> Path:
    return Path(os.environ.get("HERMES_HOME") or HOME / ".hermes")


@dataclass
class Settings:
    sources_file: Path = field(default_factory=lambda: hermes_home() / "dashboard/sources.yaml")
    brain_root: Optional[Path] = None         # folder of brain pages (people/, projects/, …); None = not set
    wiki_root: Optional[Path] = None          # root of the note wiki; None = not set
    gbrain_url: str = "http://127.0.0.1:3131/mcp"
    calendar_provider: str = "google"          # "google" (falls back to the briefing) or "briefing"
    google_include: str = ""                   # comma-separated calendar names; empty = all but excluded
    google_exclude: str = ""                   # comma-separated names, on top of birthdays/holidays/contacts
    todo_provider: str = "notion"              # "notion" or "none"
    notion_tasks_db: str = ""                  # Tasks database id; empty = find the database titled "Tasks"
    notion_parent_title: str = ""              # title of a page above that database, to tell several apart
    board_columns: str = ""                    # comma-separated Status names; empty = the default five
    media_dir: str = "Media"                   # media-v1 notes, relative to wiki_root
    language: str = "en"                       # "en" or "ko": the page and the backend messages


_PATH_KEYS = ("sources_file", "brain_root", "wiki_root")


def from_mapping(raw: Optional[Dict[str, Any]]) -> Settings:
    s = Settings()
    for key, value in (raw or {}).items():
        if not hasattr(s, key) or value in (None, ""):
            continue
        if key in _PATH_KEYS:
            value = Path(os.path.expanduser(str(value)))
        elif not isinstance(value, str):
            continue
        setattr(s, key, value)
    return s


def load() -> Settings:
    """Read the plugin settings from Hermes' config.yaml; defaults when Hermes is not importable."""
    try:
        from hermes_cli.config import load_config_readonly  # type: ignore

        entries = (load_config_readonly() or {}).get("plugins", {}).get("entries", {}) or {}
        return from_mapping((entries.get(PLUGIN_ID) or {}).get("settings") or {})
    except Exception:
        return Settings()
