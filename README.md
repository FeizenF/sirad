# Sistem Informasi Rekrutmen Asisten Dosen (SIRAD)

Aplikasi web full-stack untuk mengelola rekrutmen asisten dosen: publikasi
lowongan, pendaftaran mahasiswa, unggah dokumen, verifikasi berkas oleh admin,
penjadwalan seleksi, penilaian oleh dosen, penetapan hasil, hingga publikasi
pengumuman.

Proyek ini terdiri dari **frontend React** dan **backend Flask** yang
terhubung ke **MySQL/MariaDB**, dengan tiga peran pengguna: **Mahasiswa**,
**Admin**, dan **Dosen**.

## Fitur Utama

### Publik
- Landing page berisi informasi, statistik, lowongan aktif, dan pengumuman.
- Daftar lowongan dan detail lowongan tanpa perlu login.
- Registrasi akun mahasiswa.

### Mahasiswa
- Dashboard ringkasan status pendaftaran.
- Melengkapi profil akademik (NIM, program studi, semester, IPK, kontak).
- Melihat lowongan aktif dan mendaftar.
- Mengunggah dokumen persyaratan (PDF/JPG/PNG, maksimal 5 MB).
- Memantau status: Menunggu Verifikasi, Berkas Tidak Lengkap, Lolos
  Administrasi, Dalam Proses Seleksi, Lulus, Tidak Lulus.
- Melihat jadwal seleksi dan hasil akhir setelah pengumuman dipublikasikan.
- Notifikasi perubahan status dan pembaruan profil/password.

### Admin
- Dashboard statistik rekrutmen.
- CRUD lowongan, persyaratan, dan penugasan dosen penilai.
- CRUD data mahasiswa dan dosen.
- Verifikasi berkas pendaftaran (lolos / berkas tidak lengkap).
- Penjadwalan seleksi dan penetapan status akhir.
- Pengelolaan pengumuman (draft/publikasi).
- Pengelolaan pengguna, reset password, aktif/nonaktif akun.
- Laporan rekrutmen dan ekspor data.

### Dosen
- Dashboard tugas penilaian.
- Daftar lowongan yang ditugaskan beserta pendaftarnya.
- Melihat dokumen pendaftar yang ditugaskan.
- Memberi dan memperbarui penilaian (akademik, komunikasi, teknis, sikap)
  serta rekomendasi.
- Melihat hasil seleksi yang telah dipublikasikan.

## Teknologi

| Lapisan | Teknologi |
| --- | --- |
| Frontend | React 18, Vite 6, Tailwind CSS 3, React Router 7, Axios, Lucide React |
| Backend | Python 3.14, Flask 3.1, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended, Flask-CORS |
| Database | MySQL / MariaDB (InnoDB, utf8mb4) |
| Autentikasi | JWT (Bearer token) + blocklist token saat logout |
| Password | bcrypt |
| Migrasi | Alembic (Flask-Migrate) |

## Struktur Proyek

```
.
├── backend/
│   ├── app/
│   │   ├── models/        # Model SQLAlchemy
│   │   ├── routes/        # Endpoint REST per peran
│   │   ├── services/      # Logika bisnis & statistik
│   │   └── utils/         # Validator, keamanan, seed
│   ├── migrations/        # Migrasi Alembic
│   ├── tests/             # Black box test (HTTP)
│   ├── uploads/           # Dokumen privat (tidak diakses langsung)
│   ├── config.py
│   ├── extensions.py
│   ├── run.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/    # Komponen UI (card, tabel, modal, badge, dll.)
│   │   ├── contexts/      # Auth & toast
│   │   ├── layouts/       # Layout publik & dashboard
│   │   ├── pages/         # Halaman per peran
│   │   ├── routes/        # Peta rute & proteksi peran
│   │   └── services/      # Klien API
│   ├── package.json
│   └── vite.config.js
├── database/
│   └── schema.sql         # Skema database (struktur tabel)
├── docs/
│   ├── PENGUJIAN.md                  # Dokumentasi pengujian black box
│   ├── DEPLOYMENT.md                 # Panduan deployment portfolio
│   └── LEGACY-ANNOUNCEMENT-TRIAGE.md # Triage manual migration is_hasil lama
└── README.md
```

## Prasyarat

- Python 3.11 atau lebih baru.
- Node.js 18 atau lebih baru dan npm.
- MySQL 8 atau MariaDB 10.4+ (contoh: XAMPP).
- Web browser modern.

## Instalasi dan Menjalankan

### 1. Siapkan Database

Jalankan MySQL/MariaDB, lalu buat database:

```sql
CREATE DATABASE rekrutmen_asisten_dosen
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Alternatif: impor struktur dari `database/schema.sql` melalui phpMyAdmin
atau `mysql -u root -p < database/schema.sql`.

### 2. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Salin konfigurasi dan sesuaikan kredensial database
Copy-Item .env.example .env

# Buat tabel dan data awal
$env:FLASK_APP = "run.py"
.\.venv\Scripts\flask.exe db upgrade
.\.venv\Scripts\flask.exe seed

# Jalankan server (http://127.0.0.1:5000)
.\.venv\Scripts\python.exe run.py
```

Pada sistem Unix, aktifkan venv dengan `source .venv/bin/activate`.

Konfigurasi penting di `backend/.env`:

| Variabel | Keterangan |
| --- | --- |
| `APP_ENV`, `FLASK_DEBUG` | `APP_ENV=production` memblokir startup dengan kunci placeholder; debug default mati dan hanya aktif dengan `FLASK_DEBUG=1` |
| `SERVER_HOST`, `SERVER_PORT` | Host dan port saat menjalankan `python run.py` |
| `SECRET_KEY`, `JWT_SECRET_KEY` | Kunci rahasia; di produksi keduanya wajib kuat dan `JWT_SECRET_KEY` wajib ditentukan eksplisit |
| `JWT_ACCESS_TOKEN_HOURS` | Masa berlaku token (default 8 jam) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Koneksi database |
| `CORS_ORIGINS` | Origin frontend yang diizinkan |
| `MAX_CONTENT_LENGTH_MB` | Batas ukuran unggahan (default 5 MB) |
| `UPLOAD_FOLDER` | Folder penyimpanan dokumen privat |
| `CSP_HEADER` | CSP header API (default aman untuk API); CSP HTML SPA diset di reverse proxy |
| `ENABLE_HSTS` | Set `true` setelah HTTPS aktif |

### 3. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`. Vite mem-proxy `/api` ke
`http://127.0.0.1:5000`, sehingga backend harus berjalan lebih dulu.

Untuk build produksi:

```powershell
npm run build
npm run preview
```

## Akun Demo (Hasil Seed)

| Peran | Email | Password |
| --- | --- | --- |
| Admin | `admin@kampus.ac.id` | `Admin123!` |
| Dosen | `budi@kampus.ac.id` | `Dosen123!` |
| Dosen | `sari@kampus.ac.id` | `Dosen123!` |
| Mahasiswa | `mahasiswa@kampus.ac.id` | `Mhs123!` |
| Mahasiswa | `rina@kampus.ac.id` | `Mhs123!` |

Data seed juga membuat dua lowongan aktif:

- `AD-2026-001` — Asisten Dosen Struktur Data (dosen: Budi dan Sari).
- `AD-2026-002` — Asisten Dosen Basis Data (dosen: Sari saja).

> Ganti seluruh password akun demo sebelum digunakan di lingkungan nyata.

## Alur Status Pendaftaran

```
Menunggu Verifikasi
   ├─ Berkas Tidak Lengkap ──► (mahasiswa melengkapi berkas)
   └─ Lolos Administrasi
          └─ Dalam Proses Seleksi
                 ├─ Lulus
                 └─ Tidak Lulus
```

Status akhir (`Lulus` / `Tidak Lulus`) baru ditampilkan kepada mahasiswa
setelah pengumuman terkait dipublikasikan oleh admin.

## Ringkasan API

Semua endpoint mengembalikan JSON dengan bentuk `{ "message": ..., "data": ... }`.
Error validasi mengembalikan HTTP `422` beserta `errors` per field.

| Area | Prefix | Contoh Endpoint |
| --- | --- | --- |
| Autentikasi | `/api/auth` | `POST /register`, `POST /login`, `POST /logout`, `GET /me` |
| Publik | `/api/public` | `GET /lowongan`, `GET /pengumuman`, `GET /statistik` |
| Mahasiswa | `/api/mahasiswa` | `GET /dashboard`, `POST /pendaftaran`, `POST /pendaftaran/<id>/dokumen` |
| Admin | `/api/admin` | `GET /dashboard`, `POST /lowongan`, `PUT /pendaftaran/<id>/verifikasi`, `PUT /pengumuman/<id>/publish` |
| Dosen | `/api/dosen` | `GET /lowongan`, `GET /pendaftaran/<id>`, `POST /penilaian`, `PUT /penilaian/<id>` |
| Notifikasi | `/api/notifikasi` | `GET /`, `PUT /<id>/read`, `PUT /read-all` |
| Berkas privat | `/api/files` | `GET /dokumen/<id>` (wajib token dan otorisasi peran) |

Autentikasi menggunakan header:

```
Authorization: Bearer <access_token>
```

## Keamanan

- Password disimpan sebagai hash bcrypt.
- JWT memiliki masa berlaku, token logout masuk blocklist database, dan `token_version` memvalidasi token lama setelah reset password/deaktivasi.
- Otorisasi berbasis peran diterapkan di setiap endpoint (RBAC).
- Validasi input dilakukan di server, bukan hanya di frontend.
- Dokumen disimpan di luar folder publik dan hanya dapat diunduh melalui endpoint yang memeriksa kepemilikan/peran.
- Unggahan dibatasi tipe file (PDF/JPG/JPEG/PNG), validasi signature konten, dan ukuran (5 MB).
- Rahasia disimpan di `.env` dan tidak dimasukkan ke repositori.
- Respons error tidak membocorkan detail internal; header keamanan (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP API) dikirim.
- Rate limiter auth in-memory, single-process; cukup untuk 1 instance portfolio (lihat `docs/DEPLOYMENT.md`).

## Pengujian

- **Black box E2E**: `backend/tests/blackbox_test.py` (72 skenario HTTP API). Langkah lengkap: [`docs/PENGUJIAN.md`](docs/PENGUJIAN.md).
- **Unit/integration backend**: `python -m unittest discover -s tests -p "test_*.py" -v` (41 test, SQLite in-memory).
- **Frontend build**: `cd frontend && npm run build`.

Status verifikasi terakhir yang dijalankan pada sesi ini: **blackbox 72/72 PASS** (MySQL test DB) dan **unit backend 41/41 PASS**.

## Lisensi

Proyek ini dibuat untuk keperluan akademik.
