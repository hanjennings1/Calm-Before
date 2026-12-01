"""A tiny in-memory cache with expiry, shared by the API clients."""

import time


class TTLCache:
    def __init__(self, ttl_seconds):
        self.ttl = ttl_seconds      # how long each entry stays valid
        self._store = {}            # key -> (expires_at, value)

    def get(self, key):
        item = self._store.get(key)
        if item is None:
            return None                       # never cached
        expires_at, value = item
        if time.monotonic() > expires_at:
            del self._store[key]              # expired: remove it
            return None
        return value                          # still fresh

    def set(self, key, value):
        self._store[key] = (time.monotonic() + self.ttl, value)   # save with its expiry time

    def clear(self):
        self._store.clear()                   # empty the cache (used by tests)