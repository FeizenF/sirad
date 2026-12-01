import tempfile
import time
import unittest
from collections import deque

import app.routes.auth as auth
from app import create_app
from app.models import User
from extensions import db


class RateLimitTests(unittest.TestCase):
    def setUp(self):
        auth._RATE_LIMITS.clear()

    def test_blocks_after_limit(self):
        for _ in range(3):
            allowed, _ = auth._rate_limit("k", 3, 60)
            self.assertTrue(allowed)
        allowed, retry = auth._rate_limit("k", 3, 60)
        self.assertFalse(allowed)
        self.assertGreaterEqual(retry, 1)

    def test_window_expires(self):
        for _ in range(2):
            allowed, _ = auth._rate_limit("k2", 2, 1)
            self.assertTrue(allowed)
        allowed, _ = auth._rate_limit("k2", 2, 1)
        self.assertFalse(allowed)
        time.sleep(1.1)
        allowed, _ = auth._rate_limit("k2", 2, 1)
        self.assertTrue(allowed)

    def test_cleanup_uses_bucket_window(self):
        now = time.time()
        auth._RATE_LIMITS.clear()
        auth._RATE_LIMITS["register:ip:1"] = (deque([now - 120]), 3600)
        for i in range(10005):
            auth._RATE_LIMITS[f"login:ip:old-{i}"] = (deque([now - 120]), 60)
        allowed, _ = auth._rate_limit("login:ip:trigger", 10, 60)
        self.assertTrue(allowed)
        self.assertIn("register:ip:1", auth._RATE_LIMITS)

    def test_empty_bucket_removed_on_access(self):
        auth._RATE_LIMITS.clear()
        auth._RATE_LIMITS["old"] = (deque([time.time() - 10]), 1)
        # prune happens; bucket becomes empty then gets new event
        allowed, _ = auth._rate_limit("old", 5, 1)
        self.assertTrue(allowed)
        self.assertTrue(all(len(v) > 0 for v, _ in auth._RATE_LIMITS.values()))
        # force-empty bucket should be removed by cleanup path
        auth._RATE_LIMITS.clear()
        for i in range(10005):
            auth._RATE_LIMITS[f"stale-{i}"] = (deque([time.time() - 120]), 60)
        auth._rate_limit("trigger", 10, 60)
        self.assertTrue(all(len(v) > 0 for v, _ in auth._RATE_LIMITS.values()))


class RateLimitRouteTests(unittest.TestCase):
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
        user = User(nama="U", email="u@example.com", role="mahasiswa", is_active=True)
        user.set_password("Password123")
        db.session.add(user)
        db.session.commit()
        self.client = self.app.test_client()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()
        self.tmp.cleanup()
        auth._RATE_LIMITS.clear()

    def test_login_route_returns_429(self):
        for _ in range(10):
            res = self.client.post(
                "/api/auth/login",
                json={"email": "u@example.com", "password": "wrong"},
            )
            self.assertIn(res.status_code, (401, 429))
        res = self.client.post(
            "/api/auth/login",
            json={"email": "u@example.com", "password": "wrong"},
        )
        self.assertEqual(res.status_code, 429)

    def test_register_route_returns_429(self):
        for i in range(5):
            res = self.client.post(
                "/api/auth/register",
                json={
                    "nama": "User Test",
                    "email": f"new{i}@example.com",
                    "password": "Password123",
                    "nim": f"1234567{i}",
                    "program_studi": "Informatika",
                    "semester": 5,
                    "ipk": 3.5,
                },
            )
            self.assertIn(res.status_code, (201, 422, 429))
        res = self.client.post(
            "/api/auth/register",
            json={
                "nama": "User Test",
                "email": "newx@example.com",
                "password": "Password123",
                "nim": "12345679",
                "program_studi": "Informatika",
                "semester": 5,
                "ipk": 3.5,
            },
        )
        self.assertEqual(res.status_code, 429)


if __name__ == "__main__":
    unittest.main()