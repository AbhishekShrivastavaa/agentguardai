import os

os.environ.setdefault("JWT_SECRET_KEY", "test-only-auth-secret-long-enough-32-bytes")

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.auth_routes import router as auth_router
from app.database import Base, get_db


def test_registration_rejects_case_insensitive_username_duplicate(tmp_path):
    engine = create_engine(
        f"sqlite:///{tmp_path / 'auth.db'}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(bind=engine)
    test_session = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    def override_get_db():
        db = test_session()
        try:
            yield db
        finally:
            db.close()

    app = FastAPI()
    app.include_router(auth_router)
    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as client:
        created = client.post(
            "/auth/register",
            json={
                "username": "CaseUser",
                "email": "first@example.com",
                "password": "valid-password",
            },
        )
        duplicate = client.post(
            "/auth/register",
            json={
                "username": "caseuser",
                "email": "second@example.com",
                "password": "another-password",
            },
        )
        login = client.post(
            "/auth/login",
            data={"username": "caseuser", "password": "valid-password"},
        )

    engine.dispose()

    assert created.status_code == 201
    assert duplicate.status_code == 409
    assert login.status_code == 200
