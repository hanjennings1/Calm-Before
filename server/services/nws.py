"""Client for the National Weather Service alerts API (api.weather.gov)."""

import requests
from flask import current_app

from services.cache import TTLCache

NWS_BASE_URL = "https://api.weather.gov"
TIMEOUT_SECONDS = 10

_alerts_cache = TTLCache(ttl_seconds=120)       # alerts change often: keep approx 2 minutes


class NWSError(Exception):
    """Raised when the NWS API can't be reached or returns an error."""


def get_active_alerts(lat, lon):
    """Active alerts covering a point, simplified for the front end."""
    point = f"{lat:.4f},{lon:.4f}"      # NWS accepts at most 4 decimal places

    cached = _alerts_cache.get(point)
    if cached is not None:
        return cached

    try:
        response = requests.get(
            f"{NWS_BASE_URL}/alerts/active",
            params={"point": point},
            headers={
                "User-Agent": current_app.config["NWS_USER_AGENT"],
                "Accept": "application/geo+json",
            },
            timeout=TIMEOUT_SECONDS,
        )
        response.raise_for_status()
    except requests.RequestException as err:
        raise NWSError(f"NWS failed: {err}") from err

    alerts = [_simplify(feature) for feature in response.json().get("features", [])]
    _alerts_cache.set(point, alerts)
    return alerts


def _simplify(feature):
    """Keep only the fields the app uses."""
    props = feature.get("properties", {})
    return {
        "id": props.get("id"),
        "event": props.get("event"),              # e.g. "Flood Warning"
        "severity": props.get("severity"),        # Extreme / Severe / Moderate / Minor / Unknown
        "urgency": props.get("urgency"),
        "headline": props.get("headline"),
        "description": props.get("description"),
        "instruction": props.get("instruction"),  # what to do
        "area": props.get("areaDesc"),
        "effective": props.get("effective"),
        "expires": props.get("expires"),
        "geometry": feature.get("geometry"),      # GeoJSON shape for the map (can be null)
    }