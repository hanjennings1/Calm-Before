import json
from pathlib import Path

import pytest
import requests

from services import nws
from tests.fakes import FakeResponse

SAMPLE_FILE = Path(__file__).parent / "fixtures" / "nws_alerts_sample.json"


@pytest.fixture(autouse=True)
def clear_alerts_cache():
    """Start every test with an empty cache."""
    nws._alerts_cache.clear()
    yield
    nws._alerts_cache.clear()


@pytest.fixture
def fake_nws(monkeypatch):
    """Replace requests.get in the NWS client with a fake that returns the sample file."""
    calls = []
    payload = json.loads(SAMPLE_FILE.read_text())

    def fake_get(url, **kwargs):
        calls.append({"url": url, **kwargs})
        return FakeResponse(payload)

    monkeypatch.setattr(nws.requests, "get", fake_get)
    return calls


def test_returns_simplified_alerts(client, fake_nws):
    data = client.get("/api/alerts?lat=34.63447&lon=-82.937301").get_json()

    assert data["count"] == 2
    flood, winter = data["alerts"]
    assert flood["event"] == "Flood Warning"
    assert flood["severity"] == "Severe"
    assert flood["geometry"]["type"] == "Polygon"
    assert winter["geometry"] is None          # zone-based alert: no shape
    assert winter["instruction"] is None


def test_sends_user_agent_and_rounded_point(client, fake_nws):
    client.get("/api/alerts?lat=34.63447&lon=-82.937301")

    call = fake_nws[0]
    assert call["headers"]["User-Agent"] == "(calm-before-tests, test@example.com)"
    assert call["params"]["point"] == "34.6345,-82.9373"
    assert call["timeout"] == nws.TIMEOUT_SECONDS


def test_second_request_uses_cache(client, fake_nws):
    client.get("/api/alerts?lat=34.63447&lon=-82.937301")
    client.get("/api/alerts?lat=34.63447&lon=-82.937301")

    assert len(fake_nws) == 1                  # NWS called once, not twice


def test_nws_connection_failure_returns_502(client, monkeypatch):
    def broken_get(url, **kwargs):
        raise requests.ConnectionError("network down")

    monkeypatch.setattr(nws.requests, "get", broken_get)
    response = client.get("/api/alerts?lat=34.6&lon=-82.9")

    assert response.status_code == 502
    assert "unavailable" in response.get_json()["error"]


def test_nws_server_error_returns_502(client, monkeypatch):
    monkeypatch.setattr(nws.requests, "get", lambda url, **kwargs: FakeResponse({}, status_code=503))
    response = client.get("/api/alerts?lat=34.6&lon=-82.9")

    assert response.status_code == 502


@pytest.mark.parametrize("query", ["lat=abc&lon=-82.9", "lat=34.6", "lat=200&lon=0", ""])
def test_invalid_input_returns_400_without_calling_nws(client, fake_nws, query):
    response = client.get(f"/api/alerts?{query}")

    assert response.status_code == 400
    assert fake_nws == []                      # never reached NWS


def make_feature(alert_id, event="High Wind Warning", area="Zone A", expires="2026-12-11T07:00:00-07:00"):
    """A minimal NWS alert in GeoJSON form."""
    return {
        "properties": {"id": alert_id, "event": event, "severity": "Severe", "areaDesc": area, "expires": expires},
        "geometry": None,
    }


def test_duplicate_alerts_are_combined(client, monkeypatch):
    payload = {"features": [
        make_feature("a", area="Eastern Glacier"),
        make_feature("b", area="Southern Rocky Mountain Front"),
    ]}
    monkeypatch.setattr(nws.requests, "get", lambda url, **kwargs: FakeResponse(payload))

    data = client.get("/api/alerts?lat=48.6&lon=-112.3").get_json()

    assert data["count"] == 1
    assert data["alerts"][0]["area"] == "Eastern Glacier; Southern Rocky Mountain Front"


def test_different_alerts_are_kept_separate(client, monkeypatch):
    payload = {"features": [
        make_feature("a"),
        make_feature("b", event="Winter Storm Watch"),
        make_feature("c", expires="2026-12-12T07:00:00-07:00"),
    ]}
    monkeypatch.setattr(nws.requests, "get", lambda url, **kwargs: FakeResponse(payload))

    data = client.get("/api/alerts?lat=48.6&lon=-112.3").get_json()

    assert data["count"] == 3