# Dokumentasi Pengujian

Dokumen ini mencatat pengujian **black box** end-to-end Sistem Informasi
Rekrutmen Asisten Dosen (SIRAD). Pengujian dilakukan melalui HTTP API publik
tanpa mengimpor kode aplikasi, sehingga perilaku diuji dari sisi pengguna.

## 1. Lingkungan Pengujian

| Komponen | Versi / Keterangan |
| --- | --- |
| Sistem operasi | Windows (lingkungan pengembangan lokal) |
| Python | 3.14.7 |
| Flask | 3.1.x |
| MariaDB | 10.4.32-MariaDB (XAMPP) |
| Database uji | `rekrutmen_asisten_dosen_test` (terpisah dari database utama) |
| Port backend uji | `5001` |
| Basis pengujian | HTTP API + `urllib` (hanya standard library Python) |
| Skrip | `backend/tests/blackbox_test.py` |

Database uji dibuat terpisah agar data demonstrasi pada database utama tidak
tercampur dengan data pengujian. Folder unggahan uji memakai
`backend/uploads_test`.

## 2. Persiapan Database Uji

```powershell
# Dari terminal MariaDB / phpMyAdmin
CREATE DATABASE rekrutmen_asisten_dosen_test
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Dari folder backend
cd backend
$env:FLASK_APP = "run.py"
$env:DB_NAME = "rekrutmen_asisten_dosen_test"
$env:UPLOAD_FOLDER = "uploads_test"
.\.venv\Scripts\flask.exe db upgrade
.\.venv\Scripts\flask.exe seed
```

Database uji harus dalam keadaan bersih (baru di-seed) sebelum pengujian
dijalankan, karena skenario mengasumsikan lowongan demo `AD-2026-002`
hanya ditugaskan kepada dosen Sari.

## 3. Menjalankan Pengujian

```powershell
# Terminal 1 - backend uji
cd backend
$env:DB_NAME = "rekrutmen_asisten_dosen_test"
$env:UPLOAD_FOLDER = "uploads_test"
.\.venv\Scripts\python.exe -m flask --app run.py run --port 5001

# Terminal 2 - menjalankan skenario
cd backend
.\.venv\Scripts\python.exe tests\blackbox_test.py
```

Skrip keluar dengan kode `1` bila ada skenario gagal, sehingga dapat dipakai
pada pipeline CI. URL API dapat diganti melalui variabel `BASE_URL`.

## 4. Hasil Pengujian

Tanggal eksekusi terakhir: **26 November 2026**

```
Total skenario: 54 | PASS: 54 | FAIL: 0
```

### 4.1 Autentikasi dan Otorisasi

| ID | Skenario | Harapan | Hasil | Status |
| --- | --- | --- | --- | --- |
| T01 | Health check API tersedia | 200 | 200 | PASS |
| T02 | Login dengan password salah ditolak | 401 | 401 | PASS |
| T03-admin | Login akun seed admin | 200 | 200 | PASS |
| T03-dosen | Login akun seed dosen | 200 | 200 | PASS |
| T03-dosen2 | Login akun seed dosen kedua | 200 | 200 | PASS |
| T03-mahasiswa | Login akun seed mahasiswa | 200 | 200 | PASS |
| T03-mahasiswa2 | Login akun seed mahasiswa kedua | 200 | 200 | PASS |
| T07 | Akses API tanpa token ditolak | 401 | 401 | PASS |
| T08 | Mahasiswa tidak dapat membuka dashboard admin | 403 | 403 | PASS |
| T09 | Mahasiswa tidak dapat membuka dashboard dosen | 403 | 403 | PASS |
| T10 | Dosen tidak dapat membuka data pendaftaran admin | 403 | 403 | PASS |
| T49 | Logout mengakhiri sesi | 200 | 200 | PASS |
| T50 | Token yang sudah logout tidak dapat digunakan | 401 | 401 | PASS |

### 4.2 Registrasi, Validasi, dan Profil

| ID | Skenario | Harapan | Hasil | Status |
| --- | --- | --- | --- | --- |
| T04 | Registrasi mahasiswa baru | 201 | 201 | PASS |
| T05 | Registrasi email duplikat ditolak | 422 | 422 | PASS |
| T06 | Validasi form registrasi (email & password lemah) | 422 | 422 | PASS |
| T11 | Mahasiswa memperbarui profil akademik (semester = 6) | 200 | 200 | PASS |

### 4.3 Pengelolaan Lowongan dan Persyaratan

| ID | Skenario | Harapan | Hasil | Status |
| --- | --- | --- | --- | --- |
| T12 | Admin membuat lowongan baru | 201 | 201 | PASS |
| T13 | Kode lowongan duplikat ditolak | 422 | 422 | PASS |
| T14 | Admin memperbarui kuota lowongan (kuota = 3) | 200 | 200 | PASS |
| T15 | Admin menambah persyaratan wajib | 201 | 201 | PASS |
| T16 | Admin menambah persyaratan opsional | 201 | 201 | PASS |
| T17 | Admin menugaskan dosen penilai | 200 | 200 | PASS |
| T37 | Dosen tidak dapat membuka lowongan yang bukan tugasnya | 403 | 403 | PASS |
| T46 | Lowongan dengan pendaftar tidak dapat dihapus | 409 | 409 | PASS |
| T47 | Persyaratan dengan dokumen tidak dapat dihapus | 409 | 409 | PASS |

### 4.4 Pendaftaran dan Unggah Dokumen

| ID | Skenario | Harapan | Hasil | Status |
| --- | --- | --- | --- | --- |
| T18 | Mahasiswa melihat lowongan aktif | 200 | 200 | PASS |
| T19 | Mahasiswa mendaftar lowongan | 201 | 201 | PASS |
| T20 | Pendaftaran ganda pada lowongan sama ditolak | 409 | 409 | PASS |
| T21 | Verifikasi lolos ditolak saat berkas belum lengkap | 400 | 400 | PASS |
| T22 | Upload format file terlarang ditolak | 400 | 400 | PASS |
| T23 | Mahasiswa mengunggah dokumen wajib (PDF, berkas lengkap) | 200 | 200 | PASS |
| T24 | Mahasiswa mengunggah dokumen opsional | 200 | 200 | PASS |

### 4.5 Keamanan Dokumen Privat

| ID | Skenario | Harapan | Hasil | Status |
| --- | --- | --- | --- | --- |
| T25 | Dokumen privat tidak dapat diakses tanpa token | 401 | 401 | PASS |
| T26 | Mahasiswa lain tidak dapat mengunduh dokumen | 403 | 403 | PASS |
| T27 | Dosen yang tidak ditugaskan tidak dapat mengunduh dokumen | 403 | 403 | PASS |
| T28 | Pemilik dokumen dapat mengunduh berkas | 200 | 200 | PASS |
| T29 | Dosen penilai dapat mengunduh dokumen | 200 | 200 | PASS |

### 4.6 Verifikasi, Seleksi, dan Penilaian

| ID | Skenario | Harapan | Hasil | Status |
| --- | --- | --- | --- | --- |
| T30 | Admin meloloskan pendaftar setelah berkas lengkap | 200 | 200 | PASS |
| T31 | Admin membuat jadwal seleksi | 201 | 201 | PASS |
| T32 | Status otomatis menjadi Dalam Proses Seleksi | 200 | 200 | PASS |
| T33 | Penilaian dengan nilai di luar 0-100 ditolak | 422 | 422 | PASS |
| T34 | Dosen menyimpan penilaian (rata-rata = 88.75) | 201 | 201 | PASS |
| T35 | Penilaian ganda oleh dosen yang sama ditolak | 409 | 409 | PASS |
| T36 | Dosen memperbarui penilaian | 200 | 200 | PASS |
| T48 | Jadwal seleksi dapat diperbarui (status = selesai) | 200 | 200 | PASS |

### 4.7 Hasil Akhir, Masking, dan Pengumuman

| ID | Skenario | Harapan | Hasil | Status |
| --- | --- | --- | --- | --- |
| T38 | Admin menetapkan status akhir Lulus | 200 | 200 | PASS |
| T39 | Hasil akhir disembunyikan sebelum pengumuman dipublikasikan | 200 | 200 | PASS |
| T40 | Admin membuat pengumuman hasil | 201 | 201 | PASS |
| T41 | Admin mempublikasikan pengumuman | 200 | 200 | PASS |
| T42 | Mahasiswa melihat hasil final setelah publikasi | 200 | 200 | PASS |
| T43 | Hasil seleksi tampil pada halaman hasil mahasiswa | 200 | 200 | PASS |
| T44 | Dosen melihat hasil seleksi yang telah dipublikasikan | 200 | 200 | PASS |

### 4.8 Notifikasi

| ID | Skenario | Harapan | Hasil | Status |
| --- | --- | --- | --- | --- |
| T45 | Mahasiswa menerima notifikasi perubahan status | 200 | 200 | PASS |

## 5. Cakupan yang Diuji

- Autentikasi JWT, penolakan password salah, dan token blocklist saat logout.
- Otorisasi berbasis peran (RBAC) antar mahasiswa, admin, dan dosen.
- Validasi server-side pada registrasi, lowongan, dan penilaian.
- Alur lengkap rekrutmen: buat lowongan → daftar → unggah dokumen →
  verifikasi berkas → jadwal seleksi → penilaian dosen → status akhir →
  publikasi pengumuman.
- Integritas relasi: lowongan/persyaratan yang masih dipakai tidak dapat
  dihapus (HTTP 409).
- Keamanan berkas privat: hanya pemilik, admin, dan dosen yang ditugaskan
  yang dapat mengunduh dokumen.
- Masking hasil akhir sebelum pengumuman dipublikasikan.

## 6. Pengujian Antarmuka (Manual dan Headless)

Selain pengujian API, antarmuka React diverifikasi dengan browser headless
(Microsoft Edge melalui Playwright) pada 34 rute untuk ketiga peran dan halaman
publik. Setiap rute dibuka pada enam lebar layar: 320, 375, 430, 768, 1024,
dan 1440 piksel — total 204 pemeriksaan.

- Halaman publik dan autentikasi (landing, daftar lowongan, detail lowongan,
  login, registrasi, akses ditolak).
- Dashboard dan seluruh menu mahasiswa (lowongan, detail lowongan, pendaftaran,
  detail pendaftaran, dokumen, hasil, notifikasi, profil).
- Dashboard dan seluruh menu admin (lowongan, detail lowongan, persyaratan,
  pendaftaran, detail pendaftaran, verifikasi, seleksi, penilaian, hasil,
  pengumuman, pengguna, laporan, notifikasi, profil).
- Dashboard dan seluruh menu dosen (tugas, detail lowongan, detail pendaftaran,
  penilaian, hasil, notifikasi, profil).

Pemeriksaan otomatis mencatat lebar dokumen terhadap lebar viewport dan error
konsol JavaScript. Audit dijalankan terhadap hasil build produksi yang
disajikan Vite preview, dengan ID pendaftaran uji yang benar-benar ada di
database. Hasil: **204/204 pemeriksaan tanpa overflow horizontal dan tanpa
error konsol**. Alur interaktif juga diuji di browser: login admin, pencarian
dan reset filter, buka/tutup modal, navigasi ke detail pendaftaran, tabel
dapat digeser horizontal pada layar 375 px, serta logout kembali ke halaman
login. Overlay header (notifikasi, menu profil, dan drawer sidebar) diverifikasi
berada di dalam viewport pada lebar 320/375/430 px.

Pemeriksaan target sentuh dan tipografi dijalankan pada 10 rute representatif
di lebar 320, 375, dan 430 px — total 30 pemeriksaan. Seluruh tombol, tautan,
dan kontrol memiliki tinggi serta lebar minimal 44 px, dan tidak ada teks di
bawah 12 px: **30/30 lolos**. Pemeriksaan DOM lanjutan pada 7 rute detail dan
dashboard di lebar 320/375 px juga lolos tanpa teks kecil atau target sentuh
kecil. Mode `prefers-reduced-motion: reduce` diverifikasi terpisah: delapan kata
hero tetap terlihat, kanvas tidak melukis titik, dan tidak ada pin ScrollTrigger.

Verifikasi antarmuka bersifat berbasis DOM, metrik layout, dan interaksi
browser. Screenshot dihasilkan sebagai artefak pendamping, tetapi tidak
dijadikan klaim inspeksi visual manual.

Regresi API dijalankan ulang setelah perubahan UI: **54/54 skenario PASS**.
`npm run build` berhasil (hanya peringatan ukuran chunk yang sudah ada).

### 6.1 Catatan Redesain Antarmuka

Redesain memakai tipografi Inter variable dengan `font-feature-settings:
"ss01", "cv11"`, skala teks yang rapat, permukaan bersuda tajam, garis tipis,
serta warna SI RAD (navy, biru, netral terang, dan status hijau/amber/merah).
Komponen bersama disederhanakan: metrik tampil sebagai satu panel terbagi,
filter memakai tab garis bawah, tabel berubah menjadi daftar kartu pada layar
kecil, dan notifikasi memakai penanda garis tepi bukan kotak ikon berwarna.
Status tidak hanya memakai warna: setiap badge menyertakan teks status.

Halaman landing memakai hero editorial dengan judul per kata, panel jejak
rekrutmen enam tahap, latar titik halus, dan satu frasa aksen biru. Animasi
GSAP/ScrollTrigger dipakai untuk reveal dan alur, Lenis hanya di halaman
landing. Untuk `prefers-reduced-motion`, kanvas dan pin dimatikan serta
konten tetap tampil tanpa animasi. Seluruh animasi dibersihkan saat komponen
unmount; konten juga tetap terbaca bila JavaScript tidak berjalan.

Dashboard dibedakan menurut peran:

- **Mahasiswa**: progres pendaftaran, linimasa status berdasarkan data nyata,
  lowongan tersedia, pengumuman, dan tindakan lanjutan.
- **Admin**: antrean verifikasi, pipeline pendaftar, jadwal seleksi dari
  `adminService.seleksi`, lowongan aktif, dan aksi operasional.
- **Dosen**: calon belum dinilai, progres penilaian, aktivitas penilaian
  terbaru dari `dosenService.penilaian`, dan penugasan lowongan.

Seluruh angka dan daftar berasal dari API. Tidak ada data tiruan atau nilai
hardcoded pada antarmuka. Statistik bernilai nol disembunyikan dan diganti
pesan keadaan kosong yang ramah. Endpoint jadwal terdekat belum tersedia untuk
dashboard mahasiswa dan dosen; panel jadwal menampilkan placeholder dari data
API bila ada, atau pesan "Belum ada jadwal ... yang diumumkan" bila tidak ada.
Rute detail pendaftaran pada audit memakai ID uji yang valid; ID yang tidak
ada menghasilkan 404 API yang ditampilkan sebagai keadaan error, bukan cacat
layout.

### 6.2 Penyesuaian Navigasi dan Autentikasi

Halaman login dan registrasi memakai satu `AuthLayout` yang sama: panel kiri
navy berpikan tetap setinggi viewport, sisi form berwarna krem, logo dan tautan
kembali ke beranda di posisi tetap, serta lebar form yang identik. Panel kiri
berisi judul, satu kalimat penjelas, maksimal tiga poin pendek, dan catatan
keamanan singkat. Di bawah 1024 px panel diganti strip logo dan tautan kembali.
Tautan kembali selalu menuju `/` bagian atas, bukan riwayat browser.

Navigasi publik tidak memakai penanda aktif atau scroll-spy. `Beranda` dan logo
kembali ke bagian atas. `Lowongan`, `Alur Seleksi`, dan `Peran` menggulir ke
bagian landing dengan offset tinggi navbar, memakai Lenis bila tersedia dan
`window.scrollTo` dengan `behavior: 'smooth'` bila tidak. Untuk reduced motion,
gulir terjadi seketika. Tidak ada hash pada URL.

Kolom password memakai tombol mata di dalam field, dapat dicapai dengan Tab,
memiliki `aria-label` dan `aria-pressed`, serta tidak menghilangkan fokus atau
pilihan teks saat diklik. Login memiliki satu toggle, registrasi dua toggle
yang berdiri sendiri. Registrasi dikelompokkan menjadi `Akun` dan `Data
akademik` dengan dua kolom pada desktop, satu kolom pada ponsel, penanda
`(opsional)`, alamat dua baris, pesan bantuan password yang tepat, dan fokus
otomatis ke field pertama yang gagal saat pengiriman ditolak.

Verifikasi tambahan dijalankan terhadap build produksi: **46/46 pemeriksaan
autentikasi dan navigasi lolos**, mencakup lebar 320, 375, 768, 1024, 1366,
1440, dan 1920 px, urutan Tab, toggle password, kesetaraan geometri login dan
registrasi, tautan kembali, offset gulir nav, login nyata, registrasi dengan
data unik, fokus error pertama, dan tanpa error konsol. Audit 204/204, target
sentuh 30/30, smoke browser, dan reduced motion juga dijalankan ulang dengan
hasil lolos. `npm run build` berhasil dengan peringatan ukuran chunk yang sudah
ada. Seluruh string antarmuka bebas dari en dash, em dash, dan ` -- `; rentang
tanggal memakai kata `sampai`.

### 6.3 Perapian Dashboard Peran

Topbar dashboard kini satu baris: judul halaman, notifikasi, dan menu akun.
Subjudul `Sistem Rekrutmen Asisten Dosen`, chip peran, dan tombol pencarian
singkat dihapus. Peran tetap tampil di sidebar profil dan menu akun.

Dashboard mahasiswa memuat empat blok: status lamaran dengan enam tahap dan
langkah berikutnya, jadwal bila ada, maksimal tiga lowongan, dan pengumuman
bila ada. Kotak statistik 2x2, riwayat pendaftaran, baris notifikasi, dan teks
kaki halaman dihapus. Bagian `Yang perlu Anda lakukan` kini hanya muncul di
dalam kartu status saat belum ada lamaran atau profil belum lengkap.

Dashboard admin memuat satu blok `Perlu tindakan` yang menggabungkan ringkasan
angka, antrean verifikasi, dan jadwal terdekat. Kotak statistik dan posisi
pendaftar dalam alur digabung. Kolom samping berisi lowongan aktif. `Aksi
cepat`, tabel pendaftaran masuk, dan catatan sumber data dihapus. Sidebar
memakai satu menu `Pengguna`; halaman mahasiswa, dosen, dan akun memakai tab
yang menuju route yang sudah ada.

Dashboard dosen menggabungkan antrean dan progres penilaian dalam satu blok.
Kotak `Belum dinilai` dihapus. Antrean kosong ditampilkan sebagai satu baris
singkat. Jadwal, aktivitas terbaru, dan penugasan tetap dipertahankan. Angka
nol tidak dipakai sebagai statistik pada ketiga dashboard.

Verifikasi produksi: **166/166 pemeriksaan dashboard lolos** pada lebar 375,
768, 1024, dan 1440 px. Pemeriksaan mencakup overflow horizontal, tinggi
topbar, hierarki eyebrow, judul unik, penghapusan elemen duplikat, absennya
tanda pisah, angka nol, dan alur klik utama. Build, 30/30 target sentuh,
smoke browser, dan pemeriksaan aksesibilitas juga lolos.

### 6.4 Hero Landing Premium

Hero landing memakai latar charcoal berlapis dengan grid tipis, kurva SVG,
cahaya kuning redup, dan aksen sage. Tipografi utama memakai Urbanist, sedangkan
frase `lebih terarah.` memakai Playfair Display Italic. Komposisi desktop
memakai kolom teks sekitar 55 persen dan visual proses sekitar 45 persen.

Visual kanan adalah peta proses SVG dengan empat kurva, enam simpul tahap
(Publikasi sampai Pengumuman), garis penghubung, panel informasi mengambang,
dan animasi garis yang halus. Tombol utama `Lihat Lowongan` memakai sudut
terpotong; tombol kedua `Pelajari Alur` menggulir ke bagian alur. Transisi ke
bagian berikutnya memakai garis tipis, label bagian, dan tombol gulir.

Komponen `HeroDotField` dan panel jejak rekrutmen lama dihapus. Baris statistik
hero diganti ringkasan `Enam tahap / Tiga peran / Satu riwayat` agar fokus tetap
pada judul dan dua tombol. Di layar kecil, label tahap dipindahkan ke daftar dua
kolom di bawah visual, animasi latar dan denyut simpul dimatikan, dan gerak
garis diperlambat.

Verifikasi: **88/88 pemeriksaan hero lolos** pada lebar 375, 768, 1024, dan
1440 px, ditambah 46/46 pemeriksaan aksesibilitas dan 66/66 pemeriksaan halaman
publik. Pemeriksaan mencakup overflow, font, komposisi, enam tahap, CTA,
animasi, reduced motion, fokus keyboard, dan alur gulir. Build produksi lolos.

### 6.5 Penanda Nav Publik

Navbar publik memakai satu `activeKey`. Garis aksen tipis berada di satu elemen
bersama dan bergeser 280 ms. Warna teks menu aktif tidak diubah. Route
`/lowongan` memakai `aria-current="page"`, sedangkan bagian landing memakai
`aria-current="location"`. Observasi landing memakai `IntersectionObserver`
dengan `rootMargin: "-40% 0px -55% 0px"`. Klik menu mengunci `activeKey`
langsung sampai gulir mencapai target atau batas 2400 ms. Logo dan `Beranda`
menggulir ke atas tanpa hash. Drawer ponsel memakai garis kiri 4 px dan teks
tebal. Reduced motion mematikan transisi dan langsung menggulir.

Verifikasi: **47/47 pemeriksaan navbar lolos** pada 375 dan 1440 px. Cakupan:
posisi garis, satu item aktif, atribut `aria-current`, gulir atas ke bawah,
klik setiap menu, route `/lowongan`, halaman `/login` dan `/register` tanpa item
aktif, drawer ponsel, reduced motion, dan tanpa error konsol.

### 6.6 Redesign Dashboard Peran

Tiga dashboard memakai tema terang sebagai bawaan, pilihan gelap di topbar,
dan preferensi sistem pada kunjungan pertama. Pilihan disimpan di
`localStorage` dengan kunci `sirad-theme`. Permukaan memakai `rgba` dan
`backdrop-filter: blur(12px)` dengan batas 8 px di ponsel, fallback
`@supports not`, dan fallback `prefers-reduced-transparency`. Latar memakai
satu grid tipis. Kartu, sidebar, dan topbar memakai sudut 12 sampai 14 px tanpa
glow. Tabel, daftar, dan penilaian memakai latar 0,96. Sidebar dikelompokkan,
bisa ciut, dan tiap tautan tetap punya `title` serta `aria-label` saat ciut.
Topbar satu baris memuat judul, pencarian menu, tombol tema, notifikasi, dan
akun.

Grafik dibuat dengan SVG dan CSS tanpa library baru: `AreaChart`,
`DonutChart`, `BarChart`, dan `ProgressRing`. Token `--chart-1` sampai
`--chart-4` dipakai bersama label dan legenda. Tiap grafik memiliki satu
kalimat ringkasan, `role="img"`, `aria-label`, serta tabel tersembunyi.
`AreaChart` dapat dioperasikan dengan Tab dan tombol panah. Animasi masuk
berlangsung 700 ms sekali dan dimatikan oleh reduced motion.

Susunan tiap peran maksimal lima blok pada grid 12 kolom desktop dan satu
kolom ponsel. Admin: tren 28 hari dengan total di header, perlu tindakan,
komposisi status, pelamar dibanding kuota, dan jadwal terdekat maksimal tiga.
Mahasiswa: stepper enam tahap dan langkah berikutnya, jadwal bila ada tanggal,
kelengkapan dokumen bila status verifikasi tersedia, lowongan maksimal tiga,
dan pengumuman bila ada. Dosen: progres penilaian dan rata-rata nilai, antrean
maksimal lima, progres per lowongan, penilaian terbaru dengan rekomendasi
tertulis, serta jadwal bila ada tanggal masa depan.

Data dihitung di klien tanpa endpoint baru:

- Tren 28 hari berasal dari halaman `/admin/pendaftaran` dengan `per_page: 100`
  dan dikelompokkan menurut `tanggal_daftar`. Grafik hanya tampil bila ada
  minimal lima hari dengan pendaftaran.
- Jadwal mahasiswa berasal dari `periode_selesai` lowongan publik. Jadwal dosen
  berasal dari `periode_selesai` penugasan bila tanggalnya masih akan datang.
- Bar kuota memakai `kuota` dan `jumlah_pendaftar`. Field `sisa_kuota` tidak
  dipakai karena API menghitungnya dari pendaftar lulus, bukan pendaftar masuk.

Data yang tidak tersedia di API disembunyikan: endpoint tren harian,
`jadwal_terdekat` pada respons dashboard dosen dan mahasiswa, jumlah pendaftar
pada lowongan publik, dan penyebut nilai global admin. Tidak ada data tiruan
yang ditambahkan.

Verifikasi produksi: **89/89 pemeriksaan dashboard lolos** pada 375, 768,
1024, dan 1440 px untuk tiga peran dalam tema terang dan gelap. Cakupan:
maksimal lima blok, tanpa overflow, satu kalimat ringkasan per grafik, label
grafik minimal 12 px, teks isi minimal 14 px, tanpa en dash, em dash, atau
`--`, kontras AA pada permukaan transparan, keyboard pada `AreaChart`, dan
permukaan padat saat transparansi dikurangi. Audit tambahan **48/48 kontras
AA lolos**, **85/85 pemeriksaan shell tema lolos**, dan uji polling dengan
jam tiris memastikan toast perubahan dan indikator `Diperbarui ... lalu`
muncul. `npm run build` lolos dengan peringatan ukuran chunk yang sudah ada.

### 6.7 Palet Biru dan Putih Tunggal

Seluruh antarmuka memakai satu keluarga warna biru dan putih. Hero tetap
memakai komposisi charcoal editorial sebelumnya, tetapi permukaannya kini
navy tua, tipografinya putih, dan aksennya biru muda. Grid, kurva, simpul,
panel mengambang, dan dua CTA mengikuti aksen yang sama. Nama kelas lama
`hero-glow-yellow` dan `hero-glow-sage` diganti `hero-glow-blue` dan
`hero-glow-ice`.

`tailwind.config.js` memetakan `brand`, `sky`, `emerald`, `amber`, `red`, dan
`violet` ke skala biru. Status tetap dibedakan oleh label dan ikon, bukan warna
hue baru. `navy` memakai skala biru tua. Token `:root` dan `[data-theme='dark']`
memakai biru, putih, dan biru muda untuk latar, teks, garis, sidebar, dan
`--chart-1` sampai `--chart-4`. Kontras tiap seri grafik tetap di atas 3:1.

Halaman publik yang sebelumnya memakai kertas hangat kini memakai
`#f5f8ff`. Favicon sudah memakai navy dan putih sehingga tidak diubah.
Backend, endpoint, route, dan autentikasi tidak tersentuh.

Verifikasi: audit palet **12/12 lolos** pada landing, halaman lowongan,
login, dan tiga dashboard dalam tema terang serta gelap. Audit memeriksa
`color`, `background`, `border`, `fill`, `stroke`, dan `stop-color`, lalu
menandai warna jenuh di luar rentang hue biru 185 sampai 265. Regresi tetap
lolos: navbar 47/47, dashboard 89/89, kontras AA 48/48, shell tema 85/85,
polling dan toast lolos, serta `npm run build` berhasil.

### 6.8 Penyesuaian Prioritas Landing Publik

Hero memakai `min-height: 100svh`. Baris tiga kata, strip bawah, dan label
`Lihat enam tahap` dihapus. Eyebrow kini hanya `Sistem Rekrutmen Asisten Dosen`
tanpa titik. Petunjuk gulir `Gulir ke bawah` berada di dalam layar pertama,
minimal 24 px dari tepi bawah, dan menggulir ke section `alur`. Tombol
`Pelajari Alur` tetap ada. Komposisi SVG, empat kurva, enam simpul, dan panel
mengambang tidak diubah; titik kecil pada panel dihapus. Label SVG kini minimal
12 px pada lebar 375, 768, 1024, 1366, dan 1440 px. Hero muat satu layar pada
375x667, 1366x768, dan 1440x900.

Navbar mengambang di atas hero dengan latar navy `rgb(7 26 56 / 0.62)`,
`backdrop-filter: blur(12px)`, border bawah tipis, teks terang, `Masuk`
sekunder bergaris, dan `Daftar` utama biru. Penanda `[data-hero-end]` di bawah
hero dipantau dengan `IntersectionObserver`. Setelah hero terlewati, navbar
menjadi putih semi-transparan dengan teks gelap. Transisi 280 ms. Satu
indicator tetap bergeser antar menu aktif. Fallback padat tersedia untuk
perangkat tanpa `backdrop-filter` dan `prefers-reduced-transparency`.

Section alur mempertahankan pin dan `pin-spacer` di desktop. `ScrollTrigger.refresh()`
dipanggil setelah font siap dan setelah data lowongan selesai dimuat. Di bawah
1024 px alur menjadi timeline vertikal satu kolom tanpa pin. Pin juga mati pada
`prefers-reduced-motion`. Section peran menjadi satu baris tiga kolom, satu
kolom di mobile, dengan satu kalimat tugas per peran. Hanya Mahasiswa yang
memiliki tombol pendaftaran; Dosen dan Admin memakai satu catatan bersama dan
tautan `Masuk`. Istilah teknis `JWT` dihapus; pembatasan akses sudah tercakup
dalam kalimat peran.

Lowongan landing memiliki tiga keadaan: skeleton saat memuat, pesan kesalahan
dengan tombol `Coba lagi`, dan banner ringkas saat kosong. Banner menjelaskan
penyebab data tidak tampil: endpoint publik hanya menampilkan lowongan
berstatus `aktif` atau `ditutup` dan menutup yang sudah lewat periode, sedangkan
dashboard admin juga menampilkan lowongan `draf`. FAQ mempertahankan kelima
pertanyaan, `aria-expanded`, `aria-controls`, dan pengoperasian keyboard.
Animasi pembukaan 220 ms tidak mengubah atribut `hidden` setelah transisi.

Verifikasi: `prioritycheck` **128/128**, `herofit` **62/62**, hero **96/96**,
aksesibilitas hero **46/46**, navbar **47/47**, publik **66/66**, palet
**12/12**, dashboard **89/89**, kontras AA **48/48**, shell tema **85/85**,
polling dan toast lolos, serta `npm run build` berhasil. Pemeriksaan mencakup
375, 768, 1024, 1366, dan 1440 px, dua keadaan navbar, satu underline aktif,
tanpa overflow horizontal, dan pin alur berjalan di desktop.

Jawaban FAQ yang perlu dikonfirmasi ke pihak kampus:

1. Status biaya pendaftaran: teks menyatakan tidak memungut biaya.
2. Daftar dokumen yang diminta: teks mengarah ke detail tiap lowongan.
3. Waktu tampilnya hasil: teks menyatakan hasil muncul setelah publikasi admin.
4. Penanganan perubahan jadwal: teks menyatakan jadwal dan notifikasi diperbarui admin.
5. Pembatalan pendaftaran: teks mengarah ke administrator kampus.

### 6.9 Ritme Latar Section Landing

Hero, komposisi SVG, dan palet biru putih tidak diubah. Section berikutnya
memakai ritme: Konteks putih, Alur rekrutmen navy, Lowongan putih, Peran biru
pucat, Fitur dan FAQ putih, lalu CTA dan footer navy. Warna pita dipasang pada
elemen `<section>` penuh lebar; seluruh isi memakai satu `.page-section` dengan
`max-width` yang sama.

Konteks memakai grid CSS murni dengan opacity 5 persen, tanpa animasi, dan
`mask-image` radial yang memudar ke tepi. Kolom kiri memiliki satu garis
vertikal tipis hanya pada tampilan desktop. Transisi hero ke Konteks memakai
gradasi pendek 56 px, atau 48 px di mobile, bukan potongan tajam.

Alur rekrutmen memakai navy yang sama dengan hero, grid dengan warna terang
5 persen, dan dua lengkungan statis berupa border CSS beropacity rendah.
Teks judul, peran, nomor tahap, dan isi tahap memakai putih atau biru muda
dengan kontras AA. Garis pemisah tahap memakai `rgb(191 219 254 / 0.4)` agar
tetap terbaca pada latar gelap. Animasi reveal dan pin desktop tidak diubah.

Lowongan dan FAQ tetap putih polos tanpa tekstur. Peran memakai `#e7f0ff`
dengan pemisah vertikal tipis di dua kolom pertama pada desktop dan pemisah
horizontal di mobile. CTA memakai navy dengan lengkungan CSS halus tanpa glow.
Footer memakai navy yang sama dan dipisahkan dari CTA oleh garis tipis 1 px.

Verifikasi `sectionbands` **112/112** pada 375, 768, 1024, dan 1440 px:
warna tiap section sesuai ritme, kontras teks AA di semua section, tidak ada
overflow horizontal, tidak ada jarak antar section, padding tidak melebihi
112 px, dan tekstur grid mengecil menjadi 48 px di mobile. Audit lama tetap
lolos: hero **96/96**, aksesibilitas hero **46/46**, hero fit **62/62**,
prioritas **128/128**, navbar **47/47**, publik **66/66**, palet **12/12**,
dan shell **85/85**. `npm run build` berhasil dengan peringatan ukuran chunk
yang sudah ada.

### 6.10 Tombol Masuk Navbar di Atas Hero

Pada keadaan transparan di atas hero, `Masuk` memakai border putih 1 px dengan
opasitas 45 persen, latar putih 9 persen, teks putih penuh, tinggi 44 px, dan
padding horizontal 16 px. Hover menaikkan latar menjadi 16 persen dan border
menjadi 70 persen. `Daftar` tetap tombol utama biru padat dengan teks putih.
Teks menu memakai putih 88 persen. Latar navbar dinaikkan menjadi navy 66 persen
agar tetap aman di atas area grid dan lengkung SVG.

Setelah hero terlewati, `Masuk` berubah menjadi border navy 25 persen dengan
teks navy dan latar transparan. Hover memakai latar navy 6 persen. Ukuran
tombol tidak berubah antar keadaan, sehingga tidak ada layout shift. Transisi
warna navbar dan tombol memakai 250 ms.

Fokus keyboard memakai outline 2 px dengan offset 2 px. Warnanya `#bfdbfe` pada
keadaan gelap dan `#1d4ed8` pada keadaan terang. Tombol di drawer mobile tetap
memiliki tinggi sentuh minimal 44 px dan kontras AA pada kedua keadaan navbar.

Verifikasi `navbuttons` **60/60** pada lebar 375 dan 1440 px, dengan screenshot
bagian atas halaman dan setelah scroll (`navbuttons-top-*.png` dan
`navbuttons-solid-*.png`). Pemeriksaan mencakup opasitas border dan latar,
warna teks, hover, focus ring, ketinggian tombol, nisbah kontras terhadap
latar hero terburuk, dan tidak adanya perubahan ukuran. Audit lama tetap lolos:
prioritas **128/128**, navbar **47/47**, latar section **112/112**, hero fit
**62/62**, publik **66/66**, aksesibilitas hero **46/46**, palet **12/12**, dan
`npm run build` berhasil.

### 6.11 Perapian Lanjutan Login dan Register

Login dan Register memakai satu `AuthLayout` yang sama. Panel kiri sticky
setinggi layar, lebar 42 persen, grid 48 px, empat ornamen siku, margin kiri,
posisi logo, ukuran judul, dan posisi judul identik di kedua halaman. Isi panel
disusun dengan `justify-between`: logo, judul pendek dengan frasa serif miring,
satu kalimat penjelasan, jalur enam tahap ringkas di bawah, catatan privasi,
lalu hak cipta. Daftar bernomor `01`, `02`, `03` dan istilah `JWT` dihapus.
Catatan privasi memakai teks: "Dokumen Anda tersimpan privat dan hanya dapat
dibuka panitia yang berwenang."

Jalur ringkas memakai komponen `JourneyPath` yang sama dengan hero, dalam
versi `compact` berisi dua lengkung dan enam titik tanpa label, `aria-hidden`,
tanpa animasi, serta opasitas 80 persen. Komponen hero tidak diubah secara
visual. Judul kiri Login tetap "Satu ruang untuk seluruh rekrutmen asisten
dosen." dengan "asisten dosen" memakai serif miring. Judul kiri Register
menjadi "Daftar sekali, pantau seluruh seleksi." dengan "seluruh seleksi"
beraksen serif miring. "Kembali ke Beranda" berada di dalam kolom form, rata
dengan tepi kiri form, di atas eyebrow, dan tinggi sentuhnya 44 px.

Lebar form boleh berbeda: Login `max-w-lg`, Register `max-w-2xl`. Tepi kiri,
jarak atas, dan ukuran judul form sama. Border input memakai `slate-500`
(sekitar 4,7:1 terhadap putih), placeholder memakai warna yang sama, dan teks
bantu memakai `slate-600` berukuran 12 px. Kolom IPK memiliki keterangan
"Skala 4,00". Jarak vertikal form Register dirapatkan agar halaman 1440x1080
tidak melebihi 1120 px tinggi dokumen.

Tombol akun demo diganti tiga tombol kecil bernama Mahasiswa, Dosen, dan
Admin. Tombol hanya tampil saat `import.meta.env.DEV` atau
`VITE_SHOW_DEMO_ACCOUNTS === "true"`. Klik tombol mengisi email dan password,
tetapi password tidak pernah ditampilkan di layar. Build produksi menyembunyikan
tombol ini. Di bawah 1024 px, panel kiri menjadi strip tipis berisi logo dan
tautan kembali; form muncul langsung di bawahnya dan tidak meluber pada lebar
320 px.

Verifikasi `authcheck` **223/223** pada build produksi (1440x900, 1366x768,
375x667, tambahan 320x640 dan 1440x1080) dan **232/232** pada server dev saat
tombol demo diuji. Screenshot tersimpan sebagai `auth-login-1440x900.png`,
`auth-register-1440x900.png`, `auth-login-1366x768.png`,
`auth-register-1366x768.png`, `auth-login-375x667.png`,
`auth-register-375x667.png`, dan `auth-register-1440x1080.png`. Audit lama tetap
lolos: prioritas **128/128**, navbar **47/47**, tombol navbar **60/60**, latar
section **112/112**, hero **96/96**, aksesibilitas hero **46/46**, hero fit
**62/62**, publik **66/66**, palet **12/12**, dashboard **89/89**, kontras AA
**48/48**, shell **85/85**, polling OK, dan `npm run build` berhasil.

### 6.12 Perapian Landing dan Alur Berbasis Jalur

Tombol `Masuk` di navbar transparan memakai teks `#ffffff`, border
`rgb(255 255 255 / 0.6)`, latar `rgb(255 255 255 / 0.12)`, hover latar `0.2`
dan border `0.8`, serta tinggi 42 px. Tidak ada `opacity` pada tombol.
Keadaan solid setelah hero dan focus ring tidak diubah.

Hero tidak memakai glow biru kiri bawah lagi. Petunjuk "Gulir ke bawah" tetap
terlihat tanpa scroll pada 1366x768 dan 1440x900. Angka dan label pada peta
proses dipisahkan, berukuran minimal 12 px setelah penskalaan SVG, dan tidak
saling menimpa pada lebar 375, 768, 1024, 1366, dan 1440 px. Label terakhir
dibiarkan utuh dan rata kanan di dalam `viewBox` agar tidak terpotong.

Bagian Alur tetap memakai latar navy, animasi, dan pin desktop. Enam kartu
diganti jalur dengan enam penanda bernomor, satu penanda di atas setiap tahap.
Penanda aktif mengikuti scroll, berwarna biru terang, dan garis terisi sampai
penanda tersebut. Ujung garis diukur dari tengah penanda pertama dan terakhir
agar tidak meleset akibat `gap` grid. Pada layar di bawah 1024 px, jalur
menjadi vertikal tanpa pin. Untuk `prefers-reduced-motion: reduce`, pin dan
animasi dimatikan, tetapi progres jalur tetap diperbarui lewat listener scroll
pasif. Lengkung hero diulang dengan opasitas 6–10 persen tanpa glow. Peran,
nomor, dan label berukuran minimal 12 px serta lolos AA di atas navy. Tinggi
section mengikuti isi, kecuali ruang scroll yang disengaja untuk animasi.

Bagian "Keunggulan sistem" dihapus. Kalimat privasi tetap berada di bawah tiga
kolom Peran persis sebagai: "Dokumen Anda tersimpan privat, dan setiap
perubahan status diberitahukan lewat notifikasi." Bagian "Tahap yang
dikerjakan" beserta kotak angka 01 sampai 06 dihapus karena sudah dibahas pada
Alur. Setiap kolom Peran kini memuat ikon, nama peran, deskripsi, dan cara akses
yang rata bawah. Tidak ada nomor peran, kotak, kartu, shadow, atau garis horizontal
tambahan; hanya pemisah vertikal tipis antarkolom.

FAQ memakai dua kolom pada desktop: daftar pertanyaan di kiri dan kotak kontak
Bagian Akademik di kanan yang melekat saat scroll. Di bawah 1024 px, kotak
kontak berada setelah daftar. Dua pertanyaan pertama adalah "Apa itu SI RAD?"
dan "Siapa yang dapat mendaftar?". Judul section memakai keluarga display yang
sama dengan hero, weight lebih ringan, tracking rapat. Aksen serif miring hanya
pada satu kata di judul Konteks ("tersebar") dan satu kata di judul CTA
("berikutnya"). CTA memakai navy `#0b2148`, sedikit lebih terang daripada footer
`#071a38`, dipisahkan garis aksen tipis, dan memakai lengkung hero yang sangat
redup tanpa glow.

Verifikasi `landingrefine` **247/247** pada 375x667, 768x900, 1024x768,
1366x768, dan 1440x900. Screenshot tersimpan sebagai `refine-375x667.png`,
`refine-768x900.png`, `refine-1024x768.png`, `refine-1366x768.png`, dan
`refine-1440x900.png`. Audit lain tetap lolos: prioritas **135/135**, tombol
navbar **61/61**, navbar **47/47**, latar section **108/108**, publik
**66/66**, hero **96/96**, aksesibilitas hero **46/46**, hero fit **62/62**,
kontras AA **48/48**, palet **12/12**, shell dashboard **85/85**, dashboard
**89/89**, polling OK, dan `npm run build` berhasil.

Finalisasi auth memakai `AuthPanel` bersama di dalam `AuthShell`: halaman navy
ber-grid halus dengan `min-height: 100svh` dan padding 24 px, kartu terpusat
maksimal 1040 px dengan latar token putih/ivory, border 1 px, radius 4–6 px,
padding 12 px, dan bayangan lembut. Kartu memakai grid 5/7 dan tinggi konstan
`clamp(560px, 72svh, 680px)` untuk Login, Register langkah 1, dan Register
langkah 2. Empat ornamen sudut berada 8 px di luar kartu, panjang 16 px, tebal
1,5 px, dan putih 45–55 persen. Panel navy memakai grid halus plus gradien
linier sangat redup; baris atas berisi logo SIRAD, subtitle 12–13 px, dan pill
“Kembali ke Beranda” tinggi 44 px dengan `white-space: nowrap`, latar putih 12
persen, dan border putih 25 persen. Di bawah lebar panel 480 px, subtitle
disembunyikan dan label pill menjadi “Beranda”.

Blok bawah panel memakai judul 30–34 px dengan satu frasa serif miring biru
muda, deskripsi 15–16 px, dan catatan privasi minimal 12 px yang lolos AA.
Judul Login: “Satu ruang untuk seluruh rekrutmen asisten dosen.” dengan frasa
“asisten dosen”; deskripsi “Kelola lowongan, pendaftaran, seleksi, dan
pengumuman dalam satu sistem.” Judul Register: “Daftar sekali, pantau seluruh
seleksi.” dengan frasa “seluruh seleksi”; deskripsi “Data Anda dipakai untuk
verifikasi dan seleksi.” Catatan kedua halaman persis “Dokumen Anda tersimpan
privat dan hanya dapat dibuka panitia yang berwenang.” Tidak ada path SVG, daftar
langkah, atau teks absolut bertumpuk di panel. `HeroProcessMap` tetap hanya di
halaman landing.

Kolom form memakai blok maksimal 440 px dengan padding horizontal 40–56 px, satu
`h1` berukuran `clamp(28px, 2.6vw, 36px)`, tanpa eyebrow dan tanpa tautan home
di kolom form. Baris pindah halaman langsung di bawah `h1`: Login “Belum punya
akun? Daftar sebagai mahasiswa”; Register “Sudah punya akun? Masuk”. Field
memakai label di atas 14–15 px, tinggi 48 px, border 1 px kontras minimal 3:1,
radius 4–6 px, latar token tinted, teks 16 px, dan ring fokus biru 2 px. Satu-satunya
ikon di dalam field adalah mata password di kanan dengan `aria-label`,
`aria-pressed`, dan tooltip yang berubah. Error berada di bawah field, memakai
ikon plus teks merah AA, `aria-live="polite"`, dan memindahkan fokus ke field
invalid pertama.

Login mempertahankan field Email dan Password, tombol “Masuk” penuh lebar setinggi
48 px, garis tipis, lalu “Butuh bantuan masuk? Hubungi Bagian Akademik” dengan
email Bagian Akademik yang sudah ada. Pesan gagal persis “Email atau password
tidak sesuai. Periksa kembali, lalu coba lagi.”; saat memproses tombol disable
dan teksnya “Memproses...”. Kartu Login muat di 1366x768 tanpa scroll.

Register memakai satu state form dan dua langkah. API dipanggil sekali di akhir
langkah 2 dengan payload yang sama; `konfirmasi` tidak dikirim. Indikator memakai
“Langkah 1 dari 2” / “Langkah 2 dari 2”, nama “Akun” / “Data akademik”, dua
segmen garis tipis, dan `<ol>` dengan `aria-current="step"`. Langkah 1 berisi
Nama lengkap, Email, Password, dan Konfirmasi password dalam satu kolom dengan
helper “Minimal 8 karakter, kombinasi huruf dan angka.” serta tombol “Lanjut”
penuh lebar; Enter menjalankan “Lanjut”, dan field invalid membuat halaman tetap
di langkah 1 dengan fokus pada error pertama. Langkah 2 berisi pasangan
NIM/Program studi, Fakultas/Semester, dan IPK/Nomor HP plus textarea Alamat dua
baris. Penanda `(opsional)` dipakai pada Fakultas, Nomor HP, dan Alamat; hint
“Skala 4,00” dan “Terisi otomatis dari program studi dan dapat diubah” tetap
ada. Tombol “Kembali” sekunder di kiri dan “Buat Akun” primer di kanan; “Kembali”
menjaga semua nilai. Error field langkah 1 dari server mengembalikan ke langkah 1
dan memfokuskan field itu; error lain tetap di langkah 2. Pesan validasi yang
diperbolehkan dipakai persis, termasuk “Nama lengkap wajib diisi.”, “Format email
belum benar.”, “Password minimal 8 karakter dan berisi huruf serta angka.”,
“Konfirmasi password belum sama.”, “NIM wajib diisi.”, dan “IPK harus berupa angka
antara 0 dan 4,00.”

Di bawah 1024 px, kartu penuh lebar tanpa latar navy dan ornamen; panel menjadi
strip navy sekitar 72 px dengan logo di kiri dan pill “Beranda” di kanan. Form
satu kolom dan semua tombol penuh lebar; pasangan langkah 2 bertumpuk di bawah
480 px, tanpa overflow horizontal pada 320 px. Label terhubung, autocomplete
`email`, `current-password`, `new-password`, dan `name` sesuai field, urutan Tab
logis, target sentuh minimal 48 px kecuali pill 44 px, serta status tidak hanya
ditandai warna. Transisi hanya hover, focus, dan fade langkah 150 ms, dan dimatikan
pada `prefers-reduced-motion: reduce`. Tidak ada gradient glow, blob, shadow tebal,
judul lebih dari 40 px, ikon dekoratif, emoji, animasi masuk bertahap, latar
beranimasi, kalimat marketing, atau tanda hubung ganda pada teks yang terlihat.

Verifikasi akhir `authfinalcheck` **855/855** pada 1440x900, 1366x768, 1024x768,
768x900, 375x667, dan 320x640, termasuk zoom 125% dan 150%; pemeriksaan mencakup
geometri konstan, tidak ada tabrakan atau pemotongan teks, tidak ada overflow
pada 320 px, kontras AA, dan alur login/register serta redirect peran. Screenshot
tersimpan sebagai `authfinal-login-*.png`, `authfinal-register-step1-before-*.png`,
`authfinal-register-step2-*.png`, `authfinal-login-zoom-125-*.png`,
`authfinal-login-zoom-150-*.png`, `authfinal-register-zoom-125-*.png`, dan
`authfinal-register-zoom-150-*.png`. Audit `refinecheck`, `authcheck`, dan
`authshellcheck` sudah tidak relevan karena menguji tata letak auth sebelumnya.
Audit lain tetap lolos: `prioritycheck` **135/135**, `landingrefine`
**247/247**, `sectionbands` **108/108**, `publicaudit` **66/66**, `navbuttons`
**61/61**, `contrastcheck` **48/48**, `dashboardcheck` **89/89**, `layoutcheck`
**85/85**, `herocheck` **96/96**, `heroa11y` **46/46**, dan `npm run build`
berhasil dengan peringatan ukuran chunk yang sudah ada sebelumnya.

Jawaban FAQ berikut masih perlu konfirmasi kampus sebelum dipakai sebagai
informasi final: biaya pendaftaran, dokumen yang wajib disiapkan, waktu
pengumuman hasil, alur notifikasi perubahan jadwal, serta kontak dan kebijakan
pembatalan. Data kontak footer masih berupa contoh: `akademik@kampus.ac.id`,
`(022) 123-4567`, dan `Gedung Rektorat`.

## 7. Catatan dan Batasan

- Pengujian memakai server pengembangan Flask dan Vite, bukan konfigurasi
  produksi.
- Data uji ditulis ke database terpisah dan folder `uploads_test`; database
  utama dikembalikan ke kondisi seed bersih setelah pengujian.
- Skenario keamanan mencakup otorisasi dan validasi umum, tetapi bukan
  pengujian penetrasi menyeluruh (mis. fuzzing, pemindaian dependensi).
- Pengujian unggah file memakai berkas PDF contoh berukuran kecil; batas
  ukuran 5 MB dan tipe file divalidasi oleh server.
