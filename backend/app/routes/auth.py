import time
from collections import deque
from datetime import datetime, timedelta, timezone
from threading import Lock

from flask import Blueprint, request
from flask_jwt_extended import (
    create_access_token,
    get_jwt,
    jwt_required,
)

from app.models import (
    User,
    Mahasiswa,
    Dosen,
    TokenBlocklist,
    ROLE_MAHASISWA,
)
from app.services.notifikasi import buat_notifikasi, jumlah_belum_dibaca
from app.utils.responses import created, fail, ok
from app.utils.security import current_user
from app.utils.validators import (
    ValidationError,
    get_json,
    validasi_email,
    validasi_float,
    validasi_int,
    validasi_password,
    validasi_telepon,
    validasi_nim,
    wajib_isi,
)
from extensions import db

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

# shortcut: in-memory single-process limiter, resets on restart; upgrade to shared store for multi-worker.
_RATE_LIMITS = {}
_RATE_LOCK = Lock()


def _rate_limit(key, limit, window_sec):
    now = time.time()
    with _RATE_LOCK:
        bucket, _ = _RATE_LIMITS.get(key, (None, window_sec))
        if bucket is None:
            bucket = deque()
        cutoff = now - window_sec
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()
        if not bucket:
            _RATE_LIMITS.pop(key, None)
        if len(bucket) >= limit:
            _RATE_LIMITS[key] = (bucket, window_sec)
            retry_after = max(1, int(window_sec - (now - bucket[0])))
            return False, retry_after
        bucket.append(now)
        _RATE_LIMITS[key] = (bucket, window_sec)
        if len(_RATE_LIMITS) > 10000:
            stale = []
            for k, (v, win) in _RATE_LIMITS.items():
                v_cutoff = now - win
                while v and v[0] <= v_cutoff:
                    v.popleft()
                if not v:
                    stale.append(k)
            for k in stale:
                _RATE_LIMITS.pop(k, None)
        return True, 0


def _token_for(user):
    return create_access_token(
        identity=str(user.id),
        additional_claims={
            "role": user.role,
            "nama": user.nama,
            "ver": int(getattr(user, "token_version", 0) or 0),
        },
    )


def _auth_payload(user):
    return {
        "access_token": _token_for(user),
        "user": user.to_dict(),
        "notifikasi_belum_dibaca": jumlah_belum_dibaca(user.id),
    }


@auth_bp.post("/register")
def register():
    ip = request.remote_addr or "unknown"
    allowed, retry_after = _rate_limit(f"register:{ip}", 5, 3600)
    if not allowed:
        return fail(
            f"Terlalu banyak percobaan registrasi. Coba lagi dalam {retry_after} detik.",
            429,
        )
    data = get_json(request.get_json(silent=True))
    wajib_isi(
        data,
        {
            "nama": "Nama lengkap",
            "email": "Email",
            "password": "Password",
            "nim": "NIM",
            "program_studi": "Program studi",
            "semester": "Semester",
            "ipk": "IPK",
        },
    )
    nama = data["nama"].strip()
    if len(nama) < 3:
        raise ValidationError({"nama": "Nama minimal 3 karakter."})
    email = validasi_email(data["email"])
    password = validasi_password(data["password"])
    nim = validasi_nim(data["nim"])
    semester = validasi_int(data, "semester", "Semester", 1, 14)
    ipk = validasi_float(data, "ipk", "IPK", 0, 4)
    no_hp = validasi_telepon(data.get("no_hp"))

    if User.query.filter_by(email=email).first():
        raise ValidationError({"email": "Email sudah digunakan."})
    if Mahasiswa.query.filter_by(nim=nim).first():
        raise ValidationError({"nim": "NIM sudah terdaftar."})

    user = User(nama=nama, email=email, role=ROLE_MAHASISWA)
    user.set_password(password)
    db.session.add(user)
    db.session.flush()

    mahasiswa = Mahasiswa(
        user_id=user.id,
        nim=nim,
        program_studi=data["program_studi"].strip(),
        fakultas=(data.get("fakultas") or "").strip() or None,
        semester=semester,
        ipk=ipk,
        no_hp=no_hp,
        alamat=(data.get("alamat") or "").strip() or None,
    )
    db.session.add(mahasiswa)
    buat_notifikasi(
        user.id,
        "Selamat datang",
        "Akun mahasiswa berhasil dibuat. Lengkapi profil dan mulai melamar lowongan asisten dosen.",
        "success",
        link="/mahasiswa/lowongan",
    )
    db.session.commit()
    return created(
        _auth_payload(user), "Registrasi berhasil. Selamat datang di sistem rekrutmen."
    )


@auth_bp.post("/login")
def login():
    ip = request.remote_addr or "unknown"
    allowed, retry_after = _rate_limit(f"login:ip:{ip}", 10, 60)
    if not allowed:
        return fail(
            f"Terlalu banyak percobaan login. Coba lagi dalam {retry_after} detik.",
            429,
        )
    data = get_json(request.get_json(silent=True))
    wajib_isi(data, {"email": "Email", "password": "Password"})
    email = data["email"].strip().lower()
    allowed, retry_after = _rate_limit(f"login:email:{email}", 5, 300)
    if not allowed:
        return fail(
            f"Terlalu banyak percobaan login. Coba lagi dalam {retry_after} detik.",
            429,
        )
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(data["password"]):
        return fail("Email atau password salah.", 401)
    if not user.is_active:
        return fail("Akun Anda dinonaktifkan. Hubungi admin.", 403)
    return ok(_auth_payload(user), "Login berhasil.")


def _cleanup_token_blocklist():
    now = datetime.now(timezone.utc)
    TokenBlocklist.query.filter(
        TokenBlocklist.expires_at.isnot(None),
        TokenBlocklist.expires_at <= now,
    ).delete(synchronize_session=False)
    # Legacy rows without expires_at: remove after 30 days (tokens are <=8h by default).
    legacy_cutoff = now - timedelta(days=30)
    TokenBlocklist.query.filter(
        TokenBlocklist.expires_at.is_(None),
        TokenBlocklist.created_at <= legacy_cutoff,
    ).delete(synchronize_session=False)


@auth_bp.post("/logout")
@jwt_required()
def logout():
    claims = get_jwt()
    jti = claims.get("jti")
    if jti and not TokenBlocklist.query.filter_by(jti=jti).first():
        exp = claims.get("exp")
        expires_at = (
            datetime.fromtimestamp(exp, tz=timezone.utc) if exp is not None else None
        )
        db.session.add(TokenBlocklist(jti=jti, expires_at=expires_at))
    _cleanup_token_blocklist()
    db.session.commit()
    return ok(None, "Logout berhasil.")


@auth_bp.get("/me")
@jwt_required()
def me():
    user = current_user()
    if not user:
        return fail("Akun tidak ditemukan.", 401)
    return ok(
        {
            "user": user.to_dict(),
            "notifikasi_belum_dibaca": jumlah_belum_dibaca(user.id),
        }
    )


@auth_bp.put("/me")
@jwt_required()
def update_me():
    user = current_user()
    data = get_json(request.get_json(silent=True))
    if "nama" in data:
        nama = (data.get("nama") or "").strip()
        if len(nama) < 3:
            raise ValidationError({"nama": "Nama minimal 3 karakter."})
        user.nama = nama

    if user.role == ROLE_MAHASISWA and user.mahasiswa:
        profil = user.mahasiswa
        if "nim" in data:
            nim = validasi_nim(data["nim"])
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
            profil.ipk = validasi_float(data, "ipk", "IPK", 0, 4)
        if "no_hp" in data:
            profil.no_hp = validasi_telepon(data.get("no_hp"))
        if "alamat" in data:
            profil.alamat = (data.get("alamat") or "").strip() or None

    if user.role == "dosen" and user.dosen:
        profil = user.dosen
        if "nidn" in data:
            nidn = (data.get("nidn") or "").strip()
            if len(nidn) < 4:
                raise ValidationError({"nidn": "NIDN minimal 4 karakter."})
            bentrok = Dosen.query.filter(
                Dosen.nidn == nidn, Dosen.id != profil.id
            ).first()
            if bentrok:
                raise ValidationError({"nidn": "NIDN sudah digunakan dosen lain."})
            profil.nidn = nidn
        if "program_studi" in data:
            if not (data.get("program_studi") or "").strip():
                raise ValidationError({"program_studi": "Program studi wajib diisi."})
            profil.program_studi = data["program_studi"].strip()
        if "jabatan_fungsional" in data:
            profil.jabatan_fungsional = (
                (data.get("jabatan_fungsional") or "").strip() or None
            )
        if "no_hp" in data:
            profil.no_hp = validasi_telepon(data.get("no_hp"))

    db.session.commit()
    return ok({"user": user.to_dict()}, "Profil berhasil diperbarui.")


@auth_bp.put("/password")
@jwt_required()
def change_password():
    user = current_user()
    data = get_json(request.get_json(silent=True))
    wajib_isi(data, {"password_lama": "Password saat ini", "password_baru": "Password baru"})
    if not user.check_password(data["password_lama"]):
        raise ValidationError({"password_lama": "Password saat ini tidak sesuai."})
    password_baru = validasi_password(data["password_baru"])
    if data["password_lama"] == password_baru:
        raise ValidationError(
            {"password_baru": "Password baru harus berbeda dari password lama."}
        )
    user.set_password(password_baru)
    user.token_version = int(user.token_version or 0) + 1
    db.session.commit()
    return ok(None, "Password berhasil diubah. Silakan login kembali.")
