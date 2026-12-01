"""Client for OpenFEMA's Disaster Declarations Summaries API."""

import requests

from services.cache import TTLCache

OPENFEMA_URL = "https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries"
TIMEOUT_SECONDS = 15
MAX_RECORDS = 1000

_declarations_cache = TTLCache(ttl_seconds=24 * 60 * 60)    # history rarely changes: keep 24 hours


class OpenFEMAError(Exception):
    """Raised when OpenFEMA can't be reached or returns an error"""


def get_county_declarations(fips):
    """Disaster declarations for a county (plus statewide ones), one per disaster, newest first."""
    cached = _declarations_cache.get(fips)
    if cached is not None:
        return cached

    state_code, county_code = fips[:2], fips[2:]        # "45045" -> "45", "045"
    params = {
        "$filter": (
            f"fipsStateCode eq '{state_code}' and "
            f"(fipsCountyCode eq '{county_code}' or designatedArea eq 'Statewide')"
        ),
        "$select": "disasterNumber,declarationType,declarationTitle,incidentType,"
                   "declarationDate,incidentBeginDate,incidentEndDate,designatedArea",
        "$orderby": "declarationDate desc",
        "$top": MAX_RECORDS,
    }

    try:
        response = requests.get(OPENFEMA_URL, params=params, timeout=TIMEOUT_SECONDS)
        response.raise_for_status()
    except requests.RequestException as err:
        raise OpenFEMAError(f"OpenFEMA failed: {err}") from err

    records = response.json().get("DisasterDeclarationsSummaries", [])
    declarations = _one_per_disaster(records)
    _declarations_cache.set(fips, declarations)
    return declarations


def _one_per_disaster(records):
    """One row per disaster. If a disaster has a county row and a statewide row, keep the county row."""
    by_number = {}
    for record in records:
        number = record.get("disasterNumber")
        existing = by_number.get(number)
        if existing is None or existing["area"] == "Statewide":
            by_number[number] = _simplify(record)
    return list(by_number.values())


def _simplify(record):
    """Keep only the fields the app uses, with friendlier names."""
    return {
        "disaster_number": record.get("disasterNumber"),
        "type": record.get("declarationType"),        # DR = major disaster, EM = emergency, FM = fire
        "title": record.get("declarationTitle"),
        "incident_type": record.get("incidentType"),  # e.g. "Hurricane", "Severe Storm"
        "declared": record.get("declarationDate"),
        "incident_begin": record.get("incidentBeginDate"),
        "incident_end": record.get("incidentEndDate"),
        "area": record.get("designatedArea"),
    }