"""The lock in front of the brain's people pages: a screen cover, opened with a password for 10 minutes.

The password is a Hermes secret (setting `people_password`, stored under HERMES_DASHBOARD_PEOPLE_PASSWORD and
read with agent.secret_scope.get_secret when someone tries to unlock); it is compared in constant time. A good
password yields a random token kept here, in memory, as its SHA-256 for 10 minutes. Nothing here logs or
returns the password. With no password set there is no lock.
"""

from __future__ import annotations

import hashlib
import hmac
import secrets
import threading
import time
from datetime import datetime, timezone
from typing import Any, Callable, Dict, Optional

TTL_S = 600
FREE_TRIES = 5


class Locked(Exception):
    pass


class NotConfigured(Exception):
    pass


class TooMany(Exception):
    def __init__(self, retry_after: int):
        super().__init__("too many tries")
        self.retry_after = retry_after


class Lock:
    def __init__(self, secret: Callable[[], Optional[str]], clock: Callable[[], float] = time.time):
        self._secret, self._clock = secret, clock
        self._sessions: Dict[str, float] = {}
        self._fails = 0
        self._wait_until = 0.0
        self._mutex = threading.Lock()

    @staticmethod
    def _key(token: str) -> str:
        return hashlib.sha256(token.encode()).hexdigest()

    def unlock(self, password: Any) -> Dict[str, Any]:
        now = self._clock()
        with self._mutex:
            if now < self._wait_until:
                raise TooMany(int(self._wait_until - now) + 1)
        if not isinstance(password, str) or not password:
            raise Locked()
        secret = self._secret()
        if secret is None:
            raise NotConfigured()
        ok = hmac.compare_digest(password.encode("utf-8"), secret.encode("utf-8"))
        del secret
        with self._mutex:
            if not ok:
                self._fails += 1
                if self._fails >= FREE_TRIES:
                    self._wait_until = now + min(3600, 30 * 2 ** (self._fails - FREE_TRIES))
                raise Locked()
            self._fails, self._wait_until = 0, 0.0
            token = secrets.token_urlsafe(32)
            expires = now + TTL_S
            self._sessions[self._key(token)] = expires
        return {"token": token, "expires_at": datetime.fromtimestamp(expires, timezone.utc).isoformat(timespec="seconds"),
                "ttl_s": TTL_S}

    def check(self, token: Any) -> bool:
        if not isinstance(token, str) or not token:
            return False
        now = self._clock()
        with self._mutex:
            for k in [k for k, exp in self._sessions.items() if exp <= now]:
                del self._sessions[k]
            exp = self._sessions.get(self._key(token))
        return exp is not None and exp > now

    def remaining(self, token: str) -> int:
        with self._mutex:
            exp = self._sessions.get(self._key(token), 0)
        return max(0, int(exp - self._clock()))

    def lock(self, token: Any) -> None:
        if isinstance(token, str):
            with self._mutex:
                self._sessions.pop(self._key(token), None)
