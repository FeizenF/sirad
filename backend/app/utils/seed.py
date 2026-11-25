from datetime import date

from app.models import (
    Dosen,
    Lowongan,
    LowonganDosen,
    Mahasiswa,
    Persyaratan,
    STATUS_AKTIF,
    User,
)
from extensions import db


def _user(nama, email, password, role):
    user = User.query.filter_by(email=email).first()
    if user:
        return user, False
    user = User(nama=nama, email=email, role=role, is_active=True)
    user.set_password(password)
    db.session.add(user)
    db.session.flush()
    return user, True


def seed_data(app=None):
    """Create initial accounts and sample vacancies once."""
    created = []

    admin, baru = _user("Administrator Sistem", "admin@kampus.ac.id", "Admin123!", "admin")
    if baru:
        created.append("admin@kampus.ac.id / Admin123!")

    dosen1_user, baru = _user("Dr. Budi Santoso, M.Kom.", "budi@kampus.ac.id", "Dosen123!", "dosen")
    if baru:
        created.append("budi@kampus.ac.id / Dosen123!")
    dosen1 = Dosen.query.filter_by(user_id=dosen1_user.id).first()
    if not dosen1:
        dosen1 = Dosen(
            user_id=dosen1_user.id,
            nidn="0123456789",
            program_studi="Informatika",
            jabatan_fungsional="Lektor",
            no_hp="081234567890",
        )
        db.session.add(dosen1)
        db.session.flush()

    dosen2_user, baru = _user("Sari Wulandari, S.Kom., M.T.", "sari@kampus.ac.id", "Dosen123!", "dosen")
    if baru:
        created.append("sari@kampus.ac.id / Dosen123!")
    dosen2 = Dosen.query.filter_by(user_id=dosen2_user.id).first()
    if not dosen2:
        dosen2 = Dosen(
            user_id=dosen2_user.id,
            nidn="9876543210",
            program_studi="Sistem Informasi",
            jabatan_fungsional="Asisten Ahli",
            no_hp="081298765432",
        )
        db.session.add(dosen2)
        db.session.flush()

    mhs1_user, baru = _user("Andi Pratama", "mahasiswa@kampus.ac.id", "Mhs123!", "mahasiswa")
    if baru:
        created.append("mahasiswa@kampus.ac.id / Mhs123!")
    mhs1 = Mahasiswa.query.filter_by(user_id=mhs1_user.id).first()
    if not mhs1:
        mhs1 = Mahasiswa(
            user_id=mhs1_user.id,
            nim="20210001",
            program_studi="Informatika",
            fakultas="Fakultas Teknik",
            semester=6,
            ipk=3.75,
            no_hp="081212345678",
            alamat="Jl. Kampus Raya No. 1, Bandung",
        )
        db.session.add(mhs1)
        db.session.flush()

    mhs2_user, baru = _user("Rina Maharani", "rina@kampus.ac.id", "Mhs123!", "mahasiswa")
    if baru:
        created.append("rina@kampus.ac.id / Mhs123!")
    mhs2 = Mahasiswa.query.filter_by(user_id=mhs2_user.id).first()
    if not mhs2:
        mhs2 = Mahasiswa(
            user_id=mhs2_user.id,
            nim="20210002",
            program_studi="Sistem Informasi",
            fakultas="Fakultas Teknik",
            semester=4,
            ipk=3.62,
            no_hp="081223456789",
            alamat="Jl. Merdeka No. 10, Bandung",
        )
        db.session.add(mhs2)
        db.session.flush()

    if Lowongan.query.count() == 0:
        lowongan1 = Lowongan(
            kode_lowongan="AD-2026-001",
            judul="Asisten Dosen Struktur Data",
            deskripsi=(
                "Dibutuhkan asisten dosen untuk mata kuliah Struktur Data. "
                "Tugas meliputi pendampingan praktikum, pemeriksaan tugas, dan "
                "konsultasi mahasiswa. Kandidat diharapkan menguasai C/C++ atau Java "
                "serta memiliki kemampuan komunikasi yang baik."
            ),
            program_studi="Informatika",
            kuota=3,
            periode_mulai=date(2026, 11, 1),
            periode_selesai=date(2026, 12, 15),
            status=STATUS_AKTIF,
            created_by=admin.id,
        )
        db.session.add(lowongan1)
        db.session.flush()
        for nama, deskripsi, wajib in (
            ("CV", "Curriculum Vitae terbaru dalam format PDF.", True),
            ("KHS", "Kartu Hasil Studi semester terakhir.", True),
            ("Transkrip Nilai", "Transkrip nilai akademik sementara.", True),
            (
                "Surat Pernyataan",
                "Surat pernyataan bersedia menjadi asisten dosen dan tidak sedang menerima beasiswa lain.",
                True,
            ),
        ):
            db.session.add(
                Persyaratan(
                    lowongan_id=lowongan1.id,
                    nama=nama,
                    deskripsi=deskripsi,
                    wajib=wajib,
                )
            )
        db.session.add(
            LowonganDosen(lowongan_id=lowongan1.id, dosen_id=dosen1.id)
        )
        db.session.add(
            LowonganDosen(lowongan_id=lowongan1.id, dosen_id=dosen2.id)
        )

        lowongan2 = Lowongan(
            kode_lowongan="AD-2026-002",
            judul="Asisten Dosen Basis Data",
            deskripsi=(
                "Asisten dosen untuk mata kuliah Basis Data. Bertanggung jawab "
                "mendampingi praktikum SQL, membantu penyusunan studi kasus, dan "
                "melakukan penilaian tugas mahasiswa."
            ),
            program_studi="Sistem Informasi",
            kuota=2,
            periode_mulai=date(2026, 11, 10),
            periode_selesai=date(2026, 12, 20),
            status=STATUS_AKTIF,
            created_by=admin.id,
        )
        db.session.add(lowongan2)
        db.session.flush()
        for nama, deskripsi, wajib in (
            ("CV", "Curriculum Vitae terbaru.", True),
            ("KHS", "Kartu Hasil Studi semester terakhir.", True),
            (
                "Sertifikat Pendukung",
                "Sertifikat pelatihan atau kompetensi (opsional).",
                False,
            ),
        ):
            db.session.add(
                Persyaratan(
                    lowongan_id=lowongan2.id,
                    nama=nama,
                    deskripsi=deskripsi,
                    wajib=wajib,
                )
            )
        db.session.add(
            LowonganDosen(lowongan_id=lowongan2.id, dosen_id=dosen2.id)
        )

    db.session.commit()

    if created:
        print("Akun awal berhasil dibuat:")
        for item in created:
            print(f"  - {item}")
    else:
        print("Akun awal sudah tersedia, tidak ada duplikasi data.")
    print("Seed selesai. Lowongan demo siap digunakan.")
