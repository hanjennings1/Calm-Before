import pytest
from sqlalchemy import text

from app import create_app
from config import TestConfig
from models import db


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