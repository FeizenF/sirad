from flask import Blueprint, request
from sqlalchemy import or_
from sqlalchemy.orm import selectinload

from app.models import (
    Dosen,
    Lowongan,
    LowonganDosen,
    Mahasiswa,
    Pendaftaran,
    PengajuanLowongan,
    Pengumuman,
    Penilaian,
    PENGAJUAN_STATUS,
    STATUS_DIAJUKAN,
    STATUS_LABELS,
    STATUS_LOLOS_ADMINISTRASI,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LULUS,
    STATUS_TIDAK_LULUS,
    User,
)
from app.services.notifikasi import buat_notifikasi, notifikasi_semua_admin
from app.services.pendaftaran_service import status_boleh_dinilai
from app.services.statistik import dosen_dashboard
from app.utils.responses import created, fail, ok, paginate, paginated
from app.utils.security import current_user, dosen_required
from app.utils.validators import (
    ValidationError,
    get_json,
    validasi_float,
    validasi_int,
    validasi_pilihan,
    validasi_tanggal,
    wajib_isi,
)
from extensions import db

dosen_bp = Blueprint("dosen", __name__, url_prefix="/api/dosen")

REKOMENDASI = {
    "direkomendasikan",
    "dipertimbangkan",
    "tidak_direkomendasikan",
}

STATUS_DINILAI = {
    STATUS_LOLOS_ADMINISTRASI,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LULUS,
    STATUS_TIDAK_LULUS,
}


def _dosen():
    return current_user().dosen


def _sedang_ditugaskan(dosen_id, lowongan_id):
    return LowonganDosen.query.filter_by(
        dosen_id=dosen_id, lowongan_id=lowongan_id
    ).first() is not None


@dosen_bp.get("/dashboard")
@dosen_required
def dashboard():
    dosen = _dosen()
    if not dosen:
        return fail("Profil dosen tidak ditemukan.", 404)
    return ok(dosen_dashboard(dosen))


@dosen_bp.get("/pengajuan")
@dosen_required
def daftar_pengajuan():
    dosen = _dosen()
    if not dosen:
        return fail("Profil dosen tidak ditemukan.", 404)
    status = (request.args.get("status") or "").strip()
    query = (
        PengajuanLowongan.query.options(
            selectinload(PengajuanLowongan.dosen).selectinload(Dosen.user),
            selectinload(PengajuanLowongan.lowongan),
        )
        .filter_by(dosen_id=dosen.id)
    )
    if status in PENGAJUAN_STATUS:
        query = query.filter(PengajuanLowongan.status == status)
    query = query.order_by(PengajuanLowongan.created_at.desc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 50)
    return paginated(paginate(query, page, per_page), lambda p: p.to_dict())


@dosen_bp.post("/pengajuan")
@dosen_required
def create_pengajuan():
    dosen = _dosen()
    if not dosen:
        return fail("Profil dosen tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    wajib_isi(
        data,
        {
            "judul": "Judul",
            "deskripsi": "Deskripsi",
            "program_studi": "Program studi",
            "kuota": "Kuota",
            "periode_mulai": "Periode mulai",
            "periode_selesai": "Periode selesai",
        },
    )
    judul = (data.get("judul") or "").strip()
    if len(judul) < 5:
        raise ValidationError({"judul": "Judul minimal 5 karakter."})
    if len(judul) > 180:
        raise ValidationError({"judul": "Judul maksimal 180 karakter."})
    deskripsi = (data.get("deskripsi") or "").strip()
    if len(deskripsi) < 20:
        raise ValidationError({"deskripsi": "Deskripsi minimal 20 karakter."})
    program_studi = (data.get("program_studi") or "").strip()
    if len(program_studi) > 100:
        raise ValidationError(
            {"program_studi": "Program studi maksimal 100 karakter."}
        )
    periode_mulai = validasi_tanggal(
        data["periode_mulai"], "periode_mulai", "Periode mulai"
    )
    periode_selesai = validasi_tanggal(
        data["periode_selesai"], "periode_selesai", "Periode selesai"
    )
    if periode_mulai > periode_selesai:
        raise ValidationError(
            {"periode_selesai": "Periode selesai tidak boleh sebelum periode mulai."}
        )
    pengajuan = PengajuanLowongan(
        dosen_id=dosen.id,
        judul=judul,
        deskripsi=deskripsi,
        program_studi=program_studi,
        kuota=validasi_int(data, "kuota", "Kuota", 1, 100),
        periode_mulai=periode_mulai,
        periode_selesai=periode_selesai,
        status=STATUS_DIAJUKAN,
    )
    db.session.add(pengajuan)
    notifikasi_semua_admin(
        "Pengajuan lowongan baru",
        f"{dosen.user.nama} mengajukan lowongan \"{judul}\". Tinjau pengajuan untuk menyetujui atau menolak.",
        "info",
        link="/admin/pengajuan",
    )
    db.session.commit()
    return created(pengajuan.to_dict(), "Pengajuan lowongan berhasil dikirim.")


@dosen_bp.get("/pengajuan/<int:pengajuan_id>")
@dosen_required
def detail_pengajuan(pengajuan_id):
    dosen = _dosen()
    if not dosen:
        return fail("Profil dosen tidak ditemukan.", 404)
    pengajuan = db.session.get(PengajuanLowongan, pengajuan_id)
    if not pengajuan:
        return fail("Pengajuan tidak ditemukan.", 404)
    if pengajuan.dosen_id != dosen.id:
        return fail("Anda tidak berhak mengakses pengajuan ini.", 403)
    return ok(pengajuan.to_dict(detail=True))


@dosen_bp.get("/lowongan")
@dosen_required
def daftar_lowongan():
    dosen = _dosen()
    search = (request.args.get("search") or "").strip()
    query = (
        Lowongan.query.join(LowonganDosen)
        .filter(LowonganDosen.dosen_id == dosen.id)
    )
    if search:
        pola = f"%{search}%"
        query = query.filter(
            or_(Lowongan.judul.ilike(pola), Lowongan.kode_lowongan.ilike(pola))
        )
    query = query.order_by(Lowongan.created_at.desc())

    def serializer(lowongan):
        pendaftar = lowongan.pendaftaran
        sudah = {
            p.pendaftaran_id
            for p in Penilaian.query.filter_by(dosen_id=dosen.id)
            .join(Pendaftaran)
            .filter(Pendaftaran.lowongan_id == lowongan.id)
            .all()
        }
        layak = [p for p in pendaftar if p.status in STATUS_DINILAI]
        return {
            **lowongan.to_dict(detail=False),
            "jumlah_pendaftar": len(pendaftar),
            "jumlah_calon": len(layak),
            "sudah_dinilai": len([p for p in layak if p.id in sudah]),
            "belum_dinilai": len([p for p in layak if p.id not in sudah]),
        }

    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 50)
    return paginated(
        paginate(query, page, per_page), serializer
    )


@dosen_bp.get("/lowongan/<int:lowongan_id>")
@dosen_required
def detail_lowongan(lowongan_id):
    dosen = _dosen()
    if not _sedang_ditugaskan(dosen.id, lowongan_id):
        return fail("Anda tidak ditugaskan pada lowongan ini.", 403)
    lowongan = db.session.get(Lowongan, lowongan_id)
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)

    penilaian_map = {
        p.pendaftaran_id: p
        for p in Penilaian.query.filter_by(dosen_id=dosen.id).all()
    }
    calon = []
    for pendaftaran in lowongan.pendaftaran:
        if pendaftaran.status not in STATUS_DINILAI:
            continue
        item = pendaftaran.to_dict()
        penilaian = penilaian_map.get(pendaftaran.id)
        item["sudah_dinilai"] = penilaian is not None
        item["nilai_saya"] = penilaian.to_dict() if penilaian else None
        calon.append(item)

    data = lowongan.to_dict(detail=True)
    data["calon"] = sorted(
        calon, key=lambda x: (not x["sudah_dinilai"], x["mahasiswa"]["nama"])
    )
    data["sudah_dinilai"] = sum(1 for c in calon if c["sudah_dinilai"])
    data["belum_dinilai"] = sum(1 for c in calon if not c["sudah_dinilai"])
    return ok(data)


@dosen_bp.get("/pendaftaran/<int:pendaftaran_id>")
@dosen_required
def detail_pendaftaran(pendaftaran_id):
    dosen = _dosen()
    pendaftaran = db.session.get(Pendaftaran, pendaftaran_id)
    if not pendaftaran:
        return fail("Pendaftaran tidak ditemukan.", 404)
    if not _sedang_ditugaskan(dosen.id, pendaftaran.lowongan_id):
        return fail("Anda tidak berhak mengakses data pendaftar ini.", 403)

    data = pendaftaran.to_dict(detail=True)
    data["penilaian_saya"] = next(
        (
            p.to_dict()
            for p in pendaftaran.penilaian
            if p.dosen_id == dosen.id
        ),
        None,
    )
    data["boleh_menilai"] = status_boleh_dinilai(pendaftaran.status)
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


def _validasi_nilai(data):
    nilai = {}
    for field, label in (
        ("nilai_akademik", "Nilai akademik"),
        ("nilai_komunikasi", "Nilai komunikasi"),
        ("nilai_teknis", "Nilai teknis"),
        ("nilai_sikap", "Nilai sikap"),
    ):
        nilai[field] = validasi_float(data, field, label, 0, 100)
    rekomendasi = validasi_pilihan(
        data.get("rekomendasi"),
        "rekomendasi",
        "Rekomendasi",
        REKOMENDASI,
    )
    return nilai, rekomendasi


@dosen_bp.post("/penilaian")
@dosen_required
def create_penilaian():
    dosen = _dosen()
    data = get_json(request.get_json(silent=True))
    wajib_isi(
        data,
        {
            "pendaftaran_id": "Pendaftaran",
            "nilai_akademik": "Nilai akademik",
            "nilai_komunikasi": "Nilai komunikasi",
            "nilai_teknis": "Nilai teknis",
            "nilai_sikap": "Nilai sikap",
            "rekomendasi": "Rekomendasi",
        },
    )
    pendaftaran = db.session.get(
        Pendaftaran, validasi_int(data, "pendaftaran_id", "Pendaftaran")
    )
    if not pendaftaran:
        return fail("Pendaftaran tidak ditemukan.", 404)
    if not _sedang_ditugaskan(dosen.id, pendaftaran.lowongan_id):
        return fail("Anda tidak ditugaskan pada lowongan pendaftar ini.", 403)
    if not status_boleh_dinilai(pendaftaran.status):
        return fail(
            "Pendaftar belum lolos verifikasi administrasi sehingga belum dapat dinilai.",
            400,
        )
    existing = Penilaian.query.filter_by(
        pendaftaran_id=pendaftaran.id, dosen_id=dosen.id
    ).first()
    if existing:
        return fail(
            "Anda sudah menilai pendaftar ini. Gunakan fitur ubah penilaian.", 409
        )
    nilai, rekomendasi = _validasi_nilai(data)
    penilaian = Penilaian(
        pendaftaran_id=pendaftaran.id,
        dosen_id=dosen.id,
        catatan=(data.get("catatan") or "").strip() or None,
        rekomendasi=rekomendasi,
        **nilai,
    )
    penilaian.hitung_rata_rata()
    db.session.add(penilaian)
    buat_notifikasi(
        pendaftaran.mahasiswa.user_id,
        "Penilaian seleksi diterima",
        f"Anda telah dinilai oleh {dosen.user.nama} pada lowongan {pendaftaran.lowongan.judul}.",
        "info",
        link=f"/mahasiswa/pendaftaran/{pendaftaran.id}",
    )
    db.session.commit()
    return created(penilaian.to_dict(), "Penilaian berhasil disimpan.")


@dosen_bp.put("/penilaian/<int:penilaian_id>")
@dosen_required
def update_penilaian(penilaian_id):
    dosen = _dosen()
    penilaian = db.session.get(Penilaian, penilaian_id)
    if not penilaian:
        return fail("Penilaian tidak ditemukan.", 404)
    if penilaian.dosen_id != dosen.id:
        return fail("Anda tidak berhak mengubah penilaian ini.", 403)
    data = get_json(request.get_json(silent=True))
    nilai, rekomendasi = _validasi_nilai(data)
    for field, value in nilai.items():
        setattr(penilaian, field, value)
    penilaian.rekomendasi = rekomendasi
    if "catatan" in data:
        penilaian.catatan = (data.get("catatan") or "").strip() or None
    penilaian.hitung_rata_rata()
    db.session.commit()
    return ok(penilaian.to_dict(), "Penilaian berhasil diperbarui.")


@dosen_bp.get("/penilaian")
@dosen_required
def riwayat_penilaian():
    dosen = _dosen()
    lowongan_id = request.args.get("lowongan_id", type=int)
    query = Penilaian.query.filter_by(dosen_id=dosen.id)
    if lowongan_id:
        query = query.join(Pendaftaran).filter(Pendaftaran.lowongan_id == lowongan_id)
    query = query.order_by(Penilaian.updated_at.desc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 50)

    def serializer(penilaian):
        return {
            **penilaian.to_dict(),
            "mahasiswa": penilaian.pendaftaran.mahasiswa.to_dict()
            if penilaian.pendaftaran and penilaian.pendaftaran.mahasiswa
            else None,
            "lowongan": {
                "id": penilaian.pendaftaran.lowongan.id,
                "judul": penilaian.pendaftaran.lowongan.judul,
                "kode_lowongan": penilaian.pendaftaran.lowongan.kode_lowongan,
            }
            if penilaian.pendaftaran and penilaian.pendaftaran.lowongan
            else None,
        }

    return paginated(
        paginate(query, page, per_page), serializer
    )


@dosen_bp.get("/hasil")
@dosen_required
def hasil_seleksi():
    dosen = _dosen()
    lowongan_ids = [
        row[0]
        for row in db.session.query(LowonganDosen.lowongan_id)
        .filter(LowonganDosen.dosen_id == dosen.id)
        .all()
    ]
    pengumuman = (
        Pengumuman.query.options(
            selectinload(Pengumuman.lowongan)
            .selectinload(Lowongan.pendaftaran)
            .selectinload(Pendaftaran.mahasiswa)
            .selectinload(Mahasiswa.user)
        )
        .filter(
            Pengumuman.is_published.is_(True),
            Pengumuman.is_hasil.is_(True),
            Pengumuman.lowongan_id.in_(lowongan_ids or [0]),
        )
        .order_by(Pengumuman.published_at.desc())
        .all()
    )
    data = []
    for item in pengumuman:
        pendaftar = [
            p.to_dict()
            for p in item.lowongan.pendaftaran
            if p.status in {STATUS_LULUS, STATUS_TIDAK_LULUS}
        ]
        data.append(
            {
                "pengumuman": item.to_dict(),
                "hasil": pendaftar,
                "jumlah_lulus": sum(1 for p in pendaftar if p["status"] == STATUS_LULUS),
                "jumlah_tidak_lulus": sum(
                    1 for p in pendaftar if p["status"] == STATUS_TIDAK_LULUS
                ),
            }
        )
    return ok(data)
