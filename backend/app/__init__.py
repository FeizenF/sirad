import logging
import os

from flask import Flask, jsonify, request
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from werkzeug.exceptions import HTTPException

from config import Config
from extensions import cors, db, jwt, migrate
from app.utils.validators import ValidationError
from app.services.pendaftaran_service import TransitionError

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)


def _validate_security_config(app):
    if app.config.get("ENV") != "production":
        return
    if app.config.get("DEBUG"):
        raise RuntimeError("Debug mode tidak boleh aktif di produksi.")
    placeholders = {
        "dev-secret-key-change-me",
        "ganti-dengan-string-acak-panjang",
        "ganti-dengan-string-acak-panjang-berbeda",
    }
    if not app.config.get("JWT_SECRET_KEY_CONFIGURED"):
        raise RuntimeError("JWT_SECRET_KEY wajib ditentukan secara eksplisit di produksi.")
    values = {}
    for key in ("SECRET_KEY", "JWT_SECRET_KEY"):
        value = (app.config.get(key) or "").strip()
        if not value or value.lower() in placeholders:
            raise RuntimeError(f"{key} wajib memakai nilai kuat di produksi.")
        if len(value) < 32:
            raise RuntimeError(f"{key} wajib minimal 32 karakter di produksi.")
        values[key] = value
    if values["SECRET_KEY"] == values["JWT_SECRET_KEY"]:
        raise RuntimeError("SECRET_KEY dan JWT_SECRET_KEY wajib berbeda di produksi.")


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    _validate_security_config(app)
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=False,
    )

    # Import models so that metadata is registered for migrations.
    from app import models  # noqa: F401
    from app.models import TokenBlocklist, User

    from app.routes.admin import admin_bp
    from app.routes.auth import auth_bp
    from app.routes.dosen import dosen_bp
    from app.routes.files import files_bp
    from app.routes.mahasiswa import mahasiswa_bp
    from app.routes.notifikasi import notifikasi_bp
    from app.routes.public import public_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(public_bp)
    app.register_blueprint(mahasiswa_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(dosen_bp)
    app.register_blueprint(notifikasi_bp)
    app.register_blueprint(files_bp)

    @jwt.token_in_blocklist_loader
    def token_in_blocklist(jwt_header, jwt_payload):
        jti = jwt_payload.get("jti")
        if jti and (
            db.session.query(TokenBlocklist.id).filter_by(jti=jti).first() is not None
        ):
            return True
        identity = jwt_payload.get("sub")
        try:
            user_id = int(identity)
        except (TypeError, ValueError):
            return True
        user = db.session.query(User.is_active, User.token_version).filter_by(id=user_id).first()
        if not user or not user.is_active:
            return True
        claim_ver = jwt_payload.get("ver", 0)
        try:
            claim_ver = int(claim_ver)
        except (TypeError, ValueError):
            return True
        return claim_ver != int(user.token_version or 0)

    @jwt.expired_token_loader
    def expired_token(jwt_header, jwt_payload):
        return (
            jsonify(
                {
                    "message": "Sesi Anda telah berakhir. Silakan login kembali.",
                    "errors": {"token": "expired"},
                }
            ),
            401,
        )

    @jwt.invalid_token_loader
    def invalid_token(reason):
        return (
            jsonify({"message": "Token autentikasi tidak valid.", "errors": {"token": reason}}),
            401,
        )

    @jwt.unauthorized_loader
    def missing_token(reason):
        return (
            jsonify(
                {
                    "message": "Autentikasi diperlukan untuk mengakses sumber daya ini.",
                    "errors": {"token": reason},
                }
            ),
            401,
        )

    @jwt.revoked_token_loader
    def revoked_token(jwt_header, jwt_payload):
        return (
            jsonify({"message": "Token sudah tidak berlaku. Silakan login kembali."}),
            401,
        )

    @app.errorhandler(ValidationError)
    def handle_validation_error(error):
        return (
            jsonify({"message": error.message, "errors": error.errors}),
            422,
        )

    @app.errorhandler(TransitionError)
    def handle_transition_error(error):
        return jsonify({"message": error.message}), 409

    @app.errorhandler(IntegrityError)
    def handle_integrity_error(error):
        db.session.rollback()
        app.logger.warning("IntegrityError: %s", error)
        return (
            jsonify(
                {
                    "message": "Data tidak dapat disimpan karena melanggar aturan keunikan atau relasi."
                }
            ),
            409,
        )

    @app.errorhandler(413)
    def too_large(error):
        limit_mb = app.config["MAX_CONTENT_LENGTH"] // (1024 * 1024)
        return (
            jsonify({"message": f"Ukuran file melebihi batas {limit_mb} MB."}),
            413,
        )

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"message": "Endpoint atau data tidak ditemukan."}), 404

    @app.errorhandler(405)
    def method_not_allowed(error):
        return jsonify({"message": "Metode HTTP tidak diizinkan."}), 405

    @app.errorhandler(HTTPException)
    def http_exception(error):
        return jsonify({"message": error.description}), error.code

    @app.errorhandler(SQLAlchemyError)
    def handle_db_error(error):
        db.session.rollback()
        app.logger.exception("Database error: %s", error)
        return (
            jsonify({"message": "Terjadi kesalahan pada database."}),
            500,
        )

    @app.errorhandler(Exception)
    def handle_unexpected(error):
        db.session.rollback()
        app.logger.exception("Unhandled error: %s", error)
        return (
            jsonify(
                {
                    "message": "Terjadi kesalahan pada server. Silakan coba lagi atau hubungi admin."
                }
            ),
            500,
        )

    @app.after_request
    def security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "no-referrer")
        response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        csp = app.config.get("CSP_HEADER", "").strip()
        if csp:
            response.headers.setdefault("Content-Security-Policy", csp)
        if app.config.get("ENABLE_HSTS"):
            response.headers.setdefault(
                "Strict-Transport-Security", "max-age=31536000; includeSubDomains"
            )
        if request.path.startswith("/api/"):
            response.headers.setdefault("Cache-Control", "no-store")
        return response

    @app.get("/api/health")
    def health():
        return jsonify(
            {
                "status": "ok",
                "service": "Sistem Informasi Rekrutmen Asisten Dosen",
            }
        )

    @app.cli.command("seed")
    def seed_command():
        """Seed initial accounts and demo vacancies (idempotent)."""
        from app.utils.seed import seed_data

        seed_data(app)

    @app.cli.command("init-db")
    def init_db_command():
        """Create all tables without migrations (development helper)."""
        db.create_all()
        print("Tabel database berhasil dibuat.")

    @app.shell_context_processor
    def shell_context():
        return {"db": db, "app": app}

    return app
