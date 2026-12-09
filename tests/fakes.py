import json


class FakeHttp:
    """Routes (method, url-prefix) → response JSON (or a callable taking the request body)."""

    def __init__(self, routes):
        self.routes, self.calls = routes, []

    def __call__(self, method, url, headers, body):
        self.calls.append((method, url, headers, body))
        for (m, prefix), resp in self.routes.items():
            if m == method and url.startswith(prefix):
                if callable(resp):
                    resp = resp(body)
                status, doc = resp if isinstance(resp, tuple) else (200, resp)
                return status, json.dumps(doc).encode()
        return 404, b'{"message":"no route"}'
