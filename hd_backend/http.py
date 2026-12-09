"""A tiny JSON-over-HTTPS client (standard library). Injected into the providers so tests never touch the network."""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any, Callable, Dict, Optional, Tuple

Http = Callable[[str, str, Dict[str, str], Optional[bytes]], Tuple[int, bytes]]


def open_url(req: urllib.request.Request, timeout: float):
    """Hermes's opener for requests that carry a credential (drops it on a cross-origin redirect);
    plain urlopen only where Hermes is not importable (tests, development)."""
    try:
        from hermes_cli.urllib_security import open_credentialed_url  # type: ignore
    except ImportError:
        return urllib.request.urlopen(req, timeout=timeout)
    return open_credentialed_url(req, timeout=timeout)


def urllib_http(method: str, url: str, headers: Dict[str, str], body: Optional[bytes]) -> Tuple[int, bytes]:
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with open_url(req, timeout=20) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read()


class HttpFailure(Exception):
    def __init__(self, status: int, detail: str):
        super().__init__(f"HTTP {status}: {detail}")
        self.status, self.detail = status, detail


def call_json(http: Http, method: str, url: str, headers: Dict[str, str], payload: Any = None,
              form: Optional[bytes] = None) -> Any:
    body = form if form is not None else (json.dumps(payload).encode() if payload is not None else None)
    hdrs = dict(headers)
    if payload is not None:
        hdrs["Content-Type"] = "application/json"
    if form is not None:
        hdrs["Content-Type"] = "application/x-www-form-urlencoded"
    try:
        status, raw = http(method, url, hdrs, body)
    except (urllib.error.URLError, OSError) as exc:
        raise HttpFailure(0, f"network ({type(exc).__name__})") from None
    try:
        doc = json.loads(raw.decode("utf-8")) if raw else {}
    except (UnicodeDecodeError, json.JSONDecodeError):
        doc = {}
    if status >= 400:
        detail = ""
        if isinstance(doc, dict):
            err = doc.get("error")
            detail = str(doc.get("message") or (err.get("message") if isinstance(err, dict) else err) or doc.get("code") or "")
        raise HttpFailure(status, detail[:200])
    return doc
