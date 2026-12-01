# PROPOSAL PENGEMBANGAN SISTEM INFORMASI REKRUTMEN ASISTEN DOSEN (SIRAD)

## BAB I — PENDAHULUAN

### 1.1 Latar Belakang

Rekrutmen asisten dosen merupakan kegiatan akademik yang dilakukan secara periodik untuk mendukung pelaksanaan kegiatan perkuliahan, praktikum, dan pendampingan mahasiswa. Proses ini melibatkan beberapa pihak, antara lain mahasiswa sebagai pelamar, admin/program studi sebagai pengelola seleksi, dan dosen sebagai penilai. Kegiatan rekrutmen mencakup publikasi lowongan, pendaftaran, pengumpulan berkas, verifikasi administrasi, penjadwalan seleksi, penilaian, penetapan hasil, hingga pengumuman.

Pada praktiknya, pengelolaan rekrutmen asisten dosen yang masih dilakukan secara manual atau tersebar di beberapa media (formulir daring umum, pesan instan, spreadsheet, dan dokumen terpisah) berpotensi menimbulkan berbagai kendala. Kendala tersebut meliputi data pendaftar yang tidak terpusat, kesulitan melacak status pendaftaran, risiko kehilangan atau duplikasi dokumen, keterlambatan informasi jadwal dan hasil, serta keterbatasan kontrol akses terhadap data pendaftar dan berkas pribadi.

Kondisi tersebut menunjukkan kebutuhan akan sistem informasi yang mampu mengelola proses rekrutmen secara terintegrasi, terstruktur, dan aman. Sistem informasi rekrutmen asisten dosen diharapkan dapat menjadi media resmi untuk publikasi lowongan, pendaftaran mahasiswa, pengelolaan dokumen, verifikasi administrasi, penilaian oleh dosen, penetapan hasil oleh admin, dan penyampaian pengumuman kepada pihak terkait.

Berdasarkan kebutuhan tersebut, dikembangkan **Sistem Informasi Rekrutmen Asisten Dosen (SIRAD)** berbasis web. Sistem ini dibangun menggunakan arsitektur frontend-backend terpisah dengan React sebagai antarmuka pengguna, Flask sebagai layanan API backend, dan MySQL/MariaDB sebagai basis data. SIRAD menyediakan hak akses berbasis peran (Role-Based Access Control) untuk tiga peran utama, yaitu Mahasiswa, Admin, dan Dosen, sehingga setiap pengguna hanya dapat mengakses fitur dan data sesuai kewenangannya.

### 1.2 Rumusan Masalah

Berdasarkan latar belakang di atas, rumusan masalah dalam proposal ini adalah:

1. Bagaimana merancang dan membangun sistem informasi berbasis web yang dapat mengelola proses rekrutmen asisten dosen secara terintegrasi?
2. Bagaimana mengimplementasikan alur pendaftaran, verifikasi berkas, seleksi, penilaian, penetapan hasil, dan pengumuman dalam satu sistem yang terstruktur?
3. Bagaimana menerapkan kontrol akses berbasis peran agar data dan fitur hanya dapat diakses oleh pengguna yang berwenang?
4. Bagaimana memastikan dokumen pendaftar dan data pengguna dikelola secara aman, termasuk autentikasi, validasi input, dan pembatasan akses berkas?

### 1.3 Batasan Masalah

Agar pembahasan tetap terarah, batasan masalah dalam pengembangan SIRAD adalah:

1. Sistem dikembangkan sebagai aplikasi web dengan frontend React dan backend Flask REST API.
2. Basis data menggunakan MySQL/MariaDB.
3. Pengguna sistem dibatasi pada tiga peran utama: **Mahasiswa**, **Admin**, dan **Dosen**; pengguna publik hanya dapat mengakses informasi lowongan/pengumuman yang dipublikasikan.
4. Proses rekrutmen yang dicakup meliputi: publikasi lowongan, pendaftaran, unggah dokumen, verifikasi administrasi, penugasan dosen, penilaian, penetapan status akhir, pengumuman, dan notifikasi.
5. Dokumen yang didukung untuk unggah adalah PDF, JPG, JPEG, dan PNG dengan batas ukuran sesuai konfigurasi sistem (default 5 MB).
6. Autentikasi menggunakan JWT Bearer token; otorisasi menggunakan kontrol akses berbasis peran.
7. Sistem tidak mencakup integrasi dengan SSO kampus, sistem akademik resmi (SIAKAD), tanda tangan digital, pembayaran, atau modul wawancara video.
8. Pengujian yang dibahas difokuskan pada pengujian fungsional/API (black box), pengujian unit/integration backend, serta verifikasi build frontend.

### 1.4 Tujuan

Tujuan dari pengembangan SIRAD adalah:

1. Menghasilkan sistem informasi rekrutmen asisten dosen berbasis web yang terintegrasi dan mudah digunakan.
2. Menyediakan alur rekrutmen yang terstruktur mulai dari publikasi lowongan hingga pengumuman hasil.
3. Menerapkan autentikasi dan otorisasi berbasis peran untuk melindungi data dan fitur sistem.
4. Menyediakan pengelolaan dokumen pendaftaran yang aman dan hanya dapat diakses oleh pihak berwenang.
5. Menyediakan bukti verifikasi melalui pengujian fungsional dan pengujian otomatis pada komponen utama sistem.

### 1.5 Manfaat

#### 1.5.1 Manfaat bagi Mahasiswa
- Mempermudah melihat lowongan aktif dan mendaftar secara daring.
- Memudahkan unggah dokumen persyaratan dan pemantauan status pendaftaran.
- Mendapatkan informasi jadwal, status, dan hasil seleksi secara transparan setelah dipublikasikan.

#### 1.5.2 Manfaat bagi Admin/Program Studi
- Memusatkan data lowongan, pendaftar, dokumen, seleksi, dan pengumuman dalam satu sistem.
- Mempermudah verifikasi berkas, penjadwalan seleksi, penetapan hasil, dan pengelolaan pengguna.
- Mengurangi risiko duplikasi data dan kesalahan pencatatan manual.

#### 1.5.3 Manfaat bagi Dosen
- Memudahkan melihat daftar mahasiswa yang ditugaskan untuk dinilai.
- Menyediakan formulir penilaian terstruktur dengan komponen nilai dan rekomendasi.
- Memudahkan akses dokumen pendaftar sesuai tugas penilaian.

#### 1.5.4 Manfaat bagi Pengembang/Akademik
- Menjadi studi kasus implementasi sistem informasi web full-stack dengan REST API, RBAC, JWT, dan pengujian otomatis.
- Menjadi dasar pengembangan lanjutan untuk integrasi sistem akademik atau kebutuhan rekrutmen lain.

### 1.6 Sistematika Penulisan

Sistematika penulisan proposal ini disusun sebagai berikut:

- **Bab I — Pendahuluan**: memuat latar belakang, rumusan masalah, batasan masalah, tujuan, manfaat, dan sistematika penulisan.
- **Bab II — Landasan Teori**: memuat teori dan konsep yang mendasari pengembangan sistem, meliputi sistem informasi, rekrutmen asisten dosen, aplikasi web, React, Flask, REST API, MySQL, JWT, RBAC, keamanan aplikasi web, dan pengujian perangkat lunak.
- **Bab III — Metodologi/Perancangan** *(rencana)*: memuat metode pengembangan, analisis kebutuhan, perancangan sistem, perancangan basis data, dan rencana pengujian.
- **Bab IV — Implementasi dan Pengujian** *(rencana)*: memuat hasil implementasi dan hasil pengujian sistem.
- **Bab V — Penutup** *(rencana)*: memuat kesimpulan dan saran.

---

## BAB II — LANDASAN TEORI

### 2.1 Sistem Informasi

Sistem informasi adalah kombinasi terorganisasi dari manusia, perangkat keras, perangkat lunak, jaringan komunikasi, sumber daya data, serta kebijakan dan prosedur yang menyimpan, mengambil, mengubah, dan menyebarkan informasi dalam suatu organisasi. Dalam konteks rekrutmen asisten dosen, sistem informasi berfungsi mengubah proses manual menjadi proses digital yang terstruktur, sehingga data pendaftar, status seleksi, dokumen, dan pengumuman dapat dikelola secara konsisten.

Karakteristik sistem informasi yang baik meliputi akurasi data, ketersediaan informasi, keamanan, kemudahan penggunaan, dan kemampuan mendukung proses bisnis. SIRAD dirancang untuk memenuhi kebutuhan tersebut dengan menyediakan alur kerja terpusat, validasi data, kontrol akses peran, dan pencatatan status proses rekrutmen.

### 2.2 Rekrutmen Asisten Dosen

Rekrutmen asisten dosen adalah proses seleksi mahasiswa yang memenuhi kriteria untuk membantu dosen dalam kegiatan akademik. Kriteria umum dapat mencakup program studi, semester, IPK, kemampuan akademik, kemampuan komunikasi, dan kesiapan administratif. Proses rekrutmen biasanya meliputi pengumuman lowongan, pendaftaran, seleksi administrasi, seleksi lanjutan/penilaian, dan pengumuman hasil.

Dalam SIRAD, alur status pendaftaran dimodelkan secara eksplisit untuk menjaga keterlacakan proses:

| Status | Deskripsi |
| --- | --- |
| Menunggu Verifikasi | Pendaftaran/dokumen telah masuk dan menunggu pemeriksaan admin. |
| Berkas Tidak Lengkap | Admin menemukan kekurangan berkas; mahasiswa perlu melengkapi. |
| Lolos Administrasi | Berkas dinyatakan memenuhi syarat administrasi. |
| Dalam Proses Seleksi | Pendaftar masuk tahap penilaian/seleksi oleh dosen. |
| Lulus | Pendaftar dinyatakan lulus seleksi akhir. |
| Tidak Lulus | Pendaftar dinyatakan tidak lulus seleksi akhir. |

Status akhir hanya ditampilkan kepada mahasiswa setelah pengumuman hasil dipublikasikan, untuk menjaga konsistensi informasi resmi.

### 2.3 Aplikasi Web

Aplikasi web adalah aplikasi perangkat lunak yang dijalankan melalui browser dengan komunikasi berbasis protokol HTTP/HTTPS. Aplikasi web modern umumnya memisahkan antarmuka pengguna (frontend) dan logika bisnis/pengelolaan data (backend). Pemisahan ini memungkinkan pengembangan paralel, skalabilitas yang lebih baik, serta kemudahan integrasi dengan klien lain.

SIRAD menggunakan arsitektur web full-stack:

```text
[Browser/React SPA] <-> [Flask REST API] <-> [MySQL/MariaDB]
          |                      |
          |                      +-> File storage privat (uploads)
          +-> JWT Bearer Token
```

### 2.4 React

React adalah pustaka JavaScript untuk membangun antarmuka pengguna berbasis komponen. React memungkinkan pengembang membagi UI menjadi komponen yang dapat digunakan kembali, mengelola state, dan memperbarui tampilan secara efisien. Dalam SIRAD, React digunakan untuk membangun Single Page Application (SPA) dengan dukungan React Router untuk navigasi, Axios untuk komunikasi API, dan Tailwind CSS untuk styling.

Peran React dalam SIRAD meliputi:
- Menyediakan halaman publik, login, registrasi, dan dashboard per peran.
- Mengelola state autentikasi dan proteksi rute berdasarkan peran.
- Menampilkan data lowongan, pendaftaran, dokumen, penilaian, dan pengumuman.
- Memberikan umpan balik interaksi melalui notifikasi/toast dan status UI.

### 2.5 Flask

Flask adalah microframework Python untuk membangun aplikasi web dan API. Flask bersifat ringan dan fleksibel, sehingga cocok untuk pengembangan REST API dengan ekstensi sesuai kebutuhan. SIRAD menggunakan Flask dengan ekstensi pendukung:

| Ekstensi | Fungsi |
| --- | --- |
| Flask-SQLAlchemy | ORM untuk interaksi database relasional. |
| Flask-Migrate/Alembic | Migrasi skema database. |
| Flask-JWT-Extended | Autentikasi JWT dan proteksi endpoint. |
| Flask-CORS | Pengaturan Cross-Origin Resource Sharing. |

### 2.6 REST API

Representational State Transfer (REST) adalah gaya arsitektur untuk layanan web yang menggunakan metode HTTP seperti GET, POST, PUT, dan DELETE untuk mengakses dan memanipulasi resource. REST API memisahkan klien dan server, bersifat stateless, dan umumnya bertukar data dalam format JSON.

Pada SIRAD, endpoint dikelompokkan berdasarkan domain/peran, misalnya:

| Area | Prefix | Contoh Fungsi |
| --- | --- | --- |
| Auth | `/api/auth` | Registrasi, login, logout, profil pengguna. |
| Public | `/api/public` | Lowongan publik, pengumuman, statistik publik. |
| Mahasiswa | `/api/mahasiswa` | Dashboard, pendaftaran, unggah dokumen, hasil. |
| Admin | `/api/admin` | CRUD master data, verifikasi, seleksi, pengumuman, laporan. |
| Dosen | `/api/dosen` | Tugas penilaian, detail pendaftar, penilaian. |
| Files | `/api/files` | Unduh dokumen privat dengan otorisasi. |

### 2.7 MySQL/MariaDB

MySQL/MariaDB adalah sistem manajemen basis data relasional (RDBMS) yang menyimpan data dalam tabel berelasi. RDBMS cocok untuk SIRAD karena data rekrutmen memiliki relasi yang jelas: pengguna, profil mahasiswa/dosen, lowongan, persyaratan, pendaftaran, dokumen, penilaian, seleksi, pengumuman, dan notifikasi.

Keunggulan penggunaan MySQL/MariaDB dalam konteks ini meliputi dukungan transaksi, integritas referensial, indeks, dan kemampuan penguncian baris (`SELECT ... FOR UPDATE`) yang penting untuk menjaga konsistensi data pada operasi sensitif seperti kuota kelulusan.

### 2.8 JSON Web Token (JWT)

JWT adalah standar token berbasis JSON untuk merepresentasikan klaim secara aman antar pihak. Dalam aplikasi web, JWT umum digunakan sebagai mekanisme autentikasi stateless. Setelah login berhasil, server menerbitkan access token yang dikirim klien pada header `Authorization: Bearer <token>`.

SIRAD menggunakan JWT dengan pertimbangan keamanan berikut:
- Token memiliki masa berlaku (`exp`).
- Token logout disimpan dalam blocklist (`jti`) agar tidak dapat digunakan kembali.
- Token memuat klaim identitas dan peran untuk kebutuhan otorisasi.
- Sistem dapat memvalidasi versi token (`token_version`) untuk menolak token lama setelah reset password atau deaktivasi akun.

### 2.9 Role-Based Access Control (RBAC)

RBAC adalah model kontrol akses yang memberikan izin berdasarkan peran pengguna. Model ini menyederhanakan manajemen hak akses karena izin melekat pada peran, bukan pada masing-masing pengguna secara individual.

Pemetaan peran SIRAD:

| Peran | Hak Akses Utama |
| --- | --- |
| Mahasiswa | Melihat lowongan, mendaftar, unggah dokumen, melihat status/hasil sendiri, mengelola profil. |
| Admin | Mengelola master data, lowongan, verifikasi, seleksi, pengumuman, pengguna, laporan. |
| Dosen | Melihat tugas penilaian, melihat dokumen pendaftar yang ditugaskan, memberi penilaian. |

RBAC diterapkan di backend sebagai lapisan otorisasi utama, sedangkan frontend menerapkan proteksi rute sebagai penguat pengalaman pengguna.

### 2.10 Keamanan Aplikasi Web

Keamanan aplikasi web mencakup perlindungan terhadap akses tidak sah, kebocoran data, manipulasi input, dan penyalahgunaan fitur. Beberapa praktik yang relevan dengan SIRAD antara lain:

1. **Hashing password**: password tidak disimpan plaintext, melainkan hash bcrypt.
2. **Validasi input**: data dari klien divalidasi di server sebelum diproses.
3. **Kontrol akses**: endpoint sensitif dibatasi berdasarkan autentikasi dan peran.
4. **Pengelolaan dokumen privat**: file tidak disajikan langsung dari folder publik; akses melalui endpoint yang memeriksa otorisasi.
5. **Pembatasan unggahan**: tipe file, signature konten, dan ukuran file dibatasi.
6. **Security headers**: seperti `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, dan CSP sesuai konteks deployment.
7. **Rate limiting**: pembatasan percobaan login/register untuk mengurangi risiko brute force pada deployment yang sesuai.

### 2.11 Pengujian Perangkat Lunak

Pengujian perangkat lunak adalah proses evaluasi untuk menemukan kesalahan, memastikan kualitas, dan memverifikasi bahwa sistem memenuhi kebutuhan. Dalam SIRAD, pengujian yang relevan meliputi:

- **Black box testing**: menguji fungsionalitas berdasarkan input dan output tanpa melihat struktur internal kode. Cocok untuk menguji alur API end-to-end.
- **Unit/Integration testing**: menguji fungsi, service, atau endpoint tertentu secara terisolasi/terkontrol.
- **Build verification**: memastikan frontend dapat dibangun tanpa error.
- **Security/config verification**: memastikan konfigurasi produksi, header keamanan, dan kontrol akses bekerja sesuai harapan.

Hasil pengujian menjadi bukti bahwa fitur utama dan kontrol keamanan penting berjalan sesuai kebutuhan.

### 2.12 Penelitian/Proyek Terkait

Sejumlah sistem informasi rekrutmen/seleksi berbasis web telah dikembangkan di berbagai konteks, seperti rekrutmen asisten laboratorium, rekrutmen pegawai, atau seleksi beasiswa. Secara umum, proyek sejenis memiliki tujuan yang sama: memusatkan data pendaftar, mempercepat proses seleksi, dan meningkatkan transparansi informasi.

SIRAD memiliki karakteristik khas pada konteks rekrutmen asisten dosen dengan pemisahan peran Mahasiswa-Admin-Dosen, alur status seleksi yang eksplisit, pengelolaan dokumen privat, penilaian terstruktur oleh dosen, serta kontrol publikasi hasil agar informasi final hanya tampil setelah pengumuman resmi diterbitkan.

### 2.13 Kerangka Pikir

Kerangka pikir pengembangan SIRAD dapat diringkas sebagai berikut:

1. **Masalah**: proses rekrutmen asisten dosen manual/tersebar berisiko tidak efisien, sulit dilacak, dan kurang aman.
2. **Kebutuhan**: sistem web terintegrasi dengan kontrol akses peran, alur status jelas, dan pengelolaan dokumen aman.
3. **Solusi**: membangun SIRAD berbasis React + Flask + MySQL.
4. **Implementasi**: modul publik, autentikasi, pendaftaran, dokumen, verifikasi, seleksi, penilaian, pengumuman, notifikasi.
5. **Verifikasi**: pengujian black box, unit/integration, build, dan audit keamanan dasar.
6. **Hasil yang diharapkan**: proses rekrutmen lebih terstruktur, transparan, dan aman.

### 2.14 Daftar Pustaka Sementara

> Catatan: daftar ini adalah referensi awal yang umum digunakan untuk proposal; sesuaikan format sitasi (APA/IEEE/dll.) dan tambahkan sumber jurnal/buku yang diwajibkan institusi.

1. Fielding, R. T. (2000). *Architectural Styles and the Design of Network-based Software Architectures*. Doctoral dissertation, University of California, Irvine.
2. Flask Project. (2026). *Flask Documentation*. https://flask.palletsprojects.com/
3. Meta Open Source. (2026). *React Documentation*. https://react.dev/
4. MySQL. (2026). *MySQL Reference Manual*. https://dev.mysql.com/doc/
5. OWASP Foundation. (2026). *OWASP Top Ten Web Application Security Risks*. https://owasp.org/www-project-top-ten/
6. OWASP Foundation. (2026). *Authentication Cheat Sheet*. https://cheatsheetseries.owasp.org/
7. Pressman, R. S., & Maxim, B. R. (2020). *Software Engineering: A Practitioner's Approach* (9th ed.). McGraw-Hill.
8. Sommerville, I. (2016). *Software Engineering* (10th ed.). Pearson.
9. IETF. (2015). *RFC 7519: JSON Web Token (JWT)*. https://datatracker.ietf.org/doc/html/rfc7519
10. Vite. (2026). *Vite Documentation*. https://vite.dev/
