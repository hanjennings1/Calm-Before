import pytest

from services.checklist import build_checklist, load_topics

ALL_NRI_CODES = {
    "AVLN", "CFLD", "CWAV", "DRGT", "ERQK", "HAIL", "HWAV", "HRCN", "IFLD",
    "ISTM", "LNDS", "LTNG", "SWND", "TRND", "TSUN", "VLCN", "WFIR", "WNTW",
}


def ids(topics):
    return [topic["id"] for topic in topics]


# --- The service on its own (no database) ---

def test_universal_topics_always_included():
    assert ids(build_checklist([])) == ["kit", "plan", "alerts"]


def test_low_rated_hazards_add_no_topics():
    hazards = [{"hazard_code": "ERQK", "hazard_name": "Earthquake", "rating": "Relatively Low", "score": 80.0}]

    assert "earthquakes" not in ids(build_checklist(hazards))


def test_every_nri_hazard_has_a_topic():
    covered = {code for topic in load_topics() for code in topic["hazards"]}

    assert covered == ALL_NRI_CODES


def test_cached_topics_are_not_changed():
    hazards = [{"hazard_code": "TRND", "hazard_name": "Tornado", "rating": "Very High", "score": 99.0}]
    build_checklist(hazards)

    assert all("because_of" not in topic for topic in load_topics())


# --- The endpoint (uses the Greenville seed data from conftest.py) ---

def test_topics_follow_the_countys_biggest_risks(client, seed_risks):
    data = client.get("/api/counties/45045/checklist").get_json()

    # Ice Storm (99.6) -> power and winter, Inland Flooding (96.0) -> floods, Hurricane (83.0) -> hurricanes
    assert ids(data["topics"]) == ["kit", "plan", "alerts", "power", "winter", "floods", "hurricanes"]


def test_topics_explain_which_hazards_they_cover(client, seed_risks):
    topics = {topic["id"]: topic for topic in client.get("/api/counties/45045/checklist").get_json()["topics"]}

    assert topics["power"]["because_of"] == ["Ice Storm", "Hurricane"]
    assert topics["kit"]["because_of"] == []


def test_unscored_hazards_add_no_topics(client, seed_risks):
    data = client.get("/api/counties/45045/checklist").get_json()

    # Greenville's Tsunami row has no score, so no tsunami topic
    assert "earthquakes" not in ids(data["topics"])


def test_unknown_county_returns_404(client, seed_risks):
    assert client.get("/api/counties/99999/checklist").status_code == 404


@pytest.mark.parametrize("bad_fips", ["4504", "abcde"])
def test_invalid_fips_returns_400(client, bad_fips):
    assert client.get(f"/api/counties/{bad_fips}/checklist").status_code == 400