# PROJECT: SISTEM INFORMASI REKRUTMEN ASISTEN DOSEN BERBASIS WEB

## 1. IDENTITAS PROYEK

Buat sebuah aplikasi web full-stack dengan judul:

**PERANCANGAN DAN IMPLEMENTASI SISTEM INFORMASI REKRUTMEN ASISTEN DOSEN BERBASIS WEB DI LINGKUNGAN PERGURUAN TINGGI**

Aplikasi ini merupakan sistem informasi untuk mengelola proses rekrutmen dan seleksi asisten dosen di lingkungan perguruan tinggi.

Sistem harus dibangun sebagai aplikasi yang benar-benar berfungsi (bukan sekadar prototype atau tampilan statis).

## 2. TEKNOLOGI YANG WAJIB DIGUNAKAN

Gunakan teknologi berikut:

### Frontend
- React.js sebagai library utama untuk membangun antarmuka.
- Vite sebagai development server dan build tool.
- Tailwind CSS untuk styling.
- JavaScript (JSX).
- Axios untuk komunikasi dengan backend.
- React Router untuk navigasi halaman.
- Lucide React untuk ikon.

### Backend
- Python sebagai bahasa pemrograman.
- Flask sebagai framework backend.
- Flask-SQLAlchemy sebagai ORM.
- Flask-Migrate untuk migrasi database.
- Flask-JWT-Extended untuk autentikasi.
- Flask-CORS untuk konfigurasi komunikasi frontend dan backend.
- REST API dengan format pertukaran data JSON.

### Database
- MySQL sebagai database utama.
- Gunakan relasi antartabel dengan primary key dan foreign key.
- Pastikan struktur database terorganisasi dan tidak redundan.

Jangan mengganti teknologi utama tersebut dengan Laravel, PHP, Node.js, atau framework backend lainnya.

## 3. KONSEP DAN TUJUAN SISTEM

Sistem ini bertujuan untuk mempermudah proses rekrutmen asisten dosen, mulai dari publikasi lowongan, pendaftaran mahasiswa, pengumpulan dokumen, proses seleksi, penilaian oleh dosen, hingga pengumuman hasil seleksi.

Sistem memiliki tiga jenis pengguna utama:

1. Mahasiswa
2. Admin
3. Dosen

Setiap pengguna harus memiliki dashboard dan hak akses yang berbeda sesuai perannya.

## 4. FITUR MAHASISWA

Mahasiswa merupakan pengguna yang mendaftar sebagai calon asisten dosen.

Fitur yang harus tersedia:

- Registrasi akun mahasiswa.
- Login dan logout.
- Dashboard mahasiswa.
- Melihat dan mengubah profil.
- Mengisi data akademik seperti NIM, program studi, semester, dan IPK.
- Melihat daftar lowongan asisten dosen.
- Melihat detail lowongan dan persyaratannya.
- Melakukan pendaftaran lowongan.
- Mengunggah dokumen persyaratan, seperti CV, KHS, transkrip nilai, dan dokumen pendukung lainnya.
- Melihat riwayat pendaftaran.
- Melihat status seleksi.
- Melihat hasil penilaian atau pengumuman jika telah dipublikasikan.
- Mendapatkan notifikasi terkait perubahan status pendaftaran.

Mahasiswa tidak boleh mendaftar dua kali pada lowongan yang sama.

## 5. FITUR ADMIN

Admin bertugas mengelola keseluruhan proses rekrutmen.

Fitur yang harus tersedia:

- Login admin.
- Dashboard admin dengan ringkasan data.
- Melihat jumlah mahasiswa terdaftar.
- Melihat jumlah lowongan aktif.
- Melihat jumlah pendaftar.
- Mengelola data mahasiswa.
- Mengelola akun dosen.
- Mengelola akun pengguna.
- Menambah, mengubah, menghapus, dan melihat lowongan.
- Menentukan periode pendaftaran.
- Mengatur persyaratan lowongan.
- Melihat daftar mahasiswa yang mendaftar.
- Memeriksa dokumen persyaratan.
- Mengelola proses seleksi.
- Mengatur jadwal seleksi.
- Mengelola pengumuman hasil seleksi.
- Melihat laporan hasil rekrutmen.

Admin harus memiliki kontrol penuh terhadap pengelolaan sistem sesuai kewenangannya.

## 6. FITUR DOSEN

Dosen bertugas membantu proses penilaian dan seleksi calon asisten dosen.

Fitur yang harus tersedia:

- Login dosen.
- Dashboard dosen.
- Melihat lowongan atau proses seleksi yang ditugaskan.
- Melihat daftar calon asisten dosen.
- Melihat profil dan data akademik mahasiswa.
- Memeriksa dokumen pendaftar.
- Memberikan penilaian terhadap calon asisten dosen.
- Memberikan catatan atau rekomendasi.
- Melihat riwayat penilaian.
- Melihat hasil seleksi yang telah dipublikasikan.

Dosen hanya dapat mengakses data yang berkaitan dengan tugas dan kewenangannya.

## 7. ALUR PROSES REKRUTMEN

Buat alur sistem sebagai berikut:

1. Admin membuat dan mempublikasikan lowongan asisten dosen.
2. Mahasiswa melakukan registrasi atau login.
3. Mahasiswa melengkapi profil dan data akademik.
4. Mahasiswa memilih lowongan yang tersedia.
5. Mahasiswa membaca persyaratan dan melakukan pendaftaran.
6. Mahasiswa mengunggah dokumen yang dibutuhkan.
7. Admin memeriksa kelengkapan berkas pendaftaran.
8. Admin mengelola proses seleksi.
9. Dosen melakukan penilaian terhadap calon asisten dosen sesuai penugasannya.
10. Admin menetapkan hasil akhir seleksi berdasarkan proses dan rekomendasi penilaian.
11. Admin mempublikasikan hasil seleksi.
12. Mahasiswa dapat melihat status dan hasil seleksi melalui dashboard.

Gunakan status pendaftaran yang terstruktur, misalnya:
- Menunggu Verifikasi
- Berkas Tidak Lengkap
- Lolos Administrasi
- Dalam Proses Seleksi
- Lulus
- Tidak Lulus

Pastikan perubahan status tersimpan dalam database dan dapat dilihat oleh mahasiswa.

## 8. RANCANGAN DATABASE MYSQL

Rancang database secara terstruktur menggunakan tabel yang sesuai kebutuhan sistem.

Tabel utama yang disarankan:

1. users
2. mahasiswa
3. dosen
4. lowongan
5. persyaratan
6. pendaftaran
7. dokumen
8. penilaian
9. seleksi
10. pengumuman
11. notifikasi

Tentukan:
- Primary key setiap tabel.
- Foreign key dan relasinya.
- Tipe data yang sesuai.
- Relasi one-to-one, one-to-many, atau many-to-many jika diperlukan.
- Timestamp created_at dan updated_at jika relevan.
- Constraint untuk mencegah data ganda.
- Index pada kolom yang sering digunakan untuk pencarian.

Jangan membuat database hanya berupa tabel tanpa relasi.

Buat file SQL atau dokumentasi struktur database agar mudah dipahami dan dapat direplikasi.

## 9. DESAIN UI/UX

Buat desain website yang modern, profesional, bersih, dan elegan.

Konsep desain:
- Academic Management System.
- Modern SaaS Dashboard.
- Minimalist Professional Interface.
- Responsive Web Design.

Gunakan identitas visual yang konsisten.

Rekomendasi warna:
- Primary: Navy Blue (#172554).
- Secondary: Blue (#2563EB).
- Background: #F8FAFC.
- Surface: #FFFFFF.
- Text: #1E293B.
- Muted: #64748B.
- Success: #16A34A.
- Warning: #F59E0B.
- Danger: #DC2626.

Ketentuan desain:

- Gunakan sidebar modern untuk dashboard.
- Gunakan topbar untuk profil pengguna dan notifikasi.
- Gunakan card untuk ringkasan informasi.
- Gunakan tabel modern untuk data mahasiswa, lowongan, dan pendaftaran.
- Gunakan modal atau dialog untuk konfirmasi tindakan.
- Gunakan badge untuk menunjukkan status pendaftaran.
- Gunakan form yang rapi dan mudah digunakan.
- Gunakan breadcrumb untuk navigasi jika diperlukan.
- Gunakan loading state, empty state, dan error state.
- Gunakan notifikasi atau toast ketika pengguna melakukan tindakan.
- Pastikan seluruh halaman responsif untuk desktop, tablet, dan smartphone.
- Hindari desain yang terlalu ramai.
- Hindari penggunaan emoji sebagai ikon utama.
- Gunakan Lucide React untuk ikon.
- Jangan menggunakan data dummy sebagai pengganti fungsi backend yang sebenarnya.

Buat landing page publik yang menarik sebelum pengguna melakukan login.

Landing page setidaknya memiliki:
- Navbar.
- Hero section.
- Penjelasan sistem.
- Informasi alur rekrutmen.
- Informasi lowongan terbaru.
- Keunggulan sistem.
- Call to action untuk mahasiswa.
- Footer.

## 10. KEAMANAN SISTEM

Terapkan keamanan pada frontend dan backend.

Ketentuan:
- Password wajib disimpan menggunakan hashing bcrypt atau Argon2id.
- Jangan menyimpan password dalam bentuk plaintext.
- Terapkan autentikasi pengguna.
- Terapkan role-based access control.
- Validasi data pada frontend dan backend.
- Cegah pengguna mengakses halaman atau API yang bukan haknya.
- Cegah SQL Injection melalui penggunaan ORM dan query yang aman.
- Batasi jenis dan ukuran file yang dapat diunggah.
- Simpan dokumen pendaftaran di lokasi penyimpanan privat.
- Dokumen mahasiswa tidak boleh dapat diakses secara bebas oleh pengguna yang tidak berwenang.
- Atur masa berlaku token autentikasi.
- Gunakan konfigurasi cookie yang aman apabila menggunakan JWT melalui cookie, termasuk perlindungan CSRF.
- Simpan konfigurasi sensitif dalam file .env.
- Jangan memasukkan password database atau secret key ke GitHub.
- Terapkan penanganan error yang aman.

## 11. STRUKTUR FOLDER PROYEK

Gunakan struktur proyek yang terpisah antara frontend dan backend.

Contoh:

project-rekrutmen-asisten-dosen/
│
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── mahasiswa/
│   │   │   ├── admin/
│   │   │   └── dosen/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── routes/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── utils/
│   │   └── __init__.py
│   ├── migrations/
│   ├── uploads/
│   ├── config.py
│   ├── extensions.py
│   ├── run.py
│   └── requirements.txt
│
├── database/
│   └── schema.sql
│
├── .gitignore
└── README.md

Struktur tersebut dapat disesuaikan jika ada kebutuhan teknis, tetapi frontend dan backend harus tetap terpisah dengan jelas.

## 12. STANDAR IMPLEMENTASI

Pastikan:

- Setiap tombol memiliki fungsi nyata.
- Setiap form dapat melakukan submit.
- Semua data penting tersimpan di MySQL.
- Semua proses CRUD berjalan melalui API Flask.
- Frontend mengambil data dari backend, bukan menggunakan data statis.
- Setiap halaman memiliki navigasi yang berfungsi.
- Setiap role memiliki akses sesuai kewenangannya.
- Tidak ada halaman kosong atau tombol dekoratif yang tidak berfungsi.
- Tidak ada error pada console browser maupun terminal.
- Gunakan komponen yang reusable.
- Gunakan kode yang modular dan mudah dikembangkan.
- Terapkan pemisahan tanggung jawab antara frontend, backend, dan database.

## 13. PENGUJIAN SISTEM

Lakukan pengujian terhadap fitur utama menggunakan Black Box Testing.

Uji minimal:
- Registrasi dan login.
- Logout.
- Hak akses berdasarkan role.
- Pengelolaan lowongan.
- Pendaftaran mahasiswa.
- Upload dan pemeriksaan dokumen.
- Penilaian dosen.
- Perubahan status seleksi.
- Pengumuman hasil seleksi.
- Validasi form.
- Integrasi frontend, backend, dan database.

Buat dokumentasi hasil pengujian.

## 14. PETUNJUK PENGERJAAN UNTUK OPENCODE

Sebelum mulai menulis kode:

1. Periksa seluruh isi folder proyek yang sedang dibuka.
2. Identifikasi apakah sudah terdapat kode atau konfigurasi sebelumnya.
3. Jangan menghapus atau menimpa file yang sudah ada tanpa alasan yang jelas.
4. Buat rencana implementasi dan struktur folder.
5. Periksa kebutuhan dependensi frontend dan backend.
6. Pastikan rancangan database sesuai dengan fitur sistem.
7. Identifikasi hubungan antara setiap halaman frontend dan endpoint backend.

Setelah itu, kerjakan proyek secara bertahap:

Tahap 1: Setup proyek dan konfigurasi lingkungan pengembangan.

Tahap 2: Pembuatan database MySQL, model, dan relasi tabel.

Tahap 3: Pembuatan backend Flask dan REST API.

Tahap 4: Pembuatan autentikasi dan pembagian hak akses.

Tahap 5: Pembuatan frontend React dan desain UI/UX.

Tahap 6: Implementasi fitur mahasiswa, admin, dan dosen.

Tahap 7: Integrasi frontend, backend, dan database.

Tahap 8: Pengujian, perbaikan bug, dan dokumentasi.

Jangan hanya memberikan contoh kode atau instruksi kepada saya. Implementasikan langsung ke dalam file proyek.

Jika pekerjaan terlalu besar untuk satu proses, kerjakan secara bertahap dan pastikan setiap tahap dapat dijalankan sebelum melanjutkan ke tahap berikutnya.

Jangan mengklaim fitur sudah selesai jika belum benar-benar diimplementasikan dan diuji.

## 15. HASIL AKHIR YANG DIHARAPKAN

Hasil akhir harus berupa aplikasi web full-stack yang dapat dijalankan secara lokal dengan:

- Frontend React.js.
- Backend Python Flask.
- Database MySQL.
- REST API yang terintegrasi.
- Tiga role pengguna: Mahasiswa, Admin, dan Dosen.
- Dashboard berbeda untuk setiap role.
- Sistem rekrutmen dan seleksi yang berjalan dari awal sampai pengumuman.
- Desain modern, profesional, dan responsif.
- Dokumentasi instalasi dan cara menjalankan aplikasi.

Buat README.md yang berisi:
- Deskripsi proyek.
- Teknologi yang digunakan.
- Persyaratan instalasi.
- Cara konfigurasi database.
- Cara menjalankan backend.
- Cara menjalankan frontend.
- Daftar endpoint API utama.
- Informasi akun awal untuk pengujian, jika disediakan.

**PRIORITAS UTAMA: Bangun aplikasi yang benar-benar berfungsi, memiliki desain profesional, database terintegrasi, keamanan yang baik, dan struktur kode yang mudah dipahami serta dikembangkan oleh tim mahasiswa.**


Baca dan pahami seluruh instruksi dalam PROMPT.md.
Jadikan file tersebut sebagai pedoman utama pengembangan proyek.
Periksa folder proyek terlebih dahulu, kemudian implementasikan
aplikasi secara bertahap sesuai instruksi di dalamnya.