"""Vacancy lifecycle helpers."""

from app.models import Lowongan, STATUS_AKTIF, STATUS_DITUTUP, utcnow
from extensions import db


def tutup_lowongan_kadaluarsa(commit=True):
    today = utcnow().date()
    jumlah = Lowongan.query.filter(
        Lowongan.status == STATUS_AKTIF,
        Lowongan.periode_selesai < today,
    ).update({Lowongan.status: STATUS_DITUTUP}, synchronize_session=False)
    if commit and jumlah:
        db.session.commit()
    return jumlah
