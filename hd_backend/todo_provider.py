"""Where the TODO list lives. There is no local store on purpose: a provider plugs in by implementing
TodoProvider and being named in the `todo_provider` setting. `notion` (notion_tasks.py) is the one in use.

Item shape: {"id": str, "title": str, "status": str, "due": ISO date or date-time | None, "due_has_time": bool,
             "priority": 1 | 2 | 3 | None, "project_ids": [str], "done": bool}
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, Optional, Protocol

from .i18n import t

ID_RE = re.compile(r"^[A-Za-z0-9_.:@-]{1,200}$")


class TodoNotConnected(Exception):
    pass


class TodoProvider(Protocol):
    name: str
    connected: bool

    def list(self) -> List[Dict[str, Any]]: ...
    def add(self, title: str, due: Optional[str], priority: Optional[int]) -> Dict[str, Any]: ...
    def update(self, item_id: str, changes: Dict[str, Any]) -> Dict[str, Any]: ...
    def complete(self, item_id: str, done: bool) -> Dict[str, Any]: ...
    def delete(self, item_id: str) -> None: ...


class NotConnected:
    """No TODO service (todo_provider: none): the panel says so."""

    name = "none"
    connected = False

    @property
    def notice(self) -> str:
        return t("todo_none")

    def list(self) -> List[Dict[str, Any]]:
        return []

    def _refuse(self, *_a: Any, **_k: Any) -> Any:
        raise TodoNotConnected(self.notice)

    add = update = complete = delete = _refuse


def make(name: str, **kwargs: Any) -> Any:
    if name == "notion":
        from .notion_tasks import NotionTasks

        return NotionTasks(**kwargs)
    return NotConnected()
