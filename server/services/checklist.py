"""Preparedness checklist: pick the topics that match a county's top hazards."""

import json
from functools import lru_cache
from pathlib import Path

CHECKLIST_PATH = Path(__file__).resolve().parent.parent / "data" / "checklist.json"

# Hazards rated at least this high get their own checklist topics
RELEVANT_RATINGS = {"Relatively Moderate", "Relatively High", "Very High"}


@lru_cache(maxsize=1)
def load_topics():
    """Read checklist.json once and reuse it (the file only changes with a deploy)."""
    with CHECKLIST_PATH.open(encoding="utf-8") as file:
        return json.load(file)["topics"]


def build_checklist(hazards):
    """Return universal topics first, then hazard topics ordered by the county's risk.

    `hazards` is a list of dicts like CountyRisk.to_dict():
    {"hazard_code": "ISTM", "hazard_name": "Ice Storm", "rating": "Very High", "score": 99.1}
    """
    # Only hazards with a meaningful rating, keyed by code
    relevant = {
        hazard["hazard_code"]: hazard
        for hazard in hazards
        if hazard["rating"] in RELEVANT_RATINGS
    }

    universal = []
    matched = []
    for topic in load_topics():
        if topic["universal"]:
            universal.append({**topic, "because_of": []})
            continue

        # This county's relevant hazards that the topic covers, highest score first
        hits = sorted(
            (relevant[code] for code in topic["hazards"] if code in relevant),
            key=lambda hazard: hazard["score"],
            reverse=True,
        )
        if hits:
            topic_with_reasons = {**topic, "because_of": [hazard["hazard_name"] for hazard in hits]}
            matched.append((hits[0]["score"], topic_with_reasons))

    # Topics tied to the county's biggest risks come first
    matched.sort(key=lambda pair: pair[0], reverse=True)
    return universal + [topic for _, topic in matched]