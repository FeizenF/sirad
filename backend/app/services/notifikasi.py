"""Notification creation helpers used across the application."""

from app.models import Notifikasi, User, ROLE_ADMIN
from extensions import db


def buat_notifikasi(user_id, judul, pesan, tipe="info", link=None, commit=False):
    if not user_id:
        return None
    notif = Notifikasi(
        user_id=user_id,
        judul=judul,
        pesan=pesan,
        tipe=tipe,
        link=link,
    )
    db.session.add(notif)
    if commit:
        db.session.commit()
    return notif


def notifikasi_semua_admin(judul, pesan, tipe="info", link=None):
    admins = User.query.filter_by(role=ROLE_ADMIN, is_active=True).all()
    for admin in admins:
        buat_notifikasi(admin.id, judul, pesan, tipe, link)
    return len(admins)


def daftar_notifikasi(user_id, limit=None, only_unread=False):
    query = Notifikasi.query.filter_by(user_id=user_id)
    if only_unread:
        query = query.filter_by(is_read=False)
    query = query.order_by(Notifikasi.created_at.desc())
    if limit is not None:
        try:
            limit = max(1, min(int(limit), 100))
        except (TypeError, ValueError):
            limit = 100
        query = query.limit(limit)
    return [n.to_dict() for n in query.all()]


def jumlah_belum_dibaca(user_id):
    return Notifikasi.query.filter_by(user_id=user_id, is_read=False).count()
