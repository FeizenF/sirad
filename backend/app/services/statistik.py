"""Read-only aggregate queries for dashboards and reports."""

from datetime import date

from sqlalchemy import func

from app.models import (
    Dosen,
    Lowongan,
    LowonganDosen,
    Mahasiswa,
    Notifikasi,
    Pendaftaran,
    Penilaian,
    Pengumuman,
    STATUS_AKTIF,
    STATUS_LULUS,
    STATUS_LABELS,
    STATUS_MENUNGGU_VERIFIKASI,
    STATUS_BERKAS_TIDAK_LENGKAP,
    STATUS_LOLOS_ADMINISTRASI,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_TIDAK_LULUS,
    utcnow,
)
from extensions import db


def status_distribution(items):
    counts = {status: 0 for status in STATUS_LABELS}
    for status in items:
        if status in counts:
            counts[status] += 1
    return [
        {"status": status, "label": STATUS_LABELS[status], "jumlah": jumlah}
        for status, jumlah in counts.items()
    ]


def admin_dashboard():
    today = utcnow().date()
    total_mahasiswa = Mahasiswa.query.count()
    total_dosen = Dosen.query.count()
    lowongan_aktif = Lowongan.query.filter(
        Lowongan.status == STATUS_AKTIF,
        Lowongan.periode_mulai <= today,
        Lowongan.periode_selesai >= today,
    ).count()
    total_pendaftar = Pendaftaran.query.count()
    status_counts = dict(
        db.session.query(Pendaftaran.status, func.count(Pendaftaran.id))
        .group_by(Pendaftaran.status)
        .all()
    )
    lulus = status_counts.get(STATUS_LULUS, 0)

    pendaftar_bulan_ini = (
        db.session.query(func.count(Pendaftaran.id))
        .filter(
            func.year(Pendaftaran.tanggal_daftar) == today.year,
            func.month(Pendaftaran.tanggal_daftar) == today.month,
        )
        .scalar()
        or 0
    )

    recent = (
        Pendaftaran.query.order_by(Pendaftaran.tanggal_daftar.desc()).limit(6).all()
    )
    lowongan = (
        Lowongan.query.order_by(Lowongan.created_at.desc()).limit(6).all()
    )

    bulanan = []
    for i in range(5, -1, -1):
        bulan = today.month - i
        tahun = today.year
        while bulan <= 0:
            bulan += 12
            tahun -= 1
        jumlah = (
            db.session.query(func.count(Pendaftaran.id))
            .filter(
                func.year(Pendaftaran.tanggal_daftar) == tahun,
                func.month(Pendaftaran.tanggal_daftar) == bulan,
            )
            .scalar()
            or 0
        )
        bulanan.append(
            {
                "label": date(tahun, bulan, 1).strftime("%b %Y"),
                "jumlah": jumlah,
            }
        )

    return {
        "ringkasan": {
            "total_mahasiswa": total_mahasiswa,
            "total_dosen": total_dosen,
            "lowongan_aktif": lowongan_aktif,
            "total_pendaftar": total_pendaftar,
            "total_lulus": lulus,
            "pendaftar_bulan_ini": pendaftar_bulan_ini,
        },
        "status_distribution": status_distribution(
            [
                s
                for s, j in status_counts.items()
                for _ in range(j)
            ]
        ),
        "recent_pendaftaran": [p.to_dict() for p in recent],
        "lowongan_terbaru": [l.to_dict(with_stats=True) for l in lowongan],
        "pendaftar_bulanan": bulanan,
        "notifikasi_belum_dibaca": Notifikasi.query.filter_by(
            is_read=False
        ).count(),
    }


def mahasiswa_dashboard(mahasiswa):
    today = utcnow().date()
    lowongan_aktif = Lowongan.query.filter(
        Lowongan.status == STATUS_AKTIF,
        Lowongan.periode_mulai <= today,
        Lowongan.periode_selesai >= today,
    ).count()
    pendaftaran = mahasiswa.pendaftaran
    status_counts = {status: 0 for status in STATUS_LABELS}
    for p in pendaftaran:
        status_counts[p.status] = status_counts.get(p.status, 0) + 1

    pengumuman = (
        Pengumuman.query.filter_by(is_published=True)
        .order_by(Pengumuman.published_at.desc())
        .limit(5)
        .all()
    )
    return {
        "ringkasan": {
            "lowongan_aktif": lowongan_aktif,
            "total_pendaftaran": len(pendaftaran),
            "sedang_diproses": sum(
                status_counts.get(status, 0)
                for status in (
                    STATUS_MENUNGGU_VERIFIKASI,
                    STATUS_BERKAS_TIDAK_LENGKAP,
                    STATUS_LOLOS_ADMINISTRASI,
                    STATUS_DALAM_PROSES_SELEKSI,
                )
            ),
            "lulus": status_counts.get(STATUS_LULUS, 0),
            "notifikasi_belum_dibaca": Notifikasi.query.filter_by(
                user_id=mahasiswa.user_id, is_read=False
            ).count(),
        },
        "status_distribution": [
            {
                "status": status,
                "label": STATUS_LABELS[status],
                "jumlah": status_counts.get(status, 0),
            }
            for status in STATUS_LABELS
        ],
        "pendaftaran_terbaru": [p.to_dict() for p in pendaftaran[:5]],
        "pengumuman_terbaru": [p.to_dict() for p in pengumuman],
    }


def dosen_dashboard(dosen):
    penugasan = LowonganDosen.query.filter_by(dosen_id=dosen.id).all()
    lowongan_ids = [p.lowongan_id for p in penugasan]

    pendaftar = []
    if lowongan_ids:
        pendaftar = (
            Pendaftaran.query.filter(
                Pendaftaran.lowongan_id.in_(lowongan_ids),
                Pendaftaran.status.in_(
                    [
                        STATUS_LOLOS_ADMINISTRASI,
                        STATUS_DALAM_PROSES_SELEKSI,
                        STATUS_LULUS,
                        STATUS_TIDAK_LULUS,
                    ]
                ),
            )
            .order_by(Pendaftaran.tanggal_daftar.desc())
            .all()
        )

    dinilai_ids = {
        p.pendaftaran_id for p in Penilaian.query.filter_by(dosen_id=dosen.id).all()
    }
    belum_dinilai = [p for p in pendaftar if p.id not in dinilai_ids]
    penilaian = Penilaian.query.filter_by(dosen_id=dosen.id).all()
    rata_rata = (
        round(sum(float(p.rata_rata) for p in penilaian) / len(penilaian), 2)
        if penilaian
        else None
    )

    return {
        "ringkasan": {
            "lowongan_ditugaskan": len(penugasan),
            "calon_asisten": len(pendaftar),
            "sudah_dinilai": len(dinilai_ids),
            "belum_dinilai": len(belum_dinilai),
            "rata_rata_nilai": rata_rata,
            "notifikasi_belum_dibaca": Notifikasi.query.filter_by(
                user_id=dosen.user_id, is_read=False
            ).count(),
        },
        "penugasan": [
            {
                **p.lowongan.to_dict(with_stats=True),
                "jumlah_calon": Pendaftaran.query.filter_by(
                    lowongan_id=p.lowongan_id
                ).count(),
            }
            for p in penugasan
            if p.lowongan
        ],
        "pendaftar_terbaru": [p.to_dict() for p in belum_dinilai[:6]],
    }


def laporan_rekrutmen(lowongan_id=None):
    query = Lowongan.query
    if lowongan_id:
        query = query.filter_by(id=lowongan_id)
    lowongan_list = query.order_by(Lowongan.created_at.desc()).all()

    per_lowongan = []
    total = 0
    total_lulus = 0
    for lowongan in lowongan_list:
        pendaftar = lowongan.pendaftaran
        total += len(pendaftar)
        lulus = sum(1 for p in pendaftar if p.status == STATUS_LULUS)
        total_lulus += lulus
        nilai = [
            float(p.rata_rata_nilai)
            for p in pendaftar
            if p.rata_rata_nilai is not None
        ]
        status_counts = {status: 0 for status in STATUS_LABELS}
        for p in pendaftar:
            status_counts[p.status] = status_counts.get(p.status, 0) + 1
        per_lowongan.append(
            {
                "id": lowongan.id,
                "judul": lowongan.judul,
                "kode_lowongan": lowongan.kode_lowongan,
                "program_studi": lowongan.program_studi,
                "kuota": lowongan.kuota,
                "status": lowongan.status,
                "jumlah_pendaftar": len(pendaftar),
                "jumlah_lulus": lulus,
                "jumlah_tidak_lulus": status_counts.get(STATUS_TIDAK_LULUS, 0),
                "rata_rata_nilai": round(sum(nilai) / len(nilai), 2) if nilai else None,
                "status_distribution": [
                    {
                        "status": status,
                        "label": STATUS_LABELS[status],
                        "jumlah": status_counts[status],
                    }
                    for status in STATUS_LABELS
                ],
            }
        )

    lulus_list = (
        Pendaftaran.query.join(Lowongan)
        .filter(Pendaftaran.status == STATUS_LULUS)
        .order_by(Lowongan.judul, Pendaftaran.mahasiswa_id)
        .all()
    )
    if lowongan_id:
        lulus_list = [p for p in lulus_list if p.lowongan_id == int(lowongan_id)]

    nilai_semua = Penilaian.query.all()
    return {
        "ringkasan": {
            "total_lowongan": len(lowongan_list),
            "total_pendaftar": total,
            "total_lulus": total_lulus,
            "total_penilaian": len(nilai_semua),
            "rata_rata_nilai": round(
                sum(float(n.rata_rata) for n in nilai_semua) / len(nilai_semua), 2
            )
            if nilai_semua
            else None,
        },
        "per_lowongan": per_lowongan,
        "pelamar_lulus": [
            {
                **p.to_dict(),
                "nilai": p.rata_rata_nilai,
            }
            for p in lulus_list
        ],
    }
