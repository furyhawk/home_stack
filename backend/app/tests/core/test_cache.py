import asyncio
from unittest.mock import patch

from app.core.cache import LRUCache, cache_response


def test_lru_cache_get_missing_key_returns_none() -> None:
    cache = LRUCache()

    assert cache.get("missing") is None


def test_lru_cache_set_then_get_returns_value() -> None:
    cache = LRUCache()

    cache.set("key", {"value": 1})

    assert cache.get("key") == {"value": 1}


def test_lru_cache_expires_after_ttl() -> None:
    cache = LRUCache(ttl=10)

    with patch("app.core.cache.time.time", return_value=100.0):
        cache.set("key", "value")

    with patch("app.core.cache.time.time", return_value=120.0):
        assert cache.get("key") is None

    assert "key" not in cache.cache


def test_lru_cache_evicts_least_recently_used_entry() -> None:
    cache = LRUCache(max_size=2)
    cache.set("first", 1)
    cache.set("second", 2)

    cache.set("third", 3)

    assert cache.get("first") is None
    assert cache.get("second") == 2
    assert cache.get("third") == 3


def test_lru_cache_setting_existing_key_marks_it_recent() -> None:
    cache = LRUCache(max_size=2)
    cache.set("first", 1)
    cache.set("second", 2)

    cache.set("first", 10)
    cache.set("third", 3)

    assert cache.get("first") == 10
    assert cache.get("second") is None


def test_lru_cache_clear_removes_all_entries() -> None:
    cache = LRUCache()
    cache.set("first", 1)

    cache.clear()

    assert cache.get("first") is None


def test_cache_response_returns_cached_result() -> None:
    cache = LRUCache()
    calls: list[int] = []

    @cache_response(_ttl=10, cache=cache)
    async def compute(value: int) -> dict[str, int]:
        calls.append(value)
        return {"value": value}

    async def call_twice() -> tuple[dict[str, int], dict[str, int]]:
        return await compute(1), await compute(1)

    first, second = asyncio.run(call_twice())

    assert first == second == {"value": 1}
    assert calls == [1]
