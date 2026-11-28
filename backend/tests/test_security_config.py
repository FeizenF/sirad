import importlib
import os
import tempfile
import unittest
from unittest.mock import patch

import config as config_module
from app import create_app


BASE_CONFIG = {
    "ENV": "production",
    "DEBUG": False,
    "SECRET_KEY": "a" * 32,
    "JWT_SECRET_KEY": "b" * 32,
    "JWT_SECRET_KEY_CONFIGURED": True,
}


def config(**overrides):
    return type("UnsafeConfig", (), {**BASE_CONFIG, **overrides})


class ProductionSecurityConfigTests(unittest.TestCase):
    def assert_rejected(self, **overrides):
        with self.assertRaises(RuntimeError):
            create_app(config(**overrides))

    def test_missing_secret_key(self):
        self.assert_rejected(SECRET_KEY="")

    def test_missing_jwt_secret_key(self):
        self.assert_rejected(JWT_SECRET_KEY_CONFIGURED=False)

    def test_placeholder_secret_key(self):
        self.assert_rejected(SECRET_KEY="dev-secret-key-change-me")

    def test_placeholder_jwt_secret_key(self):
        self.assert_rejected(JWT_SECRET_KEY="ganti-dengan-string-acak-panjang-berbeda")

    def test_weak_secret_key(self):
        self.assert_rejected(JWT_SECRET_KEY="short")

    def test_identical_secrets(self):
        same = "c" * 40
        self.assert_rejected(SECRET_KEY=same, JWT_SECRET_KEY=same)

    def test_debug_enabled(self):
        self.assert_rejected(DEBUG=True)

    def test_valid_production_config(self):
        with tempfile.TemporaryDirectory() as upload_folder:
            app = create_app(
                config(
                    UPLOAD_FOLDER=upload_folder,
                    CORS_ORIGINS=["http://localhost"],
                    SQLALCHEMY_DATABASE_URI="sqlite://",
                )
            )
        self.assertFalse(app.debug)
        self.assertEqual(app.config["ENV"], "production")


class ConfigParsingTests(unittest.TestCase):
    def test_empty_app_env_falls_back_to_flask_env(self):
        try:
            with patch.dict(os.environ, {"APP_ENV": "", "FLASK_ENV": "production"}):
                importlib.reload(config_module)
                self.assertEqual(config_module.Config.ENV, "production")
        finally:
            importlib.reload(config_module)

    def test_debug_flag_matches_flask(self):
        try:
            with patch.dict(os.environ, {"FLASK_DEBUG": "2"}):
                importlib.reload(config_module)
                self.assertTrue(config_module.Config.DEBUG)
        finally:
            importlib.reload(config_module)

    def test_create_app_rejects_unsafe_production_config(self):
        try:
            with patch.dict(
                os.environ,
                {
                    "APP_ENV": "",
                    "FLASK_ENV": "production",
                    "FLASK_DEBUG": "0",
                    "SECRET_KEY": "dev-secret-key-change-me",
                    "JWT_SECRET_KEY": "ganti-dengan-string-acak-panjang-berbeda",
                },
            ):
                importlib.reload(config_module)
                with self.assertRaises(RuntimeError):
                    create_app(config_module.Config)
        finally:
            importlib.reload(config_module)


if __name__ == "__main__":
    unittest.main()
