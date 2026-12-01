import os

from flask import Blueprint, current_app, request
from sqlalchemy import or_
from sqlalchemy.orm import selectinload

from app.models import (
    Dokumen,
    Lowongan,
    LowonganDosen,
    Pendaftaran,
    Pengumuman,
    Persyaratan,
    STATUS_AKTIF,
    STATUS_BERKAS_TIDAK_LENGKAP,
    STATUS_DITUTUP,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LULUS,
    STATUS_LABELS,
    STATUS_MENUNGGU_VERIFIKASI,
    STATUS_TIDAK_LULUS,
    status_tampil,
    utcnow,
)
from app.services.notifikasi import notifikasi_semua_admin
from app.services.pendaftaran_service import ubah_status
from app.services.statistik import mahasiswa_dashboard
from app.utils.files import FileValidationError, hapus_file, simpan_file
from app.utils.responses import created, fail, ok, paginate, paginated
from app.utils.security import current_user, mahasiswa_required
from app.utils.validators import (
    ValidationError,
    get_json,
    validasi_int,
)
from extensions import db

mahasiswa_bp = Blueprint("mahasiswa", __name__, url_prefix="/api/mahasiswa")

STATUS_EDITABLE = {STATUS_MENUNGGU_VERIFIKASI, STATUS_BERKAS_TIDAK_LENGKAP}


def _profil():
    return current_user().mahasiswa


def _published_lowongan_ids():
    rows = (
        db.session.query(Pengumuman.lowongan_id)
        .filter_by(is_published=True, is_hasil=True)
        .all()
    )
    return {row[0] for row in rows}


def _pengumuman_published(lowongan_id):
    return (
        Pengumuman.query.filter_by(
            lowongan_id=lowongan_id, is_published=True, is_hasil=True
        )
        .order_by(Pengumuman.published_at.desc())
        .first()
    )


@mahasiswa_bp.get("/dashboard")
@mahasiswa_required
def dashboard():
    profil = _profil()
    if not profil:
        return fail("Profil mahasiswa tidak ditemukan.", 404)
    data = mahasiswa_dashboard(profil)
    published = _published_lowongan_ids()
    final_status = (STATUS_LULUS, STATUS_TIDAK_LULUS)
    data["ringkasan"]["lulus"] = sum(
        1
        for p in profil.pendaftaran
        if p.status == STATUS_LULUS and p.lowongan_id in published
    )
    for item in data.get("status_distribution", []):
        if item.get("status") in final_status:
            item["jumlah"] = sum(
                1
                for p in profil.pendaftaran
                if p.status == item["status"] and p.lowongan_id in published
            )
    data["pendaftaran_terbaru"] = [
        p.to_dict(mask_final=p.lowongan_id not in published)
        for p in profil.pendaftaran[:5]
    ]
    return ok(data)


@mahasiswa_bp.get("/profil")
@mahasiswa_required
def profil():
    item = _profil()
    if not item:
        return fail("Profil tidak ditemukan.", 404)
    return ok(item.to_dict())


@mahasiswa_bp.put("/profil")
@mahasiswa_required
def update_profil():
    profil = _profil()
    data = get_json(request.get_json(silent=True))
    user = current_user()

    if "nama" in data:
        nama = (data.get("nama") or "").strip()
        if len(nama) < 3:
            raise ValidationError({"nama": "Nama minimal 3 karakter."})
        user.nama = nama
    if "nim" in data:
        from app.utils.validators import validasi_nim

        nim = validasi_nim(data["nim"])
        from app.models import Mahasiswa

        bentrok = Mahasiswa.query.filter(
            Mahasiswa.nim == nim, Mahasiswa.id != profil.id
        ).first()
        if bentrok:
            raise ValidationError({"nim": "NIM sudah digunakan mahasiswa lain."})
        profil.nim = nim
    if "program_studi" in data:
        if not (data.get("program_studi") or "").strip():
            raise ValidationError({"program_studi": "Program studi wajib diisi."})
        profil.program_studi = data["program_studi"].strip()
    if "fakultas" in data:
        profil.fakultas = (data.get("fakultas") or "").strip() or None
    if "semester" in data:
        profil.semester = validasi_int(data, "semester", "Semester", 1, 14)
    if "ipk" in data:
        from app.utils.validators import validasi_float

        profil.ipk = validasi_float(data, "ipk", "IPK", 0, 4)
    if "no_hp" in data:
        from app.utils.validators import validasi_telepon

        profil.no_hp = validasi_telepon(data.get("no_hp"))
    if "alamat" in data:
        profil.alamat = (data.get("alamat") or "").strip() or None

    db.session.commit()
    return ok(profil.to_dict(), "Profil berhasil diperbarui.")


@mahasiswa_bp.get("/lowongan")
@mahasiswa_required
def daftar_lowongan():
    profil = _profil()
    today = utcnow().date()
    search = (request.args.get("search") or "").strip()
    prodi = (request.args.get("program_studi") or "").strip()

    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 9, type=int), 50)

    query = Lowongan.query.options(selectinload(Lowongan.persyaratan)).filter(
        Lowongan.status == STATUS_AKTIF,
        Lowongan.periode_mulai <= today,
        Lowongan.periode_selesai >= today,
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
    query = query.order_by(Lowongan.periode_selesai.asc())

    pagination = paginate(query, page, per_page)
    lowongan_ids = [lowongan.id for lowongan in pagination.items]
    applied = {
        p.lowongan_id: p
        for p in Pendaftaran.query.options(selectinload(Pendaftaran.dokumen))
        .filter(
            Pendaftaran.mahasiswa_id == profil.id,
            Pendaftaran.lowongan_id.in_(lowongan_ids),
        )
        .all()
    }
    published = _published_lowongan_ids()

    def serializer(lowongan):
        item = lowongan.to_dict()
        pendaftaran = applied.get(lowongan.id)
        item["sudah_mendaftar"] = pendaftaran is not None
        item["pendaftaran_id"] = pendaftaran.id if pendaftaran else None
        if pendaftaran:
            status, label = status_tampil(
                pendaftaran.status, mask_final=lowongan.id not in published
            )
            item["status_pendaftaran"] = status
            item["status_pendaftaran_label"] = label
        else:
            item["status_pendaftaran"] = None
            item["status_pendaftaran_label"] = None
        item["jumlah_persyaratan"] = len(lowongan.persyaratan)
        return item

    return paginated(pagination, serializer)


@mahasiswa_bp.get("/lowongan/<int:lowongan_id>")
@mahasiswa_required
def detail_lowongan(lowongan_id):
    profil = _profil()
    lowongan = (
        Lowongan.query.options(
            selectinload(Lowongan.persyaratan),
            selectinload(Lowongan.penugasan).selectinload(LowonganDosen.dosen),
        )
        .filter(
            Lowongan.id == lowongan_id,
            Lowongan.status.in_([STATUS_AKTIF, STATUS_DITUTUP]),
        )
        .first()
    )
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    pendaftaran = (
        Pendaftaran.query.options(selectinload(Pendaftaran.dokumen))
        .filter_by(mahasiswa_id=profil.id, lowongan_id=lowongan.id)
        .first()
    )
    published = _published_lowongan_ids()
    data = lowongan.to_dict(detail=True)
    data["sudah_mendaftar"] = pendaftaran is not None
    data["pendaftaran_id"] = pendaftaran.id if pendaftaran else None
    if pendaftaran:
        status, label = status_tampil(
            pendaftaran.status, mask_final=lowongan.id not in published
        )
        data["status_pendaftaran"] = status
        data["status_pendaftaran_label"] = label
    else:
        data["status_pendaftaran"] = None
        data["status_pendaftaran_label"] = None
    data["bisa_mendaftar"] = (
        lowongan.berjalan and pendaftaran is None and profil is not None
    )
    return ok(data)


@mahasiswa_bp.post("/pendaftaran")
@mahasiswa_required
def daftar():
    profil = _profil()
    data = get_json(request.get_json(silent=True))
    lowongan_id = validasi_int(data, "lowongan_id", "Lowongan")
    lowongan = Lowongan.query.get(lowongan_id)
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    if lowongan.status != STATUS_AKTIF or not lowongan.berjalan:
        return fail(
            "Periode pendaftaran lowongan ini sudah ditutup atau belum dibuka.", 400
        )
    if not (profil.nim and profil.program_studi and profil.semester and profil.ipk):
        return fail(
            "Lengkapi profil dan data akademik terlebih dahulu sebelum mendaftar.", 400
        )
    existing = Pendaftaran.query.filter_by(
        mahasiswa_id=profil.id, lowongan_id=lowongan.id
    ).first()
    if existing:
        return fail(
            "Anda sudah mendaftar pada lowongan ini.", 409
        )

    pendaftaran = Pendaftaran(
        mahasiswa_id=profil.id,
        lowongan_id=lowongan.id,
        status=STATUS_MENUNGGU_VERIFIKASI,
    )
    db.session.add(pendaftaran)
    db.session.flush()
    ubah_status(
        pendaftaran,
        STATUS_MENUNGGU_VERIFIKASI,
        changed_by=current_user(),
        keterangan="Pendaftaran baru dikirim oleh mahasiswa.",
    )
    notifikasi_semua_admin(
        "Pendaftaran baru",
        f"{current_user().nama} mendaftar pada lowongan {lowongan.judul}.",
        "info",
        link=f"/admin/pendaftaran/{pendaftaran.id}",
    )
    db.session.commit()
    return created(
        pendaftaran.to_dict(detail=True),
        "Pendaftaran berhasil. Silakan unggah dokumen persyaratan.",
    )


@mahasiswa_bp.get("/pendaftaran")
@mahasiswa_required
def daftar_pendaftaran():
    profil = _profil()
    status = (request.args.get("status") or "").strip()
    query = Pendaftaran.query.filter_by(mahasiswa_id=profil.id)
    if status in STATUS_LABELS:
        query = query.filter(Pendaftaran.status == status)
    query = query.order_by(Pendaftaran.tanggal_daftar.desc())
    published = _published_lowongan_ids()
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 50)
    return paginated(
        paginate(query, page, per_page),
        lambda p: p.to_dict(mask_final=p.lowongan_id not in published),
    )


@mahasiswa_bp.get("/pendaftaran/<int:pendaftaran_id>")
@mahasiswa_required
def detail_pendaftaran(pendaftaran_id):
    profil = _profil()
    pendaftaran = Pendaftaran.query.filter_by(
        id=pendaftaran_id, mahasiswa_id=profil.id
    ).first()
    if not pendaftaran:
        return fail("Pendaftaran tidak ditemukan.", 404)
    pengumuman = _pengumuman_published(pendaftaran.lowongan_id)
    data = pendaftaran.to_dict(detail=True, mask_final=pengumuman is None)
    data["hasil_dipublikasikan"] = pengumuman is not None
    data["pengumuman"] = pengumuman.to_dict() if pengumuman else None
    data["bisa_unggah"] = pendaftaran.status in STATUS_EDITABLE
    data["persyaratan"] = [
        {
            **s.to_dict(),
            "dokumen": next(
                (
                    d.to_dict()
                    for d in pendaftaran.dokumen
                    if d.persyaratan_id == s.id
                ),
                None,
            ),
        }
        for s in pendaftaran.lowongan.persyaratan
    ]
    return ok(data)


@mahasiswa_bp.post("/pendaftaran/<int:pendaftaran_id>/dokumen")
@mahasiswa_required
def unggah_dokumen(pendaftaran_id):
    profil = _profil()
    pendaftaran = Pendaftaran.query.filter_by(
        id=pendaftaran_id, mahasiswa_id=profil.id
    ).first()
    if not pendaftaran:
        return fail("Pendaftaran tidak ditemukan.", 404)
    if pendaftaran.status not in STATUS_EDITABLE:
        return fail(
            "Dokumen tidak dapat diubah karena pendaftaran sudah diverifikasi. Hubungi admin.",
            409,
        )
    persyaratan_id = request.form.get("persyaratan_id", type=int)
    if not persyaratan_id:
        raise ValidationError({"persyaratan_id": "Persyaratan wajib dipilih."})
    persyaratan = Persyaratan.query.filter_by(
        id=persyaratan_id, lowongan_id=pendaftaran.lowongan_id
    ).first()
    if not persyaratan:
        return fail("Persyaratan tidak sesuai dengan lowongan.", 400)

    file_storage = request.files.get("file")
    if not file_storage or not file_storage.filename:
        raise ValidationError({"file": "File wajib dipilih."})

    try:
        info = simpan_file(
            file_storage,
            current_app.config["UPLOAD_FOLDER"],
            f"dokumen/{pendaftaran.id}",
            max_bytes=current_app.config["MAX_CONTENT_LENGTH"],
        )
    except FileValidationError as exc:
        return fail(exc.message, 400, {"file": exc.message})

    dokumen = Dokumen.query.filter_by(
        pendaftaran_id=pendaftaran.id, persyaratan_id=persyaratan.id
    ).first()
    if dokumen:
        old_path = dokumen.file_path
        dokumen.nama_asli = info["nama_asli"]
        dokumen.file_path = info["relative_path"]
        dokumen.file_type = info["file_type"]
        dokumen.file_size = info["file_size"]
        hapus_file(current_app.config["UPLOAD_FOLDER"], old_path)
    else:
        dokumen = Dokumen(
            pendaftaran_id=pendaftaran.id,
            persyaratan_id=persyaratan.id,
            nama_asli=info["nama_asli"],
            file_path=info["relative_path"],
            file_type=info["file_type"],
            file_size=info["file_size"],
        )
        db.session.add(dokumen)

    db.session.flush()
    if pendaftaran.status == STATUS_BERKAS_TIDAK_LENGKAP and pendaftaran.dokumen_lengkap:
        ubah_status(
            pendaftaran,
            STATUS_MENUNGGU_VERIFIKASI,
            changed_by=current_user(),
            keterangan="Seluruh dokumen wajib telah dilengkapi.",
        )
    db.session.commit()
    return ok(
        {
            "dokumen": dokumen.to_dict(),
            "status": pendaftaran.status,
            "status_label": STATUS_LABELS.get(pendaftaran.status),
            "dokumen_lengkap": pendaftaran.dokumen_lengkap,
        },
        "Dokumen berhasil diunggah.",
    )


@mahasiswa_bp.delete("/dokumen/<int:dokumen_id>")
@mahasiswa_required
def hapus_dokumen(dokumen_id):
    profil = _profil()
    dokumen = (
        Dokumen.query.join(Pendaftaran)
        .filter(Dokumen.id == dokumen_id, Pendaftaran.mahasiswa_id == profil.id)
        .first()
    )
    if not dokumen:
        return fail("Dokumen tidak ditemukan.", 404)
    if dokumen.pendaftaran.status not in STATUS_EDITABLE:
        return fail("Dokumen tidak dapat dihapus karena sudah diverifikasi.", 409)
    path = dokumen.file_path
    db.session.delete(dokumen)
    db.session.commit()
    hapus_file(current_app.config["UPLOAD_FOLDER"], path)
    return ok(None, "Dokumen berhasil dihapus.")


@mahasiswa_bp.get("/hasil")
@mahasiswa_required
def hasil_seleksi():
    profil = _profil()
    rows = (
        Pendaftaran.query.join(Pengumuman, Pengumuman.lowongan_id == Pendaftaran.lowongan_id)
        .filter(
            Pendaftaran.mahasiswa_id == profil.id,
            Pengumuman.is_published.is_(True),
            Pengumuman.is_hasil.is_(True),
        )
        .order_by(Pendaftaran.tanggal_daftar.desc())
        .all()
    )
    seen = set()
    lowongan_ids = []
    for pendaftaran in rows:
        if pendaftaran.id in seen:
            continue
        seen.add(pendaftaran.id)
        lowongan_ids.append(pendaftaran.lowongan_id)
    pengumuman_map = {}
    if lowongan_ids:
        for item in (
            Pengumuman.query.filter(
                Pengumuman.lowongan_id.in_(lowongan_ids),
                Pengumuman.is_published.is_(True),
                Pengumuman.is_hasil.is_(True),
            )
            .order_by(Pengumuman.published_at.desc(), Pengumuman.id.desc())
            .all()
        ):
            pengumuman_map.setdefault(item.lowongan_id, item)
    seen.clear()
    data = []
    for pendaftaran in rows:
        if pendaftaran.id in seen:
            continue
        seen.add(pendaftaran.id)
        pengumuman = pengumuman_map.get(pendaftaran.lowongan_id)
        data.append(
            {
                "pendaftaran": pendaftaran.to_dict(),
                "pengumuman": pengumuman.to_dict() if pengumuman else None,
            }
        )
    return ok(data)
