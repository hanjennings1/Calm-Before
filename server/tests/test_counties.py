import pytest


def test_hazards_sorted_highest_first(client, seed_risks):
    data = client.get("/api/counties/45045/risk").get_json()

    assert [h["hazard_code"] for h in data["hazards"]] == ["ISTM", "IFLD", "HRCN"]


def test_hazards_without_score_are_left_out(client, seed_risks):
    data = client.get("/api/counties/45045/risk").get_json()

    assert "TSUN" not in [h["hazard_code"] for h in data["hazards"]]


def test_scores_are_rounded(client, seed_risks):
    data = client.get("/api/counties/45045/risk").get_json()

    assert data["county"]["risk_score"] == 94.0
    assert data["hazards"][0]["score"] == 99.6


def test_includes_county_details_and_hazard_names(client, seed_risks):
    data = client.get("/api/counties/45045/risk").get_json()

    assert data["county"]["name"] == "Greenville County"
    assert data["county"]["risk_rating"] == "Relatively Moderate"
    assert data["hazards"][0]["hazard_name"] == "Ice Storm"
    assert data["hazards"][0]["rating"] == "Very High"


def test_unknown_county_returns_404(client, seed_risks):
    response = client.get("/api/counties/99999/risk")

    assert response.status_code == 404
    assert "not found" in response.get_json()["error"]


@pytest.mark.parametrize("bad_fips", ["4504", "450451", "abcde"])
def test_invalid_fips_returns_400(client, bad_fips):
    response = client.get(f"/api/counties/{bad_fips}/risk")

    assert response.status_code == 400