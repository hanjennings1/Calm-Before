import pytest
from sqlalchemy import text

from app import create_app
from config import TestConfig
from models import db, County, Hazard, CountyRisk


@pytest.fixture(scope="session")
def app():
    """One app and one set of tables for the whole test run."""
    app = create_app(TestConfig)
    assert "calm_before_test" in app.config["SQLALCHEMY_DATABASE_URI"], "Tests must use the test database!"
    with app.app_context():
        db.drop_all()      # clear anything left over from an interrupted run
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture(autouse=True)
def clean_tables(app):
    """After each test, empty every table with one fast TRUNCATE."""
    yield
    db.session.remove()
    table_names = ", ".join(table.name for table in db.metadata.sorted_tables)
    db.session.execute(text(f"TRUNCATE {table_names} RESTART IDENTITY CASCADE"))
    db.session.commit()


@pytest.fixture
def client(app):
    """A test client for making requests without running the server."""
    return app.test_client()

@pytest.fixture
def seed_risks(app):
    """Greenville County with a few hazards (scores from the real NRI data)."""
    db.session.add_all([
        County(fips="45045", name="Greenville County", state="SC",
               risk_score=93.95674300254453, risk_rating="Relatively Moderate"),
        Hazard(code="ISTM", name="Ice Storm"),
        Hazard(code="IFLD", name="Inland Flooding"),
        Hazard(code="HRCN", name="Hurricane"),
        Hazard(code="TSUN", name="Tsunami"),
    ])
    db.session.flush()
    # Added out of order on purpose, so the test proves the endpoint sorts them
    db.session.add_all([
        CountyRisk(county_fips="45045", hazard_code="HRCN", score=83.02044221944097, rating="Relatively Moderate"),
        CountyRisk(county_fips="45045", hazard_code="ISTM", score=99.6001332889037, rating="Very High"),
        CountyRisk(county_fips="45045", hazard_code="IFLD", score=96.02417302798982, rating="Relatively High"),
        CountyRisk(county_fips="45045", hazard_code="TSUN", score=None, rating="Not Applicable"),
    ])
    db.session.commit()