"""Secrets the user gave Hermes (plugin settings of type `secret`), read only through Hermes's secret scope."""

from __future__ import annotations

from typing import Optional

NOTION_TOKEN = "HERMES_DASHBOARD_NOTION_TOKEN"
GBRAIN_TOKEN = "HERMES_DASHBOARD_GBRAIN_TOKEN"
PEOPLE_PASSWORD = "HERMES_DASHBOARD_PEOPLE_PASSWORD"


def secret(name: str) -> Optional[str]:
    """The value Hermes holds for *name* (for the active agent), or None when it is unset or Hermes is absent."""
    try:
        from agent.secret_scope import get_secret  # type: ignore
    except ImportError:
        return None
    value = get_secret(name)
    return value.strip() if isinstance(value, str) and value.strip() else None
