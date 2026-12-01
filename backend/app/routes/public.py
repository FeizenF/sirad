from datetime import date

from flask import Blueprint, request
from sqlalchemy import or_

from app.models import (
    Lowongan,
    Pengumuman,
    STATUS_AKTIF,
    STATUS_DITUTUP,
    utcnow,
)
from app.services.lowongan_service import tutup_lowongan_kadaluarsa
from app.utils.responses import fail, ok, paginate, paginated
from extensions import db

public_bp = Blueprint("public", __name__, url_prefix="/api/public")


@public_bp.get("/lowongan")
def daftar_lowongan():
    tutup_lowongan_kadaluarsa()
    search = (request.args.get("search") or "").strip()
    prodi = (request.args.get("program_studi") or "").strip()
    status = (request.args.get("status") or "").strip()

    query = Lowongan.query.filter(
        Lowongan.status.in_([STATUS_AKTIF, STATUS_DITUTUP])
    )
    if search:
        pola = f"%{search}%"
        query = query.filter(
            or_(
                Lowongan.judul.ilike(pola),
                Lowongan.kode_lowongan.ilike(pola),
                Lowongan.deskripsi.ilike(pola),
            )
        )
    if prodi:
        query = query.filter(Lowongan.program_studi == prodi)
    if status in {STATUS_AKTIF, STATUS_DITUTUP}:
        query = query.filter(Lowongan.status == status)

    query = query.order_by(
        (Lowongan.status == STATUS_AKTIF).desc(),
        Lowongan.periode_mulai.desc(),
    )
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 9, type=int), 50)
    return paginated(paginate(query, page, per_page), lambda l: l.to_dict())


@public_bp.get("/lowongan/<int:lowongan_id>")
def detail_lowongan(lowongan_id):
    tutup_lowongan_kadaluarsa()
    lowongan = Lowongan.query.filter(
        Lowongan.id == lowongan_id,
        Lowongan.status.in_([STATUS_AKTIF, STATUS_DITUTUP]),
    ).first()
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    data = lowongan.to_dict(detail=True)
    data["dosen"] = [
        {
            "id": d.get("id"),
            "nama": d.get("nama"),
            "program_studi": d.get("program_studi"),
            "jabatan_fungsional": d.get("jabatan_fungsional"),
        }
        for d in data.get("dosen", [])
    ]
    return ok(data)


@public_bp.get("/pengumuman")
def pengumuman_publik():
    query = (
        Pengumuman.query.filter_by(is_published=True)
        .order_by(Pengumuman.published_at.desc())
    )
    limit = min(request.args.get("limit", 6, type=int), 50)
    return ok([p.to_dict() for p in query.limit(limit).all()])


@public_bp.get("/statistik")
def statistik_publik():
    today = utcnow().date()
    lowongan_aktif = Lowongan.query.filter(
        Lowongan.status == STATUS_AKTIF,
        Lowongan.periode_mulai <= today,
        Lowongan.periode_selesai >= today,
    ).count()
    return ok(
        {
            "lowongan_aktif": lowongan_aktif,
            "total_program_studi": db.session.query(Lowongan.program_studi)
            .distinct()
            .count(),
        }
    )


@public_bp.get("/program-studi")
def program_studi():
    rows = (
        db.session.query(Lowongan.program_studi)
        .distinct()
        .order_by(Lowongan.program_studi)
        .all()
    )
    return ok([row[0] for row in rows if row[0]])
