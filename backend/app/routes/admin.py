from flask import Blueprint, request
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import selectinload

from app.models import (
    Dosen,
    Dokumen,
    Lowongan,
    LowonganDosen,
    Mahasiswa,
    Pendaftaran,
    PengajuanLowongan,
    Pengumuman,
    Penilaian,
    Persyaratan,
    Seleksi,
    PENGAJUAN_STATUS,
    STATUS_AKTIF,
    STATUS_BERKAS_TIDAK_LENGKAP,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_DIAJUKAN,
    STATUS_DISETUJUI,
    STATUS_DITOLAK,
    STATUS_DITUTUP,
    STATUS_DRAFT,
    STATUS_LABELS,
    STATUS_LOLOS_ADMINISTRASI,
    STATUS_LULUS,
    STATUS_MENUNGGU_VERIFIKASI,
    STATUS_TIDAK_LULUS,
    User,
    utcnow,
)
from app.services.lowongan_service import tutup_lowongan_kadaluarsa
from app.services.notifikasi import buat_notifikasi
from app.services.pendaftaran_service import ubah_status
from app.services.statistik import admin_dashboard, laporan_rekrutmen
from app.utils.responses import created, fail, ok, paginate, paginated
from app.utils.security import admin_required, current_user
from app.utils.validators import (
    ValidationError,
    get_json,
    validasi_datetime,
    validasi_email,
    validasi_float,
    validasi_int,
    validasi_password,
    validasi_pilihan,
    validasi_tanggal,
    validasi_telepon,
    validasi_nim,
    wajib_isi,
)
from extensions import db

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")

LOWONGAN_STATUS = {STATUS_DRAFT, STATUS_AKTIF, STATUS_DITUTUP}


def _get_user(user_id):
    return db.session.get(User, user_id)


def _get_mahasiswa(mahasiswa_id):
    return db.session.get(Mahasiswa, mahasiswa_id)


def _get_dosen(dosen_id):
    return db.session.get(Dosen, dosen_id)


def _get_lowongan(lowongan_id):
    return db.session.get(Lowongan, lowongan_id)


def _get_pendaftaran(pendaftaran_id):
    return db.session.get(Pendaftaran, pendaftaran_id)


def _pengumuman_published(lowongan_id):
    return (
        Pengumuman.query.filter_by(
            lowongan_id=lowongan_id, is_published=True, is_hasil=True
        )
        .order_by(Pengumuman.published_at.desc())
        .first()
    )


def _generate_kode(current_read=False):
    year = utcnow().year
    prefix = f"AD-{year}-"
    query = Lowongan.query.filter(Lowongan.kode_lowongan.like(f"{prefix}%"))
    if current_read:
        # MySQL REPEATABLE READ keeps the old snapshot after a duplicate-key
        # rollback, so a retry must use a locking (current) read.
        query = query.with_for_update()
    terakhir = query.order_by(Lowongan.kode_lowongan.desc()).first()
    nomor = 1
    if terakhir:
        try:
            nomor = int(terakhir.kode_lowongan.split("-")[-1]) + 1
        except ValueError:
            nomor = Lowongan.query.filter(
                Lowongan.kode_lowongan.like(f"{prefix}%")
            ).count() + 1
    kode = f"{prefix}{nomor:03d}"
    while Lowongan.query.filter_by(kode_lowongan=kode).first():
        nomor += 1
        kode = f"{prefix}{nomor:03d}"
    return kode


def _tambahkan_lowongan_kode_unik(lowongan):
    """Add a lowongan, retrying with a new code if a concurrent request took it."""
    for attempt in range(5):
        lowongan.kode_lowongan = _generate_kode(current_read=attempt > 0)
        lowongan.id = None
        try:
            with db.session.begin_nested():
                db.session.add(lowongan)
                db.session.flush()
            return lowongan
        except IntegrityError:
            if attempt == 4:
                raise


@admin_bp.get("/dashboard")
@admin_required
def dashboard():
    tutup_lowongan_kadaluarsa()
    return ok(admin_dashboard())


# ---------------------------------------------------------------------------
# Mahasiswa
# ---------------------------------------------------------------------------


@admin_bp.get("/mahasiswa")
@admin_required
def list_mahasiswa():
    search = (request.args.get("search") or "").strip()
    prodi = (request.args.get("program_studi") or "").strip()
    query = Mahasiswa.query.join(User).filter(User.role == "mahasiswa")
    if search:
        pola = f"%{search}%"
        query = query.filter(
            or_(
                User.nama.ilike(pola),
                User.email.ilike(pola),
                Mahasiswa.nim.ilike(pola),
            )
        )
    if prodi:
        query = query.filter(Mahasiswa.program_studi == prodi)
    query = query.order_by(User.nama.asc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 100)

    def serializer(item):
        data = item.to_dict()
        data["jumlah_pendaftaran"] = len(item.pendaftaran)
        return data

    return paginated(paginate(query, page, per_page), serializer)


@admin_bp.post("/mahasiswa")
@admin_required
def create_mahasiswa():
    data = get_json(request.get_json(silent=True))
    wajib_isi(
        data,
        {
            "nama": "Nama",
            "email": "Email",
            "password": "Password",
            "nim": "NIM",
            "program_studi": "Program studi",
            "semester": "Semester",
            "ipk": "IPK",
        },
    )
    email = validasi_email(data["email"])
    nim = validasi_nim(data["nim"])
    password = validasi_password(data["password"])
    if User.query.filter_by(email=email).first():
        raise ValidationError({"email": "Email sudah digunakan."})
    if Mahasiswa.query.filter_by(nim=nim).first():
        raise ValidationError({"nim": "NIM sudah terdaftar."})

    user = User(
        nama=data["nama"].strip(),
        email=email,
        role="mahasiswa",
        is_active=True,
    )
    user.set_password(password)
    db.session.add(user)
    db.session.flush()
    mahasiswa = Mahasiswa(
        user_id=user.id,
        nim=nim,
        program_studi=data["program_studi"].strip(),
        fakultas=(data.get("fakultas") or "").strip() or None,
        semester=validasi_int(data, "semester", "Semester", 1, 14),
        ipk=validasi_float(data, "ipk", "IPK", 0, 4),
        no_hp=validasi_telepon(data.get("no_hp")),
        alamat=(data.get("alamat") or "").strip() or None,
    )
    db.session.add(mahasiswa)
    buat_notifikasi(
        user.id,
        "Akun mahasiswa dibuat",
        "Akun Anda telah dibuat oleh admin. Silakan lengkapi profil dan mulai mendaftar lowongan.",
        "success",
        link="/mahasiswa/lowongan",
    )
    db.session.commit()
    return created(mahasiswa.to_dict(), "Akun mahasiswa berhasil dibuat.")


@admin_bp.put("/mahasiswa/<int:mahasiswa_id>")
@admin_required
def update_mahasiswa(mahasiswa_id):
    mahasiswa = _get_mahasiswa(mahasiswa_id)
    if not mahasiswa:
        return fail("Mahasiswa tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    user = mahasiswa.user
    if "nama" in data:
        nama = (data.get("nama") or "").strip()
        if len(nama) < 3:
            raise ValidationError({"nama": "Nama minimal 3 karakter."})
        user.nama = nama
    if "email" in data:
        email = validasi_email(data["email"])
        bentrok = User.query.filter(User.email == email, User.id != user.id).first()
        if bentrok:
            raise ValidationError({"email": "Email sudah digunakan."})
        user.email = email
    if "is_active" in data:
        user.is_active = bool(data["is_active"])
    if "nim" in data:
        nim = validasi_nim(data["nim"])
        bentrok = Mahasiswa.query.filter(
            Mahasiswa.nim == nim, Mahasiswa.id != mahasiswa.id
        ).first()
        if bentrok:
            raise ValidationError({"nim": "NIM sudah digunakan."})
        mahasiswa.nim = nim
    if "program_studi" in data:
        if not (data.get("program_studi") or "").strip():
            raise ValidationError({"program_studi": "Program studi wajib diisi."})
        mahasiswa.program_studi = data["program_studi"].strip()
    if "fakultas" in data:
        mahasiswa.fakultas = (data.get("fakultas") or "").strip() or None
    if "semester" in data:
        mahasiswa.semester = validasi_int(data, "semester", "Semester", 1, 14)
    if "ipk" in data:
        mahasiswa.ipk = validasi_float(data, "ipk", "IPK", 0, 4)
    if "no_hp" in data:
        mahasiswa.no_hp = validasi_telepon(data.get("no_hp"))
    if "alamat" in data:
        mahasiswa.alamat = (data.get("alamat") or "").strip() or None
    db.session.commit()
    return ok(mahasiswa.to_dict(), "Data mahasiswa berhasil diperbarui.")


@admin_bp.delete("/mahasiswa/<int:mahasiswa_id>")
@admin_required
def delete_mahasiswa(mahasiswa_id):
    mahasiswa = _get_mahasiswa(mahasiswa_id)
    if not mahasiswa:
        return fail("Mahasiswa tidak ditemukan.", 404)
    if mahasiswa.pendaftaran:
        return fail(
            "Mahasiswa tidak dapat dihapus karena memiliki riwayat pendaftaran. Nonaktifkan akun sebagai gantinya.",
            409,
        )
    user = mahasiswa.user
    db.session.delete(user)
    db.session.commit()
    return ok(None, "Akun mahasiswa berhasil dihapus.")


# ---------------------------------------------------------------------------
# Dosen
# ---------------------------------------------------------------------------


@admin_bp.get("/dosen")
@admin_required
def list_dosen():
    search = (request.args.get("search") or "").strip()
    prodi = (request.args.get("program_studi") or "").strip()
    query = Dosen.query.join(User)
    if search:
        pola = f"%{search}%"
        query = query.filter(
            or_(
                User.nama.ilike(pola),
                User.email.ilike(pola),
                Dosen.nidn.ilike(pola),
            )
        )
    if prodi:
        query = query.filter(Dosen.program_studi == prodi)
    query = query.order_by(User.nama.asc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 100)

    def serializer(item):
        data = item.to_dict()
        data["jumlah_penugasan"] = len(item.penugasan)
        data["jumlah_penilaian"] = len(item.penilaian)
        return data

    return paginated(paginate(query, page, per_page), serializer)


@admin_bp.post("/dosen")
@admin_required
def create_dosen():
    data = get_json(request.get_json(silent=True))
    wajib_isi(
        data,
        {
            "nama": "Nama",
            "email": "Email",
            "password": "Password",
            "nidn": "NIDN",
            "program_studi": "Program studi",
        },
    )
    email = validasi_email(data["email"])
    nidn = (data.get("nidn") or "").strip()
    if len(nidn) < 4:
        raise ValidationError({"nidn": "NIDN minimal 4 karakter."})
    password = validasi_password(data["password"])
    if User.query.filter_by(email=email).first():
        raise ValidationError({"email": "Email sudah digunakan."})
    if Dosen.query.filter_by(nidn=nidn).first():
        raise ValidationError({"nidn": "NIDN sudah terdaftar."})

    user = User(
        nama=data["nama"].strip(), email=email, role="dosen", is_active=True
    )
    user.set_password(password)
    db.session.add(user)
    db.session.flush()
    dosen = Dosen(
        user_id=user.id,
        nidn=nidn,
        program_studi=data["program_studi"].strip(),
        jabatan_fungsional=(data.get("jabatan_fungsional") or "").strip() or None,
        no_hp=validasi_telepon(data.get("no_hp")),
    )
    db.session.add(dosen)
    buat_notifikasi(
        user.id,
        "Akun dosen dibuat",
        "Akun Anda telah dibuat oleh admin. Anda dapat mulai menilai calon asisten dosen yang ditugaskan.",
        "success",
        link="/dosen/tugas",
    )
    db.session.commit()
    return created(dosen.to_dict(), "Akun dosen berhasil dibuat.")


@admin_bp.put("/dosen/<int:dosen_id>")
@admin_required
def update_dosen(dosen_id):
    dosen = _get_dosen(dosen_id)
    if not dosen:
        return fail("Dosen tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    user = dosen.user
    if "nama" in data:
        nama = (data.get("nama") or "").strip()
        if len(nama) < 3:
            raise ValidationError({"nama": "Nama minimal 3 karakter."})
        user.nama = nama
    if "email" in data:
        email = validasi_email(data["email"])
        bentrok = User.query.filter(User.email == email, User.id != user.id).first()
        if bentrok:
            raise ValidationError({"email": "Email sudah digunakan."})
        user.email = email
    if "is_active" in data:
        user.is_active = bool(data["is_active"])
    if "nidn" in data:
        nidn = (data.get("nidn") or "").strip()
        if len(nidn) < 4:
            raise ValidationError({"nidn": "NIDN minimal 4 karakter."})
        bentrok = Dosen.query.filter(
            Dosen.nidn == nidn, Dosen.id != dosen.id
        ).first()
        if bentrok:
            raise ValidationError({"nidn": "NIDN sudah digunakan."})
        dosen.nidn = nidn
    if "program_studi" in data:
        if not (data.get("program_studi") or "").strip():
            raise ValidationError({"program_studi": "Program studi wajib diisi."})
        dosen.program_studi = data["program_studi"].strip()
    if "jabatan_fungsional" in data:
        dosen.jabatan_fungsional = (
            (data.get("jabatan_fungsional") or "").strip() or None
        )
    if "no_hp" in data:
        dosen.no_hp = validasi_telepon(data.get("no_hp"))
    db.session.commit()
    return ok(dosen.to_dict(), "Data dosen berhasil diperbarui.")


@admin_bp.delete("/dosen/<int:dosen_id>")
@admin_required
def delete_dosen(dosen_id):
    dosen = _get_dosen(dosen_id)
    if not dosen:
        return fail("Dosen tidak ditemukan.", 404)
    if dosen.penilaian or dosen.penugasan:
        return fail(
            "Dosen tidak dapat dihapus karena memiliki penugasan atau penilaian. Nonaktifkan akun sebagai gantinya.",
            409,
        )
    if PengajuanLowongan.query.filter_by(dosen_id=dosen.id).first():
        return fail(
            "Dosen tidak dapat dihapus karena memiliki riwayat pengajuan lowongan. Nonaktifkan akun sebagai gantinya.",
            409,
        )
    user = dosen.user
    db.session.delete(user)
    db.session.commit()
    return ok(None, "Akun dosen berhasil dihapus.")


# ---------------------------------------------------------------------------
# Lowongan
# ---------------------------------------------------------------------------


@admin_bp.get("/lowongan")
@admin_required
def list_lowongan():
    tutup_lowongan_kadaluarsa()
    search = (request.args.get("search") or "").strip()
    status = (request.args.get("status") or "").strip()
    query = Lowongan.query
    if search:
        pola = f"%{search}%"
        query = query.filter(
            or_(
                Lowongan.judul.ilike(pola),
                Lowongan.kode_lowongan.ilike(pola),
                Lowongan.program_studi.ilike(pola),
            )
        )
    if status in LOWONGAN_STATUS:
        query = query.filter(Lowongan.status == status)
    query = query.order_by(Lowongan.created_at.desc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 100)
    return paginated(
        paginate(query, page, per_page),
        lambda l: l.to_dict(with_stats=True),
    )


@admin_bp.get("/lowongan/<int:lowongan_id>")
@admin_required
def detail_lowongan(lowongan_id):
    lowongan = _get_lowongan(lowongan_id)
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    data = lowongan.to_dict(detail=True, with_stats=True)
    data["pendaftaran"] = [p.to_dict() for p in lowongan.pendaftaran]
    data["seleksi"] = [s.to_dict() for s in lowongan.seleksi]
    data["pengumuman"] = [p.to_dict() for p in lowongan.pengumuman]
    return ok(data)


def _simpan_lowongan(lowongan, data):
    if "judul" in data:
        judul = (data.get("judul") or "").strip()
        if len(judul) < 5:
            raise ValidationError({"judul": "Judul minimal 5 karakter."})
        if len(judul) > 180:
            raise ValidationError({"judul": "Judul maksimal 180 karakter."})
        lowongan.judul = judul
    if "deskripsi" in data:
        deskripsi = (data.get("deskripsi") or "").strip()
        if len(deskripsi) < 20:
            raise ValidationError({"deskripsi": "Deskripsi minimal 20 karakter."})
        lowongan.deskripsi = deskripsi
    if "program_studi" in data:
        program_studi = (data.get("program_studi") or "").strip()
        if not program_studi:
            raise ValidationError({"program_studi": "Program studi wajib diisi."})
        if len(program_studi) > 100:
            raise ValidationError(
                {"program_studi": "Program studi maksimal 100 karakter."}
            )
        lowongan.program_studi = program_studi
    if "kuota" in data:
        lowongan.kuota = validasi_int(data, "kuota", "Kuota", 1, 100)
    if "periode_mulai" in data:
        lowongan.periode_mulai = validasi_tanggal(
            data["periode_mulai"], "periode_mulai", "Periode mulai"
        )
    if "periode_selesai" in data:
        lowongan.periode_selesai = validasi_tanggal(
            data["periode_selesai"], "periode_selesai", "Periode selesai"
        )
    if "status" in data:
        lowongan.status = validasi_pilihan(
            data["status"], "status", "Status", LOWONGAN_STATUS
        )
    if (
        lowongan.periode_mulai
        and lowongan.periode_selesai
        and lowongan.periode_mulai > lowongan.periode_selesai
    ):
        raise ValidationError(
            {"periode_selesai": "Periode selesai tidak boleh sebelum periode mulai."}
        )


@admin_bp.post("/lowongan")
@admin_required
def create_lowongan():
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
    kode = (data.get("kode_lowongan") or "").strip().upper()
    if kode and Lowongan.query.filter_by(kode_lowongan=kode).first():
        raise ValidationError({"kode_lowongan": "Kode lowongan sudah digunakan."})
    lowongan = Lowongan(
        kode_lowongan=kode,
        judul="",
        deskripsi="",
        program_studi="",
        kuota=1,
        periode_mulai=utcnow().date(),
        periode_selesai=utcnow().date(),
        status=STATUS_DRAFT,
        created_by=current_user().id,
    )
    _simpan_lowongan(lowongan, data)
    if kode:
        db.session.add(lowongan)
    else:
        _tambahkan_lowongan_kode_unik(lowongan)
    db.session.commit()
    return created(lowongan.to_dict(detail=True), "Lowongan berhasil dibuat.")


@admin_bp.put("/lowongan/<int:lowongan_id>")
@admin_required
def update_lowongan(lowongan_id):
    lowongan = _get_lowongan(lowongan_id)
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    if "kode_lowongan" in data:
        kode = (data.get("kode_lowongan") or "").strip().upper()
        if not kode:
            raise ValidationError({"kode_lowongan": "Kode lowongan wajib diisi."})
        bentrok = Lowongan.query.filter(
            Lowongan.kode_lowongan == kode, Lowongan.id != lowongan.id
        ).first()
        if bentrok:
            raise ValidationError({"kode_lowongan": "Kode lowongan sudah digunakan."})
        lowongan.kode_lowongan = kode
    _simpan_lowongan(lowongan, data)
    db.session.commit()
    return ok(lowongan.to_dict(detail=True), "Lowongan berhasil diperbarui.")


@admin_bp.delete("/lowongan/<int:lowongan_id>")
@admin_required
def delete_lowongan(lowongan_id):
    lowongan = _get_lowongan(lowongan_id)
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    if lowongan.pendaftaran:
        return fail(
            "Lowongan tidak dapat dihapus karena sudah memiliki pendaftar. Tutup lowongan sebagai gantinya.",
            409,
        )
    if PengajuanLowongan.query.filter_by(lowongan_id=lowongan.id).first():
        return fail(
            "Lowongan tidak dapat dihapus karena berasal dari pengajuan dosen. Tutup lowongan sebagai gantinya.",
            409,
        )
    db.session.delete(lowongan)
    db.session.commit()
    return ok(None, "Lowongan berhasil dihapus.")


# ---------------------------------------------------------------------------
# Persyaratan & penugasan dosen
# ---------------------------------------------------------------------------


@admin_bp.post("/lowongan/<int:lowongan_id>/persyaratan")
@admin_required
def create_persyaratan(lowongan_id):
    lowongan = _get_lowongan(lowongan_id)
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    wajib_isi(data, {"nama": "Nama persyaratan"})
    nama = data["nama"].strip()
    if len(nama) < 3:
        raise ValidationError({"nama": "Nama persyaratan minimal 3 karakter."})
    if Persyaratan.query.filter_by(lowongan_id=lowongan.id, nama=nama).first():
        raise ValidationError({"nama": "Persyaratan dengan nama ini sudah ada."})
    persyaratan = Persyaratan(
        lowongan_id=lowongan.id,
        nama=nama,
        deskripsi=(data.get("deskripsi") or "").strip() or None,
        wajib=bool(data.get("wajib", True)),
    )
    db.session.add(persyaratan)
    db.session.commit()
    return created(persyaratan.to_dict(), "Persyaratan berhasil ditambahkan.")


@admin_bp.put("/persyaratan/<int:persyaratan_id>")
@admin_required
def update_persyaratan(persyaratan_id):
    persyaratan = db.session.get(Persyaratan, persyaratan_id)
    if not persyaratan:
        return fail("Persyaratan tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    if "nama" in data:
        nama = (data.get("nama") or "").strip()
        if len(nama) < 3:
            raise ValidationError({"nama": "Nama persyaratan minimal 3 karakter."})
        bentrok = Persyaratan.query.filter(
            Persyaratan.lowongan_id == persyaratan.lowongan_id,
            Persyaratan.nama == nama,
            Persyaratan.id != persyaratan.id,
        ).first()
        if bentrok:
            raise ValidationError({"nama": "Persyaratan dengan nama ini sudah ada."})
        persyaratan.nama = nama
    if "deskripsi" in data:
        persyaratan.deskripsi = (data.get("deskripsi") or "").strip() or None
    if "wajib" in data:
        persyaratan.wajib = bool(data["wajib"])
    db.session.commit()
    return ok(persyaratan.to_dict(), "Persyaratan berhasil diperbarui.")


@admin_bp.delete("/persyaratan/<int:persyaratan_id>")
@admin_required
def delete_persyaratan(persyaratan_id):
    persyaratan = db.session.get(Persyaratan, persyaratan_id)
    if not persyaratan:
        return fail("Persyaratan tidak ditemukan.", 404)
    if Dokumen.query.filter_by(persyaratan_id=persyaratan.id).first():
        return fail(
            "Persyaratan tidak dapat dihapus karena sudah ada dokumen yang diunggah.",
            409,
        )
    db.session.delete(persyaratan)
    db.session.commit()
    return ok(None, "Persyaratan berhasil dihapus.")


@admin_bp.put("/lowongan/<int:lowongan_id>/dosen")
@admin_required
def assign_dosen(lowongan_id):
    lowongan = _get_lowongan(lowongan_id)
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    dosen_ids = data.get("dosen_ids")
    if not isinstance(dosen_ids, list):
        raise ValidationError({"dosen_ids": "Daftar dosen tidak valid."})
    dosen_list = []
    for dosen_id in dosen_ids:
        dosen = _get_dosen(int(dosen_id))
        if not dosen:
            raise ValidationError(
                {"dosen_ids": f"Dosen dengan ID {dosen_id} tidak ditemukan."}
            )
        dosen_list.append(dosen)

    existing_ids = {p.dosen_id for p in lowongan.penugasan}
    target_ids = {d.id for d in dosen_list}
    for penugasan in list(lowongan.penugasan):
        if penugasan.dosen_id not in target_ids:
            db.session.delete(penugasan)
    for dosen in dosen_list:
        if dosen.id in existing_ids:
            continue
        db.session.add(
            LowonganDosen(lowongan_id=lowongan.id, dosen_id=dosen.id)
        )
        buat_notifikasi(
            dosen.user_id,
            "Penugasan seleksi baru",
            f"Anda ditugaskan menilai calon asisten dosen pada lowongan {lowongan.judul}.",
            "info",
            link=f"/dosen/lowongan/{lowongan.id}",
        )
    db.session.commit()
    return ok(
        [d.to_dict() for d in dosen_list], "Penugasan dosen berhasil diperbarui."
    )


# ---------------------------------------------------------------------------
# Pengajuan lowongan dosen
# ---------------------------------------------------------------------------


@admin_bp.get("/pengajuan")
@admin_required
def list_pengajuan():
    search = (request.args.get("search") or "").strip()
    status = (request.args.get("status") or "").strip()
    query = (
        PengajuanLowongan.query.options(
            selectinload(PengajuanLowongan.dosen).selectinload(Dosen.user),
            selectinload(PengajuanLowongan.lowongan),
        )
        .join(Dosen)
        .join(User)
    )
    if search:
        pola = f"%{search}%"
        query = query.filter(
            or_(
                PengajuanLowongan.judul.ilike(pola),
                PengajuanLowongan.program_studi.ilike(pola),
                User.nama.ilike(pola),
            )
        )
    if status in PENGAJUAN_STATUS:
        query = query.filter(PengajuanLowongan.status == status)
    query = query.order_by(PengajuanLowongan.created_at.desc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 100)
    return paginated(paginate(query, page, per_page), lambda p: p.to_dict())


@admin_bp.get("/pengajuan/<int:pengajuan_id>")
@admin_required
def detail_pengajuan(pengajuan_id):
    pengajuan = db.session.get(PengajuanLowongan, pengajuan_id)
    if not pengajuan:
        return fail("Pengajuan tidak ditemukan.", 404)
    return ok(pengajuan.to_dict(detail=True))


def _kunci_pengajuan(pengajuan_id):
    query = PengajuanLowongan.query.filter_by(id=pengajuan_id)
    if db.session.get_bind().dialect.name != "sqlite":
        query = query.with_for_update()
    return query.first()


@admin_bp.put("/pengajuan/<int:pengajuan_id>/setujui")
@admin_required
def setujui_pengajuan(pengajuan_id):
    pengajuan = _kunci_pengajuan(pengajuan_id)
    if not pengajuan:
        return fail("Pengajuan tidak ditemukan.", 404)
    if pengajuan.status != STATUS_DIAJUKAN:
        return fail("Pengajuan ini sudah diproses.", 409)
    if pengajuan.periode_mulai > pengajuan.periode_selesai:
        return fail("Periode pengajuan tidak valid.", 409)
    lowongan = Lowongan(
        kode_lowongan="",
        judul=pengajuan.judul,
        deskripsi=pengajuan.deskripsi,
        program_studi=pengajuan.program_studi,
        kuota=pengajuan.kuota,
        periode_mulai=pengajuan.periode_mulai,
        periode_selesai=pengajuan.periode_selesai,
        status=STATUS_AKTIF,
        created_by=current_user().id,
    )
    _tambahkan_lowongan_kode_unik(lowongan)
    pengajuan.status = STATUS_DISETUJUI
    pengajuan.lowongan_id = lowongan.id
    pengajuan.reviewed_by = current_user().id
    pengajuan.reviewed_at = utcnow()
    buat_notifikasi(
        pengajuan.dosen.user_id,
        "Pengajuan lowongan disetujui",
        f"Pengajuan \"{pengajuan.judul}\" disetujui dan dipublikasikan sebagai lowongan {lowongan.kode_lowongan}.",
        "success",
        link="/dosen/pengajuan",
    )
    db.session.commit()
    return ok(
        pengajuan.to_dict(detail=True),
        "Pengajuan disetujui dan lowongan berhasil dipublikasikan.",
    )


@admin_bp.put("/pengajuan/<int:pengajuan_id>/tolak")
@admin_required
def tolak_pengajuan(pengajuan_id):
    pengajuan = _kunci_pengajuan(pengajuan_id)
    if not pengajuan:
        return fail("Pengajuan tidak ditemukan.", 404)
    if pengajuan.status != STATUS_DIAJUKAN:
        return fail("Pengajuan ini sudah diproses.", 409)
    data = get_json(request.get_json(silent=True))
    alasan = (data.get("alasan_penolakan") or "").strip()
    if not alasan:
        raise ValidationError({"alasan_penolakan": "Alasan penolakan wajib diisi."})
    pengajuan.status = STATUS_DITOLAK
    pengajuan.alasan_penolakan = alasan
    pengajuan.reviewed_by = current_user().id
    pengajuan.reviewed_at = utcnow()
    buat_notifikasi(
        pengajuan.dosen.user_id,
        "Pengajuan lowongan ditolak",
        f"Pengajuan \"{pengajuan.judul}\" ditolak. Alasan: {alasan}",
        "warning",
        link="/dosen/pengajuan",
    )
    db.session.commit()
    return ok(pengajuan.to_dict(detail=True), "Pengajuan berhasil ditolak.")


# ---------------------------------------------------------------------------
# Pendaftaran & verifikasi
# ---------------------------------------------------------------------------


@admin_bp.get("/pendaftaran")
@admin_required
def list_pendaftaran():
    search = (request.args.get("search") or "").strip()
    status = (request.args.get("status") or "").strip()
    lowongan_id = request.args.get("lowongan_id", type=int)

    query = Pendaftaran.query.join(Mahasiswa).join(User)
    if search:
        pola = f"%{search}%"
        query = query.filter(
            or_(
                User.nama.ilike(pola),
                Mahasiswa.nim.ilike(pola),
                Lowongan.judul.ilike(pola),
            )
        )
    if status in STATUS_LABELS:
        query = query.filter(Pendaftaran.status == status)
    if lowongan_id:
        query = query.filter(Pendaftaran.lowongan_id == lowongan_id)
    query = query.order_by(Pendaftaran.tanggal_daftar.desc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 10, type=int), 100)

    def serializer(item):
        data = item.to_dict()
        data["jumlah_dokumen"] = len(item.dokumen)
        data["jumlah_persyaratan"] = len(item.lowongan.persyaratan) if item.lowongan else 0
        return data

    return paginated(paginate(query, page, per_page), serializer)


@admin_bp.get("/pendaftaran/<int:pendaftaran_id>")
@admin_required
def detail_pendaftaran(pendaftaran_id):
    pendaftaran = _get_pendaftaran(pendaftaran_id)
    if not pendaftaran:
        return fail("Pendaftaran tidak ditemukan.", 404)
    data = pendaftaran.to_dict(detail=True)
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
    data["pengumuman"] = _pengumuman_published(pendaftaran.lowongan_id)
    if data["pengumuman"]:
        data["pengumuman"] = data["pengumuman"].to_dict()
    return ok(data)


@admin_bp.put("/pendaftaran/<int:pendaftaran_id>/verifikasi")
@admin_required
def verifikasi_pendaftaran(pendaftaran_id):
    pendaftaran = _get_pendaftaran(pendaftaran_id)
    if not pendaftaran:
        return fail("Pendaftaran tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    status = validasi_pilihan(
        data.get("status"),
        "status",
        "Status verifikasi",
        {STATUS_LOLOS_ADMINISTRASI, STATUS_BERKAS_TIDAK_LENGKAP},
    )
    catatan = (data.get("catatan") or "").strip() or None
    if status == STATUS_LOLOS_ADMINISTRASI:
        if not pendaftaran.dokumen_lengkap:
            wajib = [p.nama for p in pendaftaran.lowongan.persyaratan if p.wajib]
            dimiliki = {d.persyaratan_id for d in pendaftaran.dokumen}
            missing = [
                p.nama
                for p in pendaftaran.lowongan.persyaratan
                if p.wajib and p.id not in dimiliki
            ]
            return fail(
                "Berkas wajib belum lengkap: " + ", ".join(missing or wajib) + ".",
                400,
            )
    pendaftaran.catatan_admin = catatan
    pendaftaran.verified_by = current_user().id
    pendaftaran.verified_at = utcnow()
    ubah_status(
        pendaftaran,
        status,
        changed_by=current_user(),
        keterangan=catatan or "Verifikasi berkas oleh admin.",
    )
    db.session.commit()
    return ok(
        pendaftaran.to_dict(detail=True),
        "Verifikasi pendaftaran berhasil disimpan.",
    )


@admin_bp.put("/pendaftaran/<int:pendaftaran_id>/status")
@admin_required
def ubah_status_pendaftaran(pendaftaran_id):
    pendaftaran = _get_pendaftaran(pendaftaran_id)
    if not pendaftaran:
        return fail("Pendaftaran tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    status = validasi_pilihan(
        data.get("status"), "status", "Status", set(STATUS_LABELS.keys())
    )
    catatan = (data.get("catatan") or "").strip() or None
    if status == STATUS_LOLOS_ADMINISTRASI and not pendaftaran.dokumen_lengkap:
        return fail("Berkas wajib belum lengkap untuk meloloskan administrasi.", 400)
    if status == STATUS_LULUS:
        bind = db.session.get_bind()
        lowongan_query = Lowongan.query.filter_by(id=pendaftaran.lowongan_id)
        if bind.dialect.name != "sqlite":
            lowongan_query = lowongan_query.with_for_update()
        lowongan = lowongan_query.first()
        if not lowongan:
            return fail("Lowongan tidak ditemukan.", 404)
        lain_lulus_query = Pendaftaran.query.filter(
            Pendaftaran.lowongan_id == lowongan.id,
            Pendaftaran.status == STATUS_LULUS,
            Pendaftaran.id != pendaftaran.id,
        )
        if bind.dialect.name != "sqlite":
            lain_lulus_query = lain_lulus_query.with_for_update()
        lain_lulus = lain_lulus_query.count()
        if lain_lulus >= lowongan.kuota:
            return fail(
                f"Kuota lowongan sudah terpenuhi ({lowongan.kuota} orang).",
                409,
            )
        pendaftaran.lowongan = lowongan
    pendaftaran.catatan_admin = catatan
    published = _pengumuman_published(pendaftaran.lowongan_id) is not None
    notify = not (status in {STATUS_LULUS, STATUS_TIDAK_LULUS} and not published)
    ubah_status(
        pendaftaran,
        status,
        changed_by=current_user(),
        keterangan=catatan or f"Status diubah oleh admin menjadi {STATUS_LABELS[status]}.",
        notify=notify,
    )
    db.session.commit()
    return ok(
        pendaftaran.to_dict(detail=True), "Status pendaftaran berhasil diperbarui."
    )


# ---------------------------------------------------------------------------
# Seleksi
# ---------------------------------------------------------------------------


@admin_bp.get("/seleksi")
@admin_required
def list_seleksi():
    lowongan_id = request.args.get("lowongan_id", type=int)
    status = (request.args.get("status") or "").strip()
    query = Seleksi.query
    if lowongan_id:
        query = query.filter_by(lowongan_id=lowongan_id)
    if status in {"dijadwalkan", "selesai", "dibatalkan"}:
        query = query.filter(Seleksi.status == status)
    query = query.order_by(Seleksi.jadwal.asc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 20, type=int), 100)
    return paginated(
        paginate(query, page, per_page), lambda s: s.to_dict()
    )


@admin_bp.post("/seleksi")
@admin_required
def create_seleksi():
    data = get_json(request.get_json(silent=True))
    wajib_isi(data, {"pendaftaran_id": "Pendaftaran", "jadwal": "Jadwal"})
    pendaftaran = _get_pendaftaran(validasi_int(data, "pendaftaran_id", "Pendaftaran"))
    if not pendaftaran:
        return fail("Pendaftaran tidak ditemukan.", 404)
    if pendaftaran.status in {STATUS_MENUNGGU_VERIFIKASI, STATUS_BERKAS_TIDAK_LENGKAP}:
        return fail(
            "Pendaftar belum lolos verifikasi administrasi sehingga belum dapat dijadwalkan.",
            400,
        )
    if pendaftaran.seleksi:
        return fail(
            "Pendaftar sudah memiliki jadwal seleksi. Silakan ubah jadwal yang ada.", 409
        )
    seleksi = Seleksi(
        pendaftaran_id=pendaftaran.id,
        lowongan_id=pendaftaran.lowongan_id,
        tahap=(data.get("tahap") or "Wawancara").strip(),
        jadwal=validasi_datetime(data["jadwal"], "jadwal", "Jadwal"),
        tempat=(data.get("tempat") or "").strip() or None,
        catatan=(data.get("catatan") or "").strip() or None,
    )
    db.session.add(seleksi)
    if pendaftaran.status == STATUS_LOLOS_ADMINISTRASI:
        ubah_status(
            pendaftaran,
            STATUS_DALAM_PROSES_SELEKSI,
            changed_by=current_user(),
            keterangan="Jadwal seleksi telah ditetapkan.",
        )
    db.session.commit()
    return created(seleksi.to_dict(), "Jadwal seleksi berhasil dibuat.")


@admin_bp.put("/seleksi/<int:seleksi_id>")
@admin_required
def update_seleksi(seleksi_id):
    seleksi = db.session.get(Seleksi, seleksi_id)
    if not seleksi:
        return fail("Jadwal seleksi tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    if "tahap" in data:
        if not (data.get("tahap") or "").strip():
            raise ValidationError({"tahap": "Tahap seleksi wajib diisi."})
        seleksi.tahap = data["tahap"].strip()
    if "jadwal" in data:
        seleksi.jadwal = validasi_datetime(data["jadwal"], "jadwal", "Jadwal")
    if "tempat" in data:
        seleksi.tempat = (data.get("tempat") or "").strip() or None
    if "catatan" in data:
        seleksi.catatan = (data.get("catatan") or "").strip() or None
    if "status" in data:
        seleksi.status = validasi_pilihan(
            data["status"],
            "status",
            "Status seleksi",
            {"dijadwalkan", "selesai", "dibatalkan"},
        )
    buat_notifikasi(
        seleksi.pendaftaran.mahasiswa.user_id,
        "Jadwal seleksi diperbarui",
        f"Jadwal {seleksi.tahap} Anda diperbarui menjadi {seleksi.jadwal.strftime('%d-%m-%Y %H:%M')}.",
        "info",
        link=f"/mahasiswa/pendaftaran/{seleksi.pendaftaran_id}",
    )
    db.session.commit()
    return ok(seleksi.to_dict(), "Jadwal seleksi berhasil diperbarui.")


@admin_bp.delete("/seleksi/<int:seleksi_id>")
@admin_required
def delete_seleksi(seleksi_id):
    seleksi = db.session.get(Seleksi, seleksi_id)
    if not seleksi:
        return fail("Jadwal seleksi tidak ditemukan.", 404)
    db.session.delete(seleksi)
    db.session.commit()
    return ok(None, "Jadwal seleksi berhasil dihapus.")


# ---------------------------------------------------------------------------
# Pengumuman
# ---------------------------------------------------------------------------


@admin_bp.get("/pengumuman")
@admin_required
def list_pengumuman():
    lowongan_id = request.args.get("lowongan_id", type=int)
    query = Pengumuman.query
    if lowongan_id:
        query = query.filter_by(lowongan_id=lowongan_id)
    query = query.order_by(Pengumuman.created_at.desc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 20, type=int), 100)
    return paginated(
        paginate(query, page, per_page), lambda p: p.to_dict()
    )


@admin_bp.post("/pengumuman")
@admin_required
def create_pengumuman():
    data = get_json(request.get_json(silent=True))
    wajib_isi(data, {"lowongan_id": "Lowongan", "judul": "Judul", "isi": "Isi"})
    if "is_hasil" in data and not isinstance(data["is_hasil"], bool):
        raise ValidationError({"is_hasil": "Jenis pengumuman harus berupa boolean."})
    lowongan = _get_lowongan(validasi_int(data, "lowongan_id", "Lowongan"))
    if not lowongan:
        return fail("Lowongan tidak ditemukan.", 404)
    pengumuman = Pengumuman(
        lowongan_id=lowongan.id,
        judul=data["judul"].strip(),
        isi=data["isi"].strip(),
        is_hasil=data.get("is_hasil") is True,
        created_by=current_user().id,
    )
    db.session.add(pengumuman)
    db.session.commit()
    return created(pengumuman.to_dict(), "Pengumuman berhasil dibuat.")


@admin_bp.put("/pengumuman/<int:pengumuman_id>")
@admin_required
def update_pengumuman(pengumuman_id):
    pengumuman = db.session.get(Pengumuman, pengumuman_id)
    if not pengumuman:
        return fail("Pengumuman tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    if "is_hasil" in data and not isinstance(data["is_hasil"], bool):
        raise ValidationError({"is_hasil": "Jenis pengumuman harus berupa boolean."})
    if "judul" in data:
        if not (data.get("judul") or "").strip():
            raise ValidationError({"judul": "Judul wajib diisi."})
        pengumuman.judul = data["judul"].strip()
    if "isi" in data:
        if not (data.get("isi") or "").strip():
            raise ValidationError({"isi": "Isi pengumuman wajib diisi."})
        pengumuman.isi = data["isi"].strip()
    if "is_hasil" in data:
        is_hasil = data.get("is_hasil") is True
        if pengumuman.is_published and is_hasil != pengumuman.is_hasil:
            return fail(
                "Batalkan publikasi pengumuman sebelum mengubah jenis pengumuman.",
                409,
            )
        pengumuman.is_hasil = is_hasil
    db.session.commit()
    return ok(pengumuman.to_dict(), "Pengumuman berhasil diperbarui.")


@admin_bp.put("/pengumuman/<int:pengumuman_id>/publish")
@admin_required
def publish_pengumuman(pengumuman_id):
    pengumuman = db.session.get(Pengumuman, pengumuman_id)
    if not pengumuman:
        return fail("Pengumuman tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    publish = bool(data.get("is_published", True))
    pengumuman.is_published = publish
    pengumuman.published_at = utcnow() if publish else None

    if publish:
        dosen_ids = [p.dosen for p in pengumuman.lowongan.penugasan if p.dosen]
        for pendaftaran in pengumuman.lowongan.pendaftaran:
            if pengumuman.is_hasil:
                status_label = STATUS_LABELS.get(pendaftaran.status, pendaftaran.status)
                buat_notifikasi(
                    pendaftaran.mahasiswa.user_id,
                    "Hasil seleksi dipublikasikan",
                    f"Pengumuman hasil seleksi untuk {pengumuman.lowongan.judul} telah dipublikasikan. Status Anda: {status_label}.",
                    "success" if pendaftaran.status == STATUS_LULUS else "info",
                    link="/mahasiswa/hasil",
                )
            else:
                buat_notifikasi(
                    pendaftaran.mahasiswa.user_id,
                    "Pengumuman baru",
                    f"Pengumuman baru untuk {pengumuman.lowongan.judul} telah dipublikasikan.",
                )
        for dosen in dosen_ids:
            if pengumuman.is_hasil:
                buat_notifikasi(
                    dosen.user_id,
                    "Hasil seleksi dipublikasikan",
                    f"Hasil seleksi lowongan {pengumuman.lowongan.judul} telah dipublikasikan.",
                    "info",
                    link="/dosen/hasil",
                )
            else:
                buat_notifikasi(
                    dosen.user_id,
                    "Pengumuman baru",
                    f"Pengumuman baru lowongan {pengumuman.lowongan.judul} telah dipublikasikan.",
                )
    db.session.commit()
    return ok(
        pengumuman.to_dict(),
        "Pengumuman berhasil dipublikasikan."
        if publish
        else "Publikasi pengumuman dibatalkan.",
    )


@admin_bp.delete("/pengumuman/<int:pengumuman_id>")
@admin_required
def delete_pengumuman(pengumuman_id):
    pengumuman = db.session.get(Pengumuman, pengumuman_id)
    if not pengumuman:
        return fail("Pengumuman tidak ditemukan.", 404)
    db.session.delete(pengumuman)
    db.session.commit()
    return ok(None, "Pengumuman berhasil dihapus.")


# ---------------------------------------------------------------------------
# Akun pengguna & laporan
# ---------------------------------------------------------------------------


@admin_bp.get("/users")
@admin_required
def list_users():
    role = (request.args.get("role") or "").strip()
    search = (request.args.get("search") or "").strip()
    query = User.query
    if role in {"mahasiswa", "dosen", "admin"}:
        query = query.filter(User.role == role)
    if search:
        pola = f"%{search}%"
        query = query.filter(
            or_(User.nama.ilike(pola), User.email.ilike(pola))
        )
    query = query.order_by(User.created_at.desc())
    page = request.args.get("page", 1, type=int)
    per_page = min(request.args.get("per_page", 20, type=int), 100)
    return paginated(
        paginate(query, page, per_page), lambda u: u.to_dict()
    )


@admin_bp.put("/users/<int:user_id>/status")
@admin_required
def update_user_status(user_id):
    user = _get_user(user_id)
    if not user:
        return fail("Pengguna tidak ditemukan.", 404)
    if user.id == current_user().id:
        return fail("Anda tidak dapat menonaktifkan akun sendiri.", 400)
    data = get_json(request.get_json(silent=True))
    if "is_active" not in data:
        raise ValidationError({"is_active": "Status akun wajib diisi."})
    user.is_active = bool(data["is_active"])
    if not user.is_active:
        user.token_version = int(user.token_version or 0) + 1
    buat_notifikasi(
        user.id,
        "Status akun diperbarui",
        "Akun Anda telah diaktifkan kembali oleh admin."
        if user.is_active
        else "Akun Anda dinonaktifkan oleh admin.",
        "success" if user.is_active else "warning",
    )
    db.session.commit()
    return ok(user.to_dict(), "Status akun berhasil diperbarui.")


@admin_bp.put("/users/<int:user_id>/password")
@admin_required
def reset_password(user_id):
    user = _get_user(user_id)
    if not user:
        return fail("Pengguna tidak ditemukan.", 404)
    data = get_json(request.get_json(silent=True))
    wajib_isi(data, {"password": "Password baru"})
    user.set_password(validasi_password(data["password"]))
    user.token_version = int(user.token_version or 0) + 1
    buat_notifikasi(
        user.id,
        "Password direset",
        "Password akun Anda telah direset oleh admin. Segera ubah password setelah login.",
        "warning",
    )
    db.session.commit()
    return ok(None, "Password pengguna berhasil direset.")


@admin_bp.get("/laporan")
@admin_required
def laporan():
    lowongan_id = request.args.get("lowongan_id", type=int)
    return ok(laporan_rekrutmen(lowongan_id))
