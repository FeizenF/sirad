"""Application status transition rules and side effects."""

from app.models import (
    RiwayatStatus,
    STATUS_BERKAS_TIDAK_LENGKAP,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LABELS,
    STATUS_LOLOS_ADMINISTRASI,
    STATUS_LULUS,
    STATUS_MENUNGGU_VERIFIKASI,
    STATUS_TIDAK_LULUS,
)
from app.services.notifikasi import buat_notifikasi
from extensions import db

STATUS_PESAN = {
    STATUS_MENUNGGU_VERIFIKASI: (
        "Pendaftaran diterima",
        "Pendaftaran Anda telah diterima dan sedang menunggu verifikasi berkas oleh admin.",
        "info",
    ),
    STATUS_BERKAS_TIDAK_LENGKAP: (
        "Berkas belum lengkap",
        "Berkas pendaftaran Anda belum lengkap. Silakan periksa catatan admin dan lengkapi dokumen.",
        "warning",
    ),
    STATUS_LOLOS_ADMINISTRASI: (
        "Lolos verifikasi administrasi",
        "Selamat! Berkas Anda dinyatakan lengkap dan lolos verifikasi administrasi.",
        "success",
    ),
    STATUS_DALAM_PROSES_SELEKSI: (
        "Masuk proses seleksi",
        "Anda masuk ke tahap seleksi. Silakan periksa jadwal seleksi pada detail pendaftaran.",
        "info",
    ),
    STATUS_LULUS: (
        "Hasil seleksi: LULUS",
        "Selamat! Anda dinyatakan LULUS sebagai asisten dosen.",
        "success",
    ),
    STATUS_TIDAK_LULUS: (
        "Hasil seleksi: Tidak Lulus",
        "Anda dinyatakan tidak lulus pada seleksi asisten dosen ini. Terima kasih atas partisipasi Anda.",
        "danger",
    ),
}

ALLOWED_TRANSITIONS = {
    STATUS_MENUNGGU_VERIFIKASI: {STATUS_BERKAS_TIDAK_LENGKAP, STATUS_LOLOS_ADMINISTRASI},
    STATUS_BERKAS_TIDAK_LENGKAP: {STATUS_MENUNGGU_VERIFIKASI, STATUS_LOLOS_ADMINISTRASI},
    STATUS_LOLOS_ADMINISTRASI: {STATUS_DALAM_PROSES_SELEKSI, STATUS_BERKAS_TIDAK_LENGKAP},
    STATUS_DALAM_PROSES_SELEKSI: {STATUS_LULUS, STATUS_TIDAK_LULUS},
    STATUS_LULUS: set(),
    STATUS_TIDAK_LULUS: set(),
}


class TransitionError(Exception):
    def __init__(self, message="Perubahan status tidak diizinkan."):
        super().__init__(message)
        self.message = message


def transisi_status_valid(lama, baru):
    if lama == baru:
        return True
    return baru in ALLOWED_TRANSITIONS.get(lama, set())


def ubah_status(
    pendaftaran, status_baru, changed_by=None, keterangan=None, notify=True
):
    lama = pendaftaran.status
    if lama == status_baru and not keterangan:
        return False
    if not transisi_status_valid(lama, status_baru):
        raise TransitionError(
            f"Perubahan status dari {STATUS_LABELS.get(lama, lama)} ke {STATUS_LABELS.get(status_baru, status_baru)} tidak diizinkan."
        )
    if (
        lama == STATUS_BERKAS_TIDAK_LENGKAP
        and status_baru == STATUS_LOLOS_ADMINISTRASI
        and not pendaftaran.dokumen_lengkap
    ):
        raise TransitionError(
            "Berkas wajib belum lengkap untuk meloloskan administrasi."
        )
    pendaftaran.status = status_baru
    db.session.add(
        RiwayatStatus(
            pendaftaran_id=pendaftaran.id,
            status_lama=lama,
            status_baru=status_baru,
            keterangan=keterangan,
            changed_by=changed_by.id if changed_by else None,
        )
    )
    if not notify:
        return True
    judul, pesan, tipe = STATUS_PESAN.get(
        status_baru,
        (
            "Status pendaftaran diperbarui",
            f"Status pendaftaran Anda berubah menjadi {STATUS_LABELS.get(status_baru, status_baru)}.",
            "info",
        ),
    )
    if keterangan:
        pesan = f"{pesan} Catatan: {keterangan}"
    user_id = (
        pendaftaran.mahasiswa.user_id
        if pendaftaran.mahasiswa and pendaftaran.mahasiswa.user_id
        else None
    )
    buat_notifikasi(
        user_id,
        judul,
        pesan,
        tipe,
        link=f"/mahasiswa/pendaftaran/{pendaftaran.id}",
    )
    return True


def status_boleh_dinilai(status):
    return status in {
        STATUS_LOLOS_ADMINISTRASI,
        STATUS_DALAM_PROSES_SELEKSI,
        STATUS_LULUS,
        STATUS_TIDAK_LULUS,
    }
