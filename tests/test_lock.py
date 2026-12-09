import json

import pytest

from hermes_dashboard_backend import lock as lk


def make(secret="pw-1", t0=1000.0):
    clock = [t0]
    return lk.Lock(lambda: secret, clock=lambda: clock[0]), clock


def test_unlock_check_expire_and_lock():
    lock, clock = make()
    with pytest.raises(lk.Locked):
        lock.unlock("wrong")
    with pytest.raises(lk.Locked):
        lock.unlock("")
    out = lock.unlock("pw-1")
    assert set(out) == {"token", "expires_at", "ttl_s"} and "pw-1" not in json.dumps(out)
    tok = out["token"]
    assert lock.check(tok) and not lock.check("other") and not lock.check(None)
    assert tok not in lock._sessions            # stored hashed
    clock[0] += 599
    assert lock.check(tok) and lock.remaining(tok) == 1
    clock[0] += 1
    assert not lock.check(tok)
    tok2 = lock.unlock("pw-1")["token"]
    lock.lock(tok2)
    assert not lock.check(tok2)


def test_backoff_after_five_failures():
    lock, clock = make()
    for _ in range(5):
        with pytest.raises(lk.Locked):
            lock.unlock("bad")
    with pytest.raises(lk.TooMany) as exc:
        lock.unlock("pw-1")                     # even the right password waits
    assert exc.value.retry_after == 31
    clock[0] += 31
    with pytest.raises(lk.Locked):
        lock.unlock("bad")
    with pytest.raises(lk.TooMany) as exc:
        lock.unlock("pw-1")
    assert exc.value.retry_after == 61          # doubled
    clock[0] += 61
    assert lock.check(lock.unlock("pw-1")["token"])


def test_not_configured():
    lock = lk.Lock(lambda: None)
    with pytest.raises(lk.NotConfigured):
        lock.unlock("x")




def test_secret_is_none_outside_hermes():
    from hermes_dashboard_backend import credentials

    assert credentials.secret(credentials.PEOPLE_PASSWORD) is None   # agent.secret_scope is not importable here
