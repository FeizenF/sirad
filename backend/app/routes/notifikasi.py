from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.models import Notifikasi
from app.services.notifikasi import daftar_notifikasi, jumlah_belum_dibaca
from app.utils.responses import fail, ok
from app.utils.security import current_user
from extensions import db

notifikasi_bp = Blueprint("notifikasi", __name__, url_prefix="/api/notifikasi")


@notifikasi_bp.get("")
@jwt_required()
def list_notifikasi():
    user = current_user()
    if not user:
        return fail("Akun tidak ditemukan.", 401)
    only_unread = request.args.get("only_unread", "false").lower() == "true"
    limit_raw = request.args.get("limit", type=int)
    limit = 100 if limit_raw is None else max(1, min(limit_raw, 100))
    items = daftar_notifikasi(user.id, limit=limit, only_unread=only_unread)
    return ok(
        {
            "items": items,
            "belum_dibaca": jumlah_belum_dibaca(user.id),
        }
    )


@notifikasi_bp.put("/<int:notifikasi_id>/read")
@jwt_required()
def tandai_dibaca(notifikasi_id):
    user = current_user()
    notifikasi = Notifikasi.query.filter_by(
        id=notifikasi_id, user_id=user.id
    ).first()
    if not notifikasi:
        return fail("Notifikasi tidak ditemukan.", 404)
    notifikasi.is_read = True
    db.session.commit()
    return ok(notifikasi.to_dict(), "Notifikasi ditandai telah dibaca.")


@notifikasi_bp.put("/read-all")
@jwt_required()
def tandai_semua():
    user = current_user()
    jumlah = Notifikasi.query.filter_by(user_id=user.id, is_read=False).update(
        {Notifikasi.is_read: True}, synchronize_session=False
    )
    db.session.commit()
    return ok({"jumlah": jumlah}, "Semua notifikasi telah dibaca.")


@notifikasi_bp.delete("/<int:notifikasi_id>")
@jwt_required()
def hapus_notifikasi(notifikasi_id):
    user = current_user()
    notifikasi = Notifikasi.query.filter_by(
        id=notifikasi_id, user_id=user.id
    ).first()
    if not notifikasi:
        return fail("Notifikasi tidak ditemukan.", 404)
    db.session.delete(notifikasi)
    db.session.commit()
    return ok(None, "Notifikasi berhasil dihapus.")
