import tempfile
import unittest
from datetime import datetime, timedelta, timezone

import app.routes.auth as auth
from app import create_app
from app.models import TokenBlocklist, User
from app.routes.auth import _cleanup_token_blocklist
from extensions import db


class TokenBlocklistCleanupTests(unittest.TestCase):
    def setUp(self):
        auth._RATE_LIMITS.clear()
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

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()
        self.tmp.cleanup()
        auth._RATE_LIMITS.clear()

    def test_cleanup_removes_expired_blocklist(self):
        now = datetime.now(timezone.utc)
        db.session.add(TokenBlocklist(jti="old", expires_at=now - timedelta(hours=1)))
        db.session.add(TokenBlocklist(jti="new", expires_at=now + timedelta(hours=1)))
        db.session.commit()
        _cleanup_token_blocklist()
        db.session.commit()
        jtis = [r.jti for r in TokenBlocklist.query.all()]
        self.assertEqual(jtis, ["new"])

    def test_logout_stores_expires_at(self):
        user = User(nama="U", email="u@example.com", role="mahasiswa", is_active=True)
        user.set_password("Password123")
        db.session.add(user)
        db.session.commit()
        client = self.app.test_client()
        res = client.post("/api/auth/login", json={"email": "u@example.com", "password": "Password123"})
        token = res.get_json()["data"]["access_token"]
        res = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(res.status_code, 200)
        row = TokenBlocklist.query.first()
        self.assertIsNotNone(row)
        self.assertIsNotNone(row.expires_at)


if __name__ == "__main__":
    unittest.main()
