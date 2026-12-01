"""Fake objects shared by tests, so tests never call real external APIs."""
import requests


class FakeResponse:
    """Stands in for a requests.Response in tests."""

    def __init__(self, payload, status_code=200):
        self._payload = payload
        self.status_code = status_code

    def json(self):
        return self._payload

    def raise_for_status(self):
        if self.status_code >= 400:
            raise requests.HTTPError(f"{self.status_code} error")