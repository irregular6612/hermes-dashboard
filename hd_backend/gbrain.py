"""brain page writes go through the gbrain MCP HTTP server, so its database stays the source of truth.

JSON-RPC `tools/call` POSTed to the server with `Authorization: Bearer <token>`. The token is the `gbrain_token`
setting, a secret read through Hermes (agent.secret_scope.get_secret) on every request; it is never logged,
returned or put in an exception message.
"""

from __future__ import annotations

import json
import re
import urllib.error
import urllib.request
import uuid
from typing import Any, Callable, Dict, Optional, Tuple

from .http import open_url
from .i18n import t

WRAPPED = re.compile(r"^\[quoted conversation excerpt[^\]\n]*\]\n(`{3,}|~{3,})[a-z]*\n(.*)\n\1[ \t]*\n?$", re.S)


class GbrainError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code, self.message = code, message


class RevisionConflict(GbrainError):
    def __init__(self):
        super().__init__("revision_conflict", t("changed_elsewhere"))


def unwrap(value: Any) -> Optional[str]:
    """gbrain fences page text as quoted source material; return the text inside the fence."""
    if not isinstance(value, str):
        return None
    m = WRAPPED.match(value)
    if m:
        return m.group(2)
    return None if value.startswith("[quoted conversation excerpt") else value


def single_edit(old: str, new: str) -> Optional[Tuple[str, str]]:
    """One (old_text, new_text) replacement turning *old* into *new*, whose old_text occurs exactly once
    in *old* and is cut at line boundaries. None when there is no change or no unique span short of the
    whole page (then the caller replaces the page)."""
    if old == new:
        return None
    p = 0
    limit = min(len(old), len(new))
    while p < limit and old[p] == new[p]:
        p += 1
    s = 0
    while s < limit - p and old[len(old) - 1 - s] == new[len(new) - 1 - s]:
        s += 1
    a = old.rfind("\n", 0, p) + 1                      # start of the first changed line
    b = old.find("\n", len(old) - s)                    # end of the last changed line
    b = len(old) if b == -1 else b
    b = max(b, a)
    while True:
        seg = old[a:b]
        if seg and old.find(seg) == a and old.find(seg, a + 1) == -1:   # unique, overlaps included
            tail = len(old) - b
            return seg, new[a:len(new) - tail]
        if a == 0 and b == len(old):
            return None
        if a > 0:                                       # grow one line up, then one line down
            a = old.rfind("\n", 0, a - 1) + 1
        if b < len(old):
            nb = old.find("\n", b + 1)
            b = len(old) if nb == -1 else nb


class GbrainClient:
    def __init__(self, url: str, token: Callable[[], Optional[str]],
                 post: Optional[Callable[[str, bytes, Dict[str, str]], bytes]] = None, timeout: float = 30):
        self.url, self.token, self.timeout = url, token, timeout
        self._post = post or self._http_post

    def _http_post(self, url: str, body: bytes, headers: Dict[str, str]) -> bytes:
        req = urllib.request.Request(url, data=body, headers=headers, method="POST")
        try:
            with open_url(req, timeout=self.timeout) as r:
                return r.read()
        except urllib.error.HTTPError as exc:
            raise GbrainError("http_error", t("gbrain_http", code=exc.code)) from None
        except (urllib.error.URLError, OSError):
            raise GbrainError("unreachable", t("gbrain_unreachable", url=self.url)) from None

    def _token(self) -> str:
        token = self.token()
        if not token:
            raise GbrainError("no_token", t("gbrain_no_token"))
        return token

    def call(self, tool: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
        body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call",
                           "params": {"name": tool, "arguments": arguments}}).encode()
        raw = self._post(self.url, body, {
            "Authorization": "Bearer " + self._token(), "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream"}).decode("utf-8", "replace")
        msg = None
        for line in raw.splitlines():
            if line.startswith("data:"):
                msg = line[5:].strip()
        try:
            doc = json.loads(msg if msg is not None else raw)
        except json.JSONDecodeError:
            raise GbrainError("bad_response", t("gbrain_bad_response")) from None
        if doc.get("error"):
            raise GbrainError("rpc_error", str(doc["error"].get("message", t("gbrain_error")))[:300])
        result = doc.get("result") or {}
        text = "".join(c.get("text", "") for c in result.get("content") or [] if isinstance(c, dict))
        if "revision_conflict" in text:
            raise RevisionConflict()
        if result.get("isError"):
            code = "tool_error"
            try:
                code = str(json.loads(text).get("code") or code)
            except (json.JSONDecodeError, AttributeError):
                pass
            raise GbrainError(code, t("gbrain_failed", tool=tool, detail=text[:300]))
        try:
            return json.loads(text) if text else {}
        except json.JSONDecodeError:
            return {"text": text}

    def page_for_edit(self, slug: str) -> Dict[str, Any]:
        page = self.call("get_page", {"slug": slug, "include_content": True})
        text = unwrap(page.get("content"))
        revision = page.get("revision")
        if text is None or not isinstance(revision, str):
            raise GbrainError("unreadable", t("gbrain_unreadable"))
        return {"text": text, "revision": revision}

    def save(self, slug: str, base_text: str, new_text: str, revision: str, overwrite: bool = False) -> Dict[str, Any]:
        """Save *new_text*. Normal save: edit_page (one exact replacement) or put_page, both guarded by
        *revision*; a stale revision raises RevisionConflict. overwrite=True: the user chose to replace the
        page that changed elsewhere; put_page against its current revision."""
        rid = str(uuid.uuid4())
        if overwrite:
            current = self.page_for_edit(slug)
            out = self.call("put_page", {"slug": slug, "content": new_text, "expected_revision": current["revision"],
                                         "request_id": rid, "wait_ms": 25000})
        else:
            edit = single_edit(base_text, new_text)
            if base_text == new_text:
                return {"saved": False, "revision": revision}
            if edit:
                out = self.call("edit_page", {"slug": slug, "expected_revision": revision, "request_id": rid,
                                              "edits": [{"old_text": edit[0], "new_text": edit[1]}]})
            else:
                out = self.call("put_page", {"slug": slug, "content": new_text, "expected_revision": revision,
                                             "request_id": rid, "wait_ms": 25000})
        new_rev = out.get("revision") or out.get("knowledge_revision")
        status = out.get("status")
        return {"saved": True, "revision": new_rev if isinstance(new_rev, str) else None,
                "status": status if isinstance(status, str) else None}
