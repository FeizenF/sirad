from app.models.base import TimestampMixin, iso, utcnow
from app.models.user import User, Mahasiswa, Dosen, ROLE_MAHASISWA, ROLE_ADMIN, ROLE_DOSEN
from app.models.lowongan import (
    Lowongan,
    Persyaratan,
    LowonganDosen,
    STATUS_DRAFT,
    STATUS_AKTIF,
    STATUS_DITUTUP,
)
from app.models.pendaftaran import (
    Pendaftaran,
    Dokumen,
    RiwayatStatus,
    PENDAFTARAN_STATUS,
    STATUS_LABELS,
    status_tampil,
    STATUS_MENUNGGU_VERIFIKASI,
    STATUS_BERKAS_TIDAK_LENGKAP,
    STATUS_LOLOS_ADMINISTRASI,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LULUS,
    STATUS_TIDAK_LULUS,
)
from app.models.pengajuan import (
    PengajuanLowongan,
    PENGAJUAN_STATUS,
    STATUS_DIAJUKAN,
    STATUS_DISETUJUI,
    STATUS_DITOLAK,
)
from app.models.penilaian import (
    Penilaian,
    Seleksi,
    Pengumuman,
    Notifikasi,
    REKOMENDASI_DIREKOMENDASIKAN,
    REKOMENDASI_DIPERTIMBANGKAN,
    REKOMENDASI_TIDAK,
)
from extensions import db


class TokenBlocklist(db.Model):
    __tablename__ = "token_blocklist"

    id = db.Column(db.Integer, primary_key=True)
    jti = db.Column(db.String(36), nullable=False, unique=True, index=True)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    expires_at = db.Column(db.DateTime, nullable=True, index=True)


__all__ = [
    "TimestampMixin",
    "iso",
    "utcnow",
    "User",
    "Mahasiswa",
    "Dosen",
    "ROLE_MAHASISWA",
    "ROLE_ADMIN",
    "ROLE_DOSEN",
    "Lowongan",
    "Persyaratan",
    "LowonganDosen",
    "STATUS_DRAFT",
    "STATUS_AKTIF",
    "STATUS_DITUTUP",
    "Pendaftaran",
    "Dokumen",
    "RiwayatStatus",
    "PENDAFTARAN_STATUS",
    "STATUS_LABELS",
    "status_tampil",
    "STATUS_MENUNGGU_VERIFIKASI",
    "STATUS_BERKAS_TIDAK_LENGKAP",
    "STATUS_LOLOS_ADMINISTRASI",
    "STATUS_DALAM_PROSES_SELEKSI",
    "STATUS_LULUS",
    "STATUS_TIDAK_LULUS",
    "PengajuanLowongan",
    "PENGAJUAN_STATUS",
    "STATUS_DIAJUKAN",
    "STATUS_DISETUJUI",
    "STATUS_DITOLAK",
    "Penilaian",
    "Seleksi",
    "Pengumuman",
    "Notifikasi",
    "REKOMENDASI_DIREKOMENDASIKAN",
    "REKOMENDASI_DIPERTIMBANGKAN",
    "REKOMENDASI_TIDAK",
    "TokenBlocklist",
    "db",
]
