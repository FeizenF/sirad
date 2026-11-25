"""Application status transition rules and side effects."""

from app.models import (
    RiwayatStatus,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LABELS,
    STATUS_LULUS,
    STATUS_TIDAK_LULUS,
)
from app.services.notifikasi import buat_notifikasi
from extensions import db

STATUS_PESAN = {
    "menunggu_verifikasi": (
        "Pendaftaran diterima",
        "Pendaftaran Anda telah diterima dan sedang menunggu verifikasi berkas oleh admin.",
        "info",
    ),
    "berkas_tidak_lengkap": (
        "Berkas belum lengkap",
        "Berkas pendaftaran Anda belum lengkap. Silakan periksa catatan admin dan lengkapi dokumen.",
        "warning",
    ),
    "lolos_administrasi": (
        "Lolos verifikasi administrasi",
        "Selamat! Berkas Anda dinyatakan lengkap dan lolos verifikasi administrasi.",
        "success",
    ),
    "dalam_proses_seleksi": (
        "Masuk proses seleksi",
        "Anda masuk ke tahap seleksi. Silakan periksa jadwal seleksi pada detail pendaftaran.",
        "info",
    ),
    "lulus": (
        "Hasil seleksi: LULUS",
        "Selamat! Anda dinyatakan LULUS sebagai asisten dosen.",
        "success",
    ),
    "tidak_lulus": (
        "Hasil seleksi: Tidak Lulus",
        "Anda dinyatakan tidak lulus pada seleksi asisten dosen ini. Terima kasih atas partisipasi Anda.",
        "danger",
    ),
}


def ubah_status(
    pendaftaran, status_baru, changed_by=None, keterangan=None, notify=True
):
    lama = pendaftaran.status
    if lama == status_baru and not keterangan:
        return False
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
        "lolos_administrasi",
        STATUS_DALAM_PROSES_SELEKSI,
        STATUS_LULUS,
        STATUS_TIDAK_LULUS,
    }
