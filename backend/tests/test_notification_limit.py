import tempfile
import unittest

import app.routes.auth as auth

from app import create_app
from app.models import Notifikasi, User
from extensions import db


class NotificationLimitTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.app = create_app(
            type(
                "Cfg",
                (),
                {
                    "ENV": "development",
                    "DEBUG": False,
                    "SECRET_KEY": "test-secret-key-12345678901234567890",
                    "JWT_SECRET_KEY": "test-jwt-secret-12345678901234567890",
                    "JWT_SECRET_KEY_CONFIGURED": True,
                    "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
                    "SQLALCHEMY_TRACK_MODIFICATIONS": False,
                    "SQLALCHEMY_ENGINE_OPTIONS": {},
                    "UPLOAD_FOLDER": self.tmp.name,
                    "MAX_CONTENT_LENGTH": 5 * 1024 * 1024,
                    "CORS_ORIGINS": ["http://localhost"],
                },
            )
        )
        self.ctx = self.app.app_context()
        self.ctx.push()
        db.create_all()
        user = User(nama="U", email="u@example.com", role="mahasiswa", is_active=True)
        user.set_password("Password123")
        db.session.add(user)
        db.session.flush()
        for i in range(120):
            db.session.add(Notifikasi(user_id=user.id, judul=f"N{i}", pesan="p"))
        db.session.commit()
        self.client = self.app.test_client()
        res = self.client.post(
            "/api/auth/login",
            json={"email": "u@example.com", "password": "Password123"},
        )
        self.token = res.get_json()["data"]["access_token"]

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()
        self.tmp.cleanup()
        auth._RATE_LIMITS.clear()

    def test_limit_capped_at_100(self):
        res = self.client.get(
            "/api/notifikasi?limit=1000",
            headers={"Authorization": f"Bearer {self.token}"},
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.get_json()["data"]["items"]), 100)

    def test_negative_limit_clamped(self):
        res = self.client.get(
            "/api/notifikasi?limit=-5",
            headers={"Authorization": f"Bearer {self.token}"},
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.get_json()["data"]["items"]), 1)


if __name__ == "__main__":
    unittest.main()
