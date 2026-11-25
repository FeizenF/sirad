"""Authentication helpers and role based access control."""

from functools import wraps

from flask import g, jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.models import User, ROLE_ADMIN


def current_user():
    if getattr(g, "current_user", None) is not None:
        return g.current_user
    identity = get_jwt_identity()
    try:
        user_id = int(identity)
    except (TypeError, ValueError):
        return None
    g.current_user = User.query.filter_by(id=user_id).first()
    return g.current_user


def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            user = current_user()
            if not user or not user.is_active:
                return (
                    jsonify({"message": "Akun tidak ditemukan atau tidak aktif."}),
                    401,
                )
            if user.role not in roles:
                return (
                    jsonify(
                        {
                            "message": "Anda tidak memiliki hak akses untuk tindakan ini."
                        }
                    ),
                    403,
                )
            return fn(*args, **kwargs)

        return wrapper

    return decorator


mahasiswa_required = role_required("mahasiswa")
admin_required = role_required(ROLE_ADMIN)
dosen_required = role_required("dosen")
