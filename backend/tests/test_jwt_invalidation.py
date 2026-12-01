import tempfile
import unittest

import app.routes.auth as auth

from app import create_app
from app.models import User
from extensions import db


class JwtInvalidationTests(unittest.TestCase):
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
        admin = User(nama="Admin", email="admin@example.com", role="admin", is_active=True)
        admin.set_password("Admin123!")
        user = User(nama="User", email="u@example.com", role="mahasiswa", is_active=True)
        user.set_password("Password123")
        db.session.add_all([admin, user])
        db.session.commit()
        self.user_id = user.id
        self.client = self.app.test_client()
        self.admin_token = self._login("admin@example.com", "Admin123!")
        self.user_token = self._login("u@example.com", "Password123")

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()
        self.tmp.cleanup()
        auth._RATE_LIMITS.clear()

    def _login(self, email, password):
        res = self.client.post("/api/auth/login", json={"email": email, "password": password})
        self.assertEqual(res.status_code, 200)
        return res.get_json()["data"]["access_token"]

    def test_old_token_rejected_after_admin_password_reset(self):
        res = self.client.put(
            f"/api/admin/users/{self.user_id}/password",
            headers={"Authorization": f"Bearer {self.admin_token}"},
            json={"password": "NewPass123!"},
        )
        self.assertEqual(res.status_code, 200)
        res = self.client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {self.user_token}"},
        )
        self.assertEqual(res.status_code, 401)

    def test_old_token_rejected_after_deactivation(self):
        res = self.client.put(
            f"/api/admin/users/{self.user_id}/status",
            headers={"Authorization": f"Bearer {self.admin_token}"},
            json={"is_active": False},
        )
        self.assertEqual(res.status_code, 200)
        res = self.client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {self.user_token}"},
        )
        self.assertEqual(res.status_code, 401)

    def test_logout_still_blocks_token(self):
        res = self.client.post(
            "/api/auth/logout",
            headers={"Authorization": f"Bearer {self.user_token}"},
        )
        self.assertEqual(res.status_code, 200)
        res = self.client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {self.user_token}"},
        )
        self.assertEqual(res.status_code, 401)


if __name__ == "__main__":
    unittest.main()
