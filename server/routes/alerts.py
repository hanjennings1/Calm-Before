"""Active weather alerts for a point, from the National Weather Service."""

from flask import Blueprint, current_app, jsonify, request

from services.nws import NWSError, get_active_alerts

alerts_bp = Blueprint("alerts", __name__)


@alerts_bp.get("/alerts")
def get_alerts():
    # 400: lat/lon missing or not numbers
    lat = request.args.get("lat", type=float)
    lon = request.args.get("lon", type=float)
    if lat is None or lon is None:
        return jsonify(error="lat and lon are required and must be numbers."), 400

    # 400: outside valid coordinate ranges
    if not (-90 <= lat <= 90 and -180 <= lon <= 180):
        return jsonify(error="lat must be between -90 and 90, lon between -180 and 180."), 400

    # 502: NWS unreachable or returned an error
    try:
        alerts = get_active_alerts(lat, lon)
    except NWSError as err:
        current_app.logger.warning("NWS error: %s", err)
        return jsonify(error="Weather alerts are unavailable right now."), 502

    # 200: zero or more alerts
    return jsonify(count=len(alerts), alerts=alerts), 200