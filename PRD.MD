# PRD - Sistem Informasi Rekrutmen Asisten Dosen (SIRAD)

## 1. Informasi Dokumen

| Field | Nilai |
| --- | --- |
| Nama produk | SIRAD, Sistem Informasi Rekrutmen Asisten Dosen |
| Versi dokumen | 1.0 |
| Status | Dokumen produk berdasarkan implementasi yang sudah berjalan |
| Tanggal | 28 November 2026 |
| Sumber kebenaran | Kode di `frontend/`, `backend/`, `database/schema.sql`, `README.md`, dan `docs/PENGUJIAN.md` |
| Dokumen terkait | `DESIGN.MD`, `README.md`, `docs/PENGUJIAN.md` |

PRD ini mendeskripsikan apa yang benar-benar tersedia di aplikasi, bukan rencana fitur yang belum dibangun. Spesifikasi visual ada di `DESIGN.MD`.

## 2. Ringkasan Eksekutif

SIRAD adalah aplikasi web full-stack untuk mengelola rekrutmen asisten dosen di lingkungan perguruan tinggi. Sistem mencakup publikasi lowongan, registrasi dan pendaftaran mahasiswa, unggah dokumen, verifikasi berkas oleh admin, penjadwalan seleksi, penilaian oleh dosen, penetapan hasil, dan publikasi pengumuman.

Aplikasi berjalan sebagai dua layanan terpisah:

- Frontend React 18 dengan Vite, React Router, Axios, dan Tailwind CSS.
- Backend Flask dengan SQLAlchemy, Alembic, JWT, dan MySQL atau MariaDB.

Tiga peran utama: **Mahasiswa**, **Admin**, dan **Dosen**. Pengunjung tanpa akun dapat mengakses halaman publik.

## 3. Konteks dan Permasalahan

Proses rekrutmen asisten dosen sebelumnya tersebar pada berkas, pesan, dan pertemuan. Masalah yang dirancang untuk diatasi:

- Status pendaftar tidak mudah dipantau oleh mahasiswa.
- Admin tidak memiliki satu tempat untuk mengelola lowongan, berkas, jadwal, dan hasil.
- Dosen tidak memiliki daftar penugasan dan form penilaian yang terpusat.
- Riwayat perubahan status dan keputusan seleksi tidak tercatat rapi.
- Hasil seleksi berisiko tampil sebelum pengumuman resmi dipublikasikan.

## 4. Tujuan dan Non-Tujuan

### Tujuan

- Menyatukan seluruh tahap rekrutmen dalam satu alur yang dapat dilacak.
- Memberikan dashboard dan hak akses yang berbeda untuk setiap peran.
- Menyimpan data penting di MySQL melalui REST API Flask.
- Menjaga kerahasiaan dokumen pendaftar dan hasil seleksi.
- Menyediakan antarmuka yang responsif, konsisten, dan dapat dioperasikan tanpa data dummy.

### Non-Tujuan

- Tidak menyediakan registrasi mandiri untuk Admin atau Dosen. Akun dibuat oleh Admin atau diberikan kampus.
- Tidak menyediakan fitur lupa password atau reset password mandiri pada versi ini.
- Tidak menyediakan pengiriman email, notifikasi push, atau integrasi pesan eksternal.
- Tidak menyediakan lebih dari satu bahasa antarmuka. Seluruh UI berbahasa Indonesia.
- Tidak menyediakan penyimpanan dokumen pada storage publik atau CDN.

## 5. Pengguna dan Peran

| Pengguna | Deskripsi | Akses utama |
| --- | --- | --- |
| Publik | Pengunjung belum login | Landing page, daftar lowongan, detail lowongan, registrasi mahasiswa, login |
| Mahasiswa | Calon asisten dosen | Profil akademik, pendaftaran, dokumen, status, jadwal, hasil setelah publish, notifikasi |
| Admin | Pengelola rekrutmen | Dashboard, lowongan, persyaratan, data mahasiswa dan dosen, verifikasi, seleksi, pengumuman, laporan, users |
| Dosen | Penilai yang ditugaskan | Dashboard tugas, lowongan ditugaskan, detail pendaftar, penilaian, hasil publik |

Aturan peran:

- `ProtectedRoute` membatasi rute dashboard berdasarkan peran.
- Setiap endpoint backend menerapkan otorisasi sesuai peran.
- Dosen hanya melihat pendaftar pada lowongan yang ditugaskan kepadanya.
- Mahasiswa hanya melihat pendaftaran dan dokumen miliknya sendiri.
- Hasil akhir disembunyikan sampai pengumuman terkait dipublikasikan Admin.

## 6. Ruang Lingkup Fitur

### 6.1 Publik

- Landing page dengan hero, konteks sistem, alur enam tahap, lowongan terbaru, tiga peran, FAQ tujuh pertanyaan, kontak bantuan, dan CTA.
- Halaman daftar lowongan dengan filter dan pencarian.
- Halaman detail lowongan beserta persyaratan.
- Registrasi akun mahasiswa dua langkah.
- Login dan halaman unauthorized.

### 6.2 Mahasiswa

- Dashboard ringkasan status pendaftaran dan tahap seleksi.
- Profil akademik: NIM, program studi, fakultas, semester, IPK, nomor HP, alamat.
- Daftar lowongan aktif dan detail lowongan.
- Pendaftaran lowongan, maksimal satu pendaftaran per lowongan.
- Unggah dokumen persyaratan dengan tipe PDF, JPG, JPEG, atau PNG dan batas 5 MB per file.
- Hapus dokumen yang masih dapat diubah.
- Riwayat pendaftaran dan detail pendaftaran.
- Jadwal seleksi dan hasil setelah pengumuman dipublikasikan.
- Notifikasi perubahan status.
- Ubah profil dan ubah password.

### 6.3 Admin

- Dashboard statistik rekrutmen dan grafik.
- CRUD lowongan: kode, judul, deskripsi, program studi, kuota, periode, status draft, aktif, atau ditutup.
- Kelola persyaratan lowongan.
- Tugaskan dosen penilai ke lowongan.
- CRUD data mahasiswa dan dosen.
- Daftar pendaftar dan detail pendaftar.
- Verifikasi berkas menjadi lolos administrasi atau berkas tidak lengkap.
- Perubahan status pendaftaran dan riwayat status.
- CRUD jadwal seleksi.
- CRUD pengumuman dengan status draft atau publikasi.
- Kelola users: aktif atau nonaktif, reset password oleh admin.
- Laporan rekrutmen.
- Notifikasi dan profil.

### 6.4 Dosen

- Dashboard tugas penilaian.
- Daftar lowongan yang ditugaskan.
- Detail lowongan dan daftar pendaftar pada lowongan tersebut.
- Detail pendaftar beserta data akademik dan dokumen yang diizinkan.
- Buat dan ubah penilaian dengan empat kriteria: akademik, komunikasi, teknis, dan sikap.
- Beri rekomendasi: direkomendasikan, dipertimbangkan, atau tidak direkomendasikan.
- Riwayat penilaian dan hasil seleksi yang sudah dipublikasikan.
- Notifikasi dan profil.

## 7. Alur Bisnis dan Status

### 7.1 Alur Utama

1. Admin membuat lowongan beserta periode, kuota, dan persyaratan, lalu mempublikasikannya.
2. Mahasiswa mendaftar atau login, lalu melengkapi profil akademik.
3. Mahasiswa memilih lowongan, mengirim pendaftaran, dan mengunggah dokumen.
4. Admin memeriksa kelengkapan berkas.
5. Admin membuat jadwal seleksi dan menugaskan dosen penilai.
6. Dosen menilai pendaftar pada empat kriteria dan memberi rekomendasi.
7. Admin menetapkan status akhir.
8. Admin mempublikasikan pengumuman.
9. Mahasiswa melihat hasil melalui dashboard.

### 7.2 Status Pendaftaran

| Status | Label UI | Arti |
| --- | --- | --- |
| `menunggu_verifikasi` | Menunggu Verifikasi | Pendaftaran masuk dan belum diperiksa Admin |
| `berkas_tidak_lengkap` | Berkas Tidak Lengkap | Admin meminta mahasiswa melengkapi dokumen |
| `lolos_administrasi` | Lolos Administrasi | Berkas dinyatakan lengkap |
| `dalam_proses_seleksi` | Dalam Proses Seleksi | Jadwal dibuat dan penilaian berjalan |
| `lulus` | Lulus | Status akhir, tampil setelah pengumuman dipublikasikan |
| `tidak_lulus` | Tidak Lulus | Status akhir, tampil setelah pengumuman dipublikasikan |

Setiap perubahan status dicatat pada tabel `riwayat_status`.

### 7.3 Status Lowongan

`draft`, `aktif`, `ditutup`. Hanya lowongan `aktif` dan `ditutup` yang tampil di halaman publik.

## 8. Aturan Bisnis

- Satu mahasiswa hanya boleh mendaftar satu kali per lowongan. Database memiliki constraint unik `uq_pendaftaran_mahasiswa_lowongan`.
- Satu dosen hanya memiliki satu penilaian per pendaftaran. Database memiliki constraint unik `uq_penilaian_pendaftaran_dosen`.
- Form registrasi mengisi fakultas otomatis dari program studi yang didukung; pada pembuatan profil mahasiswa oleh admin, fakultas dapat diisi manual, tidak diisi otomatis, dan tidak wajib sehingga boleh kosong.
- Payload registrasi memakai `nama`, `email`, `password`, `nim`, `program_studi`, `fakultas`, `semester`, `ipk`, `no_hp`, dan `alamat`. Field konfirmasi password tidak dikirim ke API.
- Nilai akhir dan rekomendasi dosen tidak tampil kepada mahasiswa sebelum pengumuman dipublikasikan.
- Email digunakan sebagai identitas unik akun dan disimpan dalam huruf kecil.
- Password disimpan sebagai hash bcrypt.
- Token JWT berlaku delapan jam secara default dan masuk blocklist saat logout.
- File dokumen disimpan di folder privat dan hanya dapat diunduh lewat endpoint yang memeriksa hak akses.
- Semua validasi utama terjadi di server, termasuk format email, nomor telepon, NIM, angka, dan tipe file.

## 9. Requirement Fungsional

| ID | Requirement | Peran |
| --- | --- | --- |
| FR-01 | Sistem menyediakan landing page publik dengan konten dari API untuk lowongan terbaru | Publik |
| FR-02 | Sistem menampilkan daftar dan detail lowongan tanpa login | Publik |
| FR-03 | Mahasiswa dapat registrasi akun dengan data akademik awal | Publik |
| FR-04 | Pengguna dapat login dan logout | Semua |
| FR-05 | Sistem mengarahkan pengguna ke dashboard sesuai peran setelah login | Semua |
| FR-06 | Mahasiswa dapat melihat dan mengubah profil | Mahasiswa |
| FR-07 | Mahasiswa dapat melihat lowongan dan mendaftar | Mahasiswa |
| FR-08 | Mahasiswa dapat mengunggah dan menghapus dokumen pendaftaran | Mahasiswa |
| FR-09 | Mahasiswa dapat melihat riwayat, status, jadwal, dan hasil yang telah dipublikasikan | Mahasiswa |
| FR-10 | Mahasiswa dapat menerima dan menandai notifikasi | Mahasiswa |
| FR-11 | Admin dapat mengelola lowongan, persyaratan, dan penugasan dosen | Admin |
| FR-12 | Admin dapat mengelola data mahasiswa dan dosen | Admin |
| FR-13 | Admin dapat memverifikasi berkas dan mengubah status pendaftaran | Admin |
| FR-14 | Admin dapat mengelola jadwal dan pengumuman | Admin |
| FR-15 | Admin dapat mengelola users, melihat laporan, dan melihat grafik | Admin |
| FR-16 | Dosen dapat melihat tugas dan pendaftar yang ditugaskan | Dosen |
| FR-17 | Dosen dapat membuat, mengubah, dan melihat penilaian | Dosen |
| FR-18 | Dosen dapat melihat hasil yang sudah dipublikasikan | Dosen |
| FR-19 | Semua peran dapat melihat notifikasi dan mengubah profil | Semua |
| FR-20 | Sistem menolak akses ke rute dan endpoint yang tidak sesuai peran | Semua |

## 10. Requirement Non-Fungsional

| ID | Requirement |
| --- | --- |
| NFR-01 | Frontend dapat di-build dengan `npm run build` tanpa error. |
| NFR-02 | Backend berjalan pada Python 3.11 atau lebih baru dengan dependensi di `requirements.txt`. |
| NFR-03 | Database memakai MySQL atau MariaDB dengan charset `utf8mb4` dan engine InnoDB. |
| NFR-04 | Seluruh respons API berbentuk JSON dengan struktur `message` dan `data`. |
| NFR-05 | Error validasi mengembalikan HTTP 422 beserta `errors` per field. |
| NFR-06 | Rahasia tersimpan di `.env` dan tidak masuk repositori. |
| NFR-07 | Password memakai bcrypt, JWT memakai header Bearer, logout mencatat blocklist. |
| NFR-08 | Unggahan dibatasi PDF, JPG, JPEG, PNG dan maksimal 5 MB. |
| NFR-09 | Antarmuka responsif untuk desktop, tablet, dan smartphone. |
| NFR-10 | Halaman mendukung reduced motion, focus ring terlihat, dan target sentuh minimal 44 px. |
| NFR-11 | Dashboard memiliki mode terang dan gelap yang tersimpan di localStorage. |
| NFR-12 | Tidak ada data dummy sebagai pengganti data backend. |
| NFR-13 | Pengujian black box API tercatat di `docs/PENGUJIAN.md`. |

## 11. Peta Halaman dan Rute

| Rute | Halaman | Akses |
| --- | --- | --- |
| `/` | Landing page | Publik |
| `/lowongan` | Daftar lowongan | Publik |
| `/lowongan/:id` | Detail lowongan | Publik |
| `/login` | Login | Publik |
| `/register` | Registrasi mahasiswa | Publik |
| `/unauthorized` | Halaman akses ditolak | Publik |
| `/mahasiswa` | Dashboard mahasiswa | Mahasiswa |
| `/mahasiswa/lowongan` | Lowongan mahasiswa | Mahasiswa |
| `/mahasiswa/lowongan/:id` | Detail lowongan mahasiswa | Mahasiswa |
| `/mahasiswa/pendaftaran` | Riwayat pendaftaran | Mahasiswa |
| `/mahasiswa/pendaftaran/:id` | Detail pendaftaran | Mahasiswa |
| `/mahasiswa/hasil` | Hasil seleksi | Mahasiswa |
| `/mahasiswa/notifikasi` | Notifikasi | Mahasiswa |
| `/mahasiswa/profil` | Profil | Mahasiswa |
| `/admin` | Dashboard admin | Admin |
| `/admin/mahasiswa` | Kelola mahasiswa | Admin |
| `/admin/dosen` | Kelola dosen | Admin |
| `/admin/lowongan` | Kelola lowongan | Admin |
| `/admin/lowongan/:id` | Detail lowongan admin | Admin |
| `/admin/pendaftaran` | Daftar pendaftar | Admin |
| `/admin/pendaftaran/:id` | Detail pendaftar | Admin |
| `/admin/seleksi` | Jadwal seleksi | Admin |
| `/admin/pengumuman` | Pengumuman | Admin |
| `/admin/laporan` | Laporan | Admin |
| `/admin/users` | Kelola users | Admin |
| `/dosen` | Dashboard dosen | Dosen |
| `/dosen/tugas` | Tugas penilaian | Dosen |
| `/dosen/lowongan/:id` | Detail lowongan dosen | Dosen |
| `/dosen/pendaftaran/:id` | Detail pendaftar dosen | Dosen |
| `/dosen/penilaian` | Penilaian | Dosen |
| `/dosen/hasil` | Hasil seleksi | Dosen |
| `*` | Halaman tidak ditemukan | Publik |

Rute notifikasi dan profil juga tersedia di `/admin` dan `/dosen`.

## 12. Ringkasan API

Semua endpoint diawali `/api`. Autentikasi memakai header `Authorization: Bearer <access_token>`.

| Area | Prefix | Endpoint utama |
| --- | --- | --- |
| Autentikasi | `/api/auth` | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /me`, `PUT /password` |
| Publik | `/api/public` | `GET /lowongan`, `GET /lowongan/<id>`, `GET /pengumuman`, `GET /statistik`, `GET /program-studi` |
| Mahasiswa | `/api/mahasiswa` | `GET /dashboard`, `GET /profil`, `PUT /profil`, `GET /lowongan`, `POST /pendaftaran`, `GET /pendaftaran`, `GET /pendaftaran/<id>`, `POST /pendaftaran/<id>/dokumen`, `DELETE /dokumen/<id>`, `GET /hasil` |
| Admin | `/api/admin` | `GET /dashboard`, CRUD mahasiswa, dosen, lowongan, persyaratan, seleksi, pengumuman; `PUT /pendaftaran/<id>/verifikasi`, `PUT /pendaftaran/<id>/status`, `GET /users`, `PUT /users/<id>/status`, `PUT /users/<id>/password`, `GET /laporan` |
| Dosen | `/api/dosen` | `GET /dashboard`, `GET /lowongan`, `GET /lowongan/<id>`, `GET /pendaftaran/<id>`, `POST /penilaian`, `PUT /penilaian/<id>`, `GET /penilaian`, `GET /hasil` |
| Notifikasi | `/api/notifikasi` | `GET /api/notifikasi`, `PUT /<id>/read`, `PUT /read-all`, `DELETE /<id>` |
| Berkas privat | `/api/files` | `GET /dokumen/<id>` |

Daftar lengkap endpoint ada pada file `backend/app/routes/`.

## 13. Model Data

Tabel utama di `database/schema.sql`:

| Tabel | Fungsi |
| --- | --- |
| `users` | Identitas, email, hash password, peran, status aktif |
| `mahasiswa` | Data akademik mahasiswa, relasi one-to-one ke users |
| `dosen` | Data dosen, relasi one-to-one ke users |
| `lowongan` | Lowongan, kuota, periode, status |
| `lowongan_dosen` | Relasi many-to-many lowongan dan dosen penilai |
| `persyaratan` | Daftar dokumen wajib per lowongan |
| `pendaftaran` | Pendaftaran mahasiswa ke lowongan, status saat ini |
| `dokumen` | File unggahan mahasiswa terkait pendaftaran dan persyaratan |
| `seleksi` | Jadwal seleksi per pendaftaran atau lowongan |
| `penilaian` | Nilai dosen dan rekomendasi per pendaftar |
| `pengumuman` | Pengumuman hasil, status draft atau published |
| `notifikasi` | Pesan perubahan status untuk pengguna |
| `riwayat_status` | Audit trail perubahan status pendaftaran |
| `token_blocklist` | Token JWT yang dicabut saat logout |
| `alembic_version` | Versi migrasi skema |

Relasi menggunakan primary key integer, foreign key, index pada kolom pencarian, dan constraint unik pada pasangan yang tidak boleh ganda.

## 14. Konten dan Bahasa

- Seluruh antarmuka memakai bahasa Indonesia. `frontend/index.html` menetapkan `lang="id"`.
- Istilah serapan yang tetap dipakai: Email, Password, Dashboard, SIRAD, Admin, Dosen, Mahasiswa.
- Kontak pendaftaran memakai `Bagian Akademik`, `Gedung Rektorat, Lantai 2`, `akademik@kampus.ac.id`, dan `(022) 123-4567`.
- Tidak ada sistem i18n, file terjemahan, atau pengalih bahasa.

## 15. Akun Demo dan Seed

Seed membuat akun berikut untuk pengujian lokal:

| Peran | Email | Password |
| --- | --- | --- |
| Admin | `admin@kampus.ac.id` | `Admin123!` |
| Dosen | `budi@kampus.ac.id` | `Dosen123!` |
| Dosen | `sari@kampus.ac.id` | `Dosen123!` |
| Mahasiswa | `mahasiswa@kampus.ac.id` | `Mhs123!` |
| Mahasiswa | `rina@kampus.ac.id` | `Mhs123!` |

Seed juga membuat lowongan `AD-2026-001` dan `AD-2026-002`. Password demo wajib diganti sebelum dipakai di lingkungan nyata.

## 16. Kriteria Penerimaan

- Setiap tombol dan form pada rute di atas memiliki fungsi nyata terhadap API.
- Registrasi, login, logout, dan redirect peran berjalan.
- Mahasiswa tidak dapat mendaftar dua kali pada lowongan yang sama.
- Dokumen tersimpan privat dan hanya dapat diakses oleh pihak berwenang.
- Admin dapat mengubah status pendaftar dan riwayat statusnya tercatat.
- Dosen hanya menilai pendaftar pada lowongan yang ditugaskan.
- Hasil akhir tidak tampil sebelum Admin mempublikasikan pengumuman.
- Validasi frontend dan backend menghasilkan pesan yang jelas.
- Tampilan tidak rusak pada 1440x900, 1366x768, dan 375 px lebar.
- `npm run build` berhasil dan pengujian di `docs/PENGUJIAN.md` lolos.

## 17. Batasan dan Pengembangan Lanjutan

- Belum ada lupa password atau reset password mandiri.
- Belum ada pengiriman email; notifikasi hanya tersimpan di dalam aplikasi.
- Belum ada unggah banyak file sekaligus.
- Belum ada ekspor laporan ke format file.
- Belum ada dukungan multi bahasa.
- Belum ada penyimpanan dokumen berbasis objek storage.

Items di atas bukan bagian dari ruang lingkup versi ini dan perlu PRD terpisah jika dikerjakan.

## 18. Referensi

- `README.md`: instalasi, konfigurasi, dan ringkasan API.
- `DESIGN.MD`: sistem desain, komponen, dan perilaku visual.
- `docs/PENGUJIAN.md`: hasil black box testing dan verifikasi antarmuka.
- `database/schema.sql`: struktur database lengkap.
- `frontend/src/routes/AppRoutes.jsx`: peta rute final.
- `backend/app/routes/`: implementasi endpoint final.
