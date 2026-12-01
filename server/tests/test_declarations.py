import json
from pathlib import Path

import pytest
import requests

from models import db, County
from services import openfema
from tests.fakes import FakeResponse

SAMPLE_FILE = Path(__file__).parent / "fixtures" / "openfema_declarations_sample.json"


@pytest.fixture(autouse=True)
def clear_declarations_cache():
    """Start every test with an empty cache."""
    openfema._declarations_cache.clear()
    yield
    openfema._declarations_cache.clear()


@pytest.fixture
def greenville(app):
    """The county must exist in the database before its history is looked up."""
    db.session.add(County(fips="45045", name="Greenville County", state="SC"))
    db.session.commit()


@pytest.fixture
def fake_openfema(monkeypatch):
    """Replace requests.get in the OpenFEMA client with a fake that returns the sample file."""
    calls = []
    payload = json.loads(SAMPLE_FILE.read_text())

    def fake_get(url, **kwargs):
        calls.append({"url": url, **kwargs})
        return FakeResponse(payload)

    monkeypatch.setattr(openfema.requests, "get", fake_get)
    return calls


def test_one_row_per_disaster_newest_first(client, greenville, fake_openfema):
    data = client.get("/api/counties/45045/declarations").get_json()

    assert data["county"]["name"] == "Greenville County"
    assert data["count"] == 3
    assert [d["disaster_number"] for d in data["declarations"]] == [9001, 9002, 9003]


def test_county_row_preferred_over_statewide_row(client, greenville, fake_openfema):
    data = client.get("/api/counties/45045/declarations").get_json()

    assert data["declarations"][0]["area"] == "Greenville (County)"


def test_statewide_only_disaster_is_kept(client, greenville, fake_openfema):
    data = client.get("/api/counties/45045/declarations").get_json()

    statewide = data["declarations"][-1]
    assert statewide["area"] == "Statewide"
    assert statewide["incident_end"] is None


def test_filter_matches_county_and_statewide_not_tribal(client, greenville, fake_openfema):
    client.get("/api/counties/45045/declarations")

    filter_text = fake_openfema[0]["params"]["$filter"]
    assert "fipsStateCode eq '45'" in filter_text
    assert "fipsCountyCode eq '045'" in filter_text
    assert "designatedArea eq 'Statewide'" in filter_text
    assert "'000'" not in filter_text          # 000 also matches tribal declarations


def test_second_request_uses_cache(client, greenville, fake_openfema):
    client.get("/api/counties/45045/declarations")
    client.get("/api/counties/45045/declarations")

    assert len(fake_openfema) == 1             # OpenFEMA called once, not twice


def test_openfema_failure_returns_502(client, greenville, monkeypatch):
    def broken_get(url, **kwargs):
        raise requests.ConnectionError("network down")

    monkeypatch.setattr(openfema.requests, "get", broken_get)
    response = client.get("/api/counties/45045/declarations")

    assert response.status_code == 502
    assert "unavailable" in response.get_json()["error"]


def test_unknown_county_returns_404_without_calling_openfema(client, fake_openfema):
    response = client.get("/api/counties/99999/declarations")

    assert response.status_code == 404
    assert fake_openfema == []                 # never reached OpenFEMA


@pytest.mark.parametrize("bad_fips", ["4504", "450451", "abcde"])
def test_invalid_fips_returns_400(client, fake_openfema, bad_fips):
    response = client.get(f"/api/counties/{bad_fips}/declarations")

    assert response.status_code == 400
    assert fake_openfema == []