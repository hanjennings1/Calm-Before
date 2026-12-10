"""County details: FEMA National Risk Index scores, disaster declaration history and preparedness checklist."""

import re

from flask import Blueprint, current_app, jsonify
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from models import db, County, CountyRisk
from services.checklist import build_checklist
from services.openfema import OpenFEMAError, get_county_declarations

counties_bp = Blueprint("counties", __name__)

FIPS_PATTERN = re.compile(r"^\d{5}$")       # exactly five digits, e.g. "45045"


def _find_county(fips):
    """Validate a FIPS code and look up its county.
    Returns (county, None) when found, or (None, error_response) when not.
    """
    # 400: not a 5-digit FIPS code
    if not FIPS_PATTERN.match(fips):
        return None, (jsonify(error="County FIPS code must be exactly 5 digits."), 400)

    # 404: valid format, but no county exists
    county = db.session.get(County, fips)
    if county is None:
        return None, (jsonify(error=f"County {fips} not found."), 404)

    return county, None


def _scored_risks(fips):
    """A county's hazards that have a score, highest risk first."""
    return db.session.scalars(
        select(CountyRisk)
        .options(joinedload(CountyRisk.hazard))         # load hazard names in the same query
        .where(CountyRisk.county_fips == fips, CountyRisk.score.is_not(None))
        .order_by(CountyRisk.score.desc())
    ).all()


@counties_bp.get("/counties/<fips>/risk")
def get_county_risk(fips):
    county, error = _find_county(fips)
    if error:
        return error

    # 200: hazards that have a score, highest risk first
    return jsonify(
        county=county.to_dict(),
        hazards=[risk.to_dict() for risk in _scored_risks(fips)],
    ), 200


@counties_bp.get("/counties/<fips>/declarations")
def get_declarations(fips):
    county, error = _find_county(fips)
    if error:
        return error

    # 502: OpenFEMA is unreachable or returned an error
    try:
        declarations = get_county_declarations(fips)
    except OpenFEMAError as err:
        current_app.logger.warning("OpenFEMA error: %s", err)
        return jsonify(error="Disaster history is unavailable right now."), 502

    # 200: zero or more declarations with newest listed first
    return jsonify(
        county=county.to_dict(),
        count=len(declarations),
        declarations=declarations,
    ), 200


@counties_bp.get("/counties/<fips>/checklist")
def get_checklist(fips):
    county, error = _find_county(fips)
    if error:
        return error

    # 200: universal topics, then topics for this county's biggest hazards
    hazards = [risk.to_dict() for risk in _scored_risks(fips)]
    return jsonify(
        county=county.to_dict(),
        topics=build_checklist(hazards),
    ), 200