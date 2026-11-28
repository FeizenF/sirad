# DESIGN - Sistem Informasi Rekrutmen Asisten Dosen (SIRAD)

## 1. Informasi Dokumen

| Field | Nilai |
| --- | --- |
| Nama produk | SIRAD, Sistem Informasi Rekrutmen Asisten Dosen |
| Versi dokumen | 1.0 |
| Status | Dokumen desain berdasarkan antarmuka yang sudah dibangun |
| Tanggal | 28 November 2026 |
| Sumber kebenaran | `frontend/src/index.css`, `frontend/tailwind.config.js`, komponen di `frontend/src/`, dan halaman di `frontend/src/pages/` |
| Dokumen terkait | `PRD.MD`, `README.md`, `docs/PENGUJIAN.md` |

DESIGN.MD merangkum bahasa visual, pola tata letak, komponen, dan perilaku antarmuka SIRAD. Fokus desain: sistem akademik yang rapi, profesional, dan tenang, bukan dekorasi yang berlebihan.

## 2. Arah Desain

Konsep yang dipakai:

- Academic management system.
- Dashboard SaaS modern.
- Antarmuka profesional minimalis.
- Editorial accents pada headline publik.
- Responsive web design.

Prinsip:

- Hierarki jelas: judul besar, pengantar pendek, satu ajakan utama per layar.
- Satu blok informasi untuk satu keputusan.
- Ruang kosong disengaja, bukan hasil konten yang terpotong.
- Warna biru menandakan aksi dan status aktif.
- Ikon memakai Lucide React, bukan emoji.
- Animasi mendukung pemahaman, bukan mengalihkan perhatian.
- Semua data berasal dari backend, bukan placeholder statis.

## 3. Identitas Visual

- Nama aplikasi: **SIRAD**.
- Logo mark berbasis ikon `GraduationCap` di dalam kotak biru.
- Hero dan panel auth memakai latar navy tua `#071a38`.
- Aksen editorial memakai `Playfair Display` italik untuk kata kunci tertentu, misalnya `lebih terarah.` dan `berikutnya`.
- Nomor tahap dan label kecil memakai font monospace dengan letter spacing lebar.
- Footer auth menampilkan `© {tahun} SIRAD, Sistem Informasi Rekrutmen Asisten Dosen.`

## 4. Sistem Warna

Warna inti didefinisikan sebagai CSS variable di `frontend/src/index.css`.

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--color-navy` | `#172554` | Identitas utama, panel gelap |
| `--color-blue` | `#2563eb` | Aksen, tombol primer, fokus |
| `--color-paper` | `#f5f8ff` | Latar kolom isian auth dan dashboard terang |
| `--color-auth-page` | `#e7f0ff` | Latar halaman auth |
| `--color-ink` | `#071a38` | Teks kuat pada latar terang |
| `--color-muted` | `#54708f` | Teks sekunder |
| `--color-line` | `#dbeafe` | Garis pemisah |
| `--nav-accent` | `#2563eb` | Indikator navigasi publik |
| `--touch-min` | `44px` | Target sentuh minimum |

Palet dashboard:

| Token terang | Nilai | Token gelap | Nilai |
| --- | --- | --- | --- |
| `--dash-bg` | `#f5f8ff` | `--dash-bg` | `#071a38` |
| `--dash-glass` | `rgb(255 255 255 / 0.78)` | `--dash-glass` | `rgb(11 33 71 / 0.78)` |
| `--dash-solid` | `rgb(255 255 255 / 0.96)` | `--dash-solid` | `rgb(7 26 56 / 0.96)` |
| `--dash-line` | `rgb(30 64 175 / 0.14)` | `--dash-line` | `rgb(191 219 254 / 0.16)` |
| `--dash-ink` | `#12213d` | `--dash-ink` | `#f8fbff` |
| `--dash-ink-soft` | `#3f5578` | `--dash-ink-soft` | `#dbeafe` |
| `--dash-accent` | `#2563eb` | `--dash-accent` | `#93c5fd` |
| `--sidebar-bg` | `rgb(11 33 71 / 0.94)` | `--sidebar-bg` | `rgb(5 17 39 / 0.94)` |

Warna grafik memakai `--chart-1` sampai `--chart-4` dengan gradasi biru, ditambah `--chart-guide` untuk garis pandu.

Catatan implementasi: `tailwind.config.js` menimpa palet `emerald`, `amber`, dan `red` ke keluarga biru. Status badge karenanya memakai varian biru, bukan hijau, kuning, atau merah standar Tailwind.

Mode gelap diaktifkan lewat atribut `data-theme="dark"` pada `<html>`. Pilihan tersimpan di `localStorage` dengan kunci `sirad-theme` dan mengikuti preferensi sistem saat pertama kali dibuka.

## 5. Tipografi

Font dimuat lewat paket `@fontsource-variable`.

| Peran | Font | Pemakaian |
| --- | --- | --- |
| UI | `Inter Variable` | Teks tubuh, label, tabel, form, dashboard |
| Display | `Urbanist Variable` | Judul auth, judul section, headline hero, angka metrik |
| Editorial | `Playfair Display Variable` | Aksen italik pada hero dan CTA |
| Mono | `ui-monospace`, `SFMono-Regular`, `Menlo` | Kode lowongan, nomor tahap, eyebrow mono, marker |

Pengaturan dasar:

- Body: 15 px, line height 1.6, antialiased.
- Heading: letter spacing `-0.028em`.
- Section title: Urbanist, 24 px pada mobile, 30 px pada desktop, line height rapat.
- Eyebrow: 12 px, uppercase, tracking `0.18em`.
- `2xs`: 12 px dengan line height 16 px.

Judul form auth memakai `clamp(28px, 2.4vw, 34px)`, `line-height: 1.15`, Urbanist, dan warna `#0f172a`. Judul panel auth memakai `clamp(30px, 2.4vw, 34px)`, `line-height: 1.14`, dan warna `#f8fbff`.

## 6. Grid, Spacing, dan Permukaan

- Konten publik memakai `.page-section`: `max-width: 80rem`, padding horizontal 16 px pada mobile, 24 px pada `sm`, 32 px pada `lg`, dan padding vertikal `clamp(4rem, 8vw, 7rem)`.
- Dashboard memakai grid 12 kolom pada layar `lg` dengan span 4, 6, 8, dan 12.
- Jarak antar panel dashboard: 20 px.
- Radius card publik: 8 px. Radius panel dashboard: 14 px. Data surface dashboard: 12 px.
- Shadow publik: `soft` dan `card`, keduanya berbasis bayangan slate transparan.
- Breakpoint: `sm` 640 px, `md` 768 px, `lg` 1024 px.
- Jarak antar bagian landing diatur dengan `--space-section`.

Surface umum:

| Kelas | Fungsi |
| --- | --- |
| `.surface` | Kartu putih border slate untuk halaman publik |
| `.dash-panel` | Panel dashboard transparan dengan blur |
| `.dash-panel-solid` | Panel dashboard dengan latar hampir solid |
| `.dash-data-surface` | Permukaan tabel dan daftar data |
| `.metric-strip` | Deretan metrik yang dibagi garis, bukan kartu terpisah |
| `.hairline` | Pemisah tipis antar bagian |

## 7. Komponen UI

Komponen reusable tersedia di `frontend/src/components/`.

| Kelompok | Komponen |
| --- | --- |
| Dasar | `Button`, `Input`, `Badge`, `Avatar`, `Modal`, `Table`, `Pagination`, `FilterBar`, `PageHeader`, `Stepper`, `SegmentedTabs`, `UserTabs` |
| Feedback | `Loading`, `Skeleton`, `EmptyState`, `ErrorState`, `Toast` |
| Dashboard | `DashboardHeader`, `StageStepper`, `BlockCard`, `StatCard`, `DashboardHero`, `NotificationBell` |
| Publik | `HeroProcessMap`, `JourneyPath`, `LowonganStatusBadge`, `SectionIntro` |
| Layout | `PublicLayout`, `DashboardLayout`, `AuthShell`, `AuthPanel` |
| Admin | `LowonganFormModal` |

Pola status badge:

- `.status-neutral`, `.status-info`, `.status-success`, `.status-warning`, `.status-danger`.
- Badge berbentuk pill dengan dot kecil dan teks 12 px.
- Badge lowongan publik memakai `LowonganStatusBadge`.
- Stage stepper memakai tiga kondisi: selesai, aktif, dan belum.

Semua tombol dan tautan penting memiliki tinggi sentuh minimal 44 px lewat `.touch-target` dan aturan `a.min-h-8`, `button.min-h-8`.

## 8. Halaman Publik

### 8.1 Header Navigasi

- Header transparan di atas hero dengan teks putih dan border tipis.
- Header solid putih dengan blur saat menggulir ke bawah.
- Menu: Beranda, Lowongan, Alur Seleksi, Peran.
- Aksi: Masuk dan Daftar sebagai mahasiswa.
- Indikator aktif berupa garis 2 px di bawah menu.
- Drawer mobile memakai latar solid dan border sesuai token navigasi.

### 8.2 Landing Page

Urutan bagian:

1. **Hero** dengan latar `#071a38`, grid halus, glow biru, peta proses berbasis SVG, headline dua baris, dua CTA, dan petunjuk gulir.
2. **Konteks sistem** dengan empat poin dan garis vertikal di desktop.
3. **Alur rekrutmen** dengan enam tahap berlabel 01 sampai 06, latar navy, grid gelap, dan progress track yang mengikuti gulir.
4. **Lowongan terbaru** maksimal tiga item dari API, dengan state loading, error, dan empty.
5. **Tiga peran** dengan kartu Mahasiswa, Dosen, dan Admin, serta CTA registrasi.
6. **FAQ** tujuh item accordion dan panel bantuan sticky di desktop.
7. **CTA akhir** dengan latar `#0b2148`, dua tombol, dan aksen editorial.

### 8.3 Lowongan Publik

- Daftar lowongan memakai filter status dan program studi serta pencarian.
- Detail lowongan menampilkan kode, judul, kuota, periode, status, deskripsi, dan persyaratan.
- CTA masuk atau daftar mengarah ke autentikasi.

## 9. Autentikasi

Halaman Login dan Register memakai `AuthShell`.

Struktur:

- Latar halaman `#e7f0ff`.
- Kartu putih maksimal 1000 px di desktop, radius 8 px, border tipis, dan shadow halus.
- Panel kiri navy memuat logo, judul, dan narasi. Perbandingan grid desktop 4 banding 6.
- Kolom kanan memuat blok form.
- Blok form ditengah horizontal dan vertikal dengan `margin: auto`.
- Lebar maksimal blok: 420 px untuk Login, 520 px untuk Register.
- Kolom kanan memiliki padding atas dan bawah minimal 56 px.
- Judul, pengantar, label, dan kolom sejajar di tepi kiri yang sama.

Aturan tipografi dan jarak auth:

- Judul form: Urbanist, `clamp(28px, 2.4vw, 34px)`, line height 1.15.
- Pengantar: 15 px, warna `#475569`, kontras minimal 4,5:1.
- Judul ke pengantar: 8 px. Pengantar ke elemen pertama form: 32 px.
- Label ke kolom: 8 px. Antar blok kolom: 20 px. Teks bantu: 6 px di bawah kolom.
- Kolom terakhir ke tombol utama: 28 px. Tombol ke tautan pengalih: 24 px.
- Satu garis tipis dengan 24 px di atas dan bawah sebelum baris bantuan.
- Blok demo berjarak 24 px dari bantuan tanpa garis tambahan.
- Kolom isian dan tombol utama selebar blok, tinggi 52 px, teks 16 px.

Khusus Register:

- Urutan: judul, pengantar 8 px di bawahnya, indikator langkah 32 px setelahnya, lalu kolom pertama 20 px setelah indikator.
- Pengantar lama di bawah indikator dihapus.
- Posisi judul dan indikator identik pada langkah 1 dan langkah 2.
- Pada lebar 480 px atau kurang, pengantar memakai `min-height: 3em` agar posisi indikator tidak bergeser saat teks berbeda jumlah baris.
- Tombol Kembali dan Buat Akun berada dalam satu baris di desktop dan bertumpuk dengan jarak 16 px di layar sempit.

Field auth memakai `.auth-field`: tinggi dan min-height 52 px, border slate, latar `--color-paper`, radius 5 px, teks 16 px, fokus border biru dan ring biru muda. State error memakai border merah gelap.

Blok demo Login tampil hanya saat `import.meta.env.DEV` atau `VITE_SHOW_DEMO_ACCOUNTS=true`. Isinya: label `Isi dengan akun demo:`, tiga tombol outline 40 px, dan keterangan `Password tidak ditampilkan.` Berikutnya no divider tambahan.

Kontak bantuan memakai tautan `mailto:akademik@kampus.ac.id`.

## 10. Dashboard

### 10.1 Shell

- Sidebar kiri navy dengan logo, daftar menu per peran, indikator aktif, dan tombol collapse.
- Topbar berisi pencarian, toggle tema, lonceng notifikasi, dan menu profil.
- Area konten memakai latar grid halus dan panel transparan.
- Mode gelap mengubah seluruh token dashboard.
- Sidebar dan topbar tersembunyi saat cetak lewat aturan `@media print`.

### 10.2 Pola Halaman

- Header halaman: eyebrow mono, judul besar, dan deskripsi singkat.
- Ringkasan memakai `.metric-strip` atau `StatCard`.
- Daftar data memakai tabel modern di desktop dan kartu daftar di layar sempit.
- Filter dan pencarian berada di atas tabel.
- Aksi berbahaya memakai modal konfirmasi.
- Setiap aksi menampilkan toast sukses atau error.
- Kondisi kosong, loading, dan error punya komponen khusus.

### 10.3 Peran

| Peran | Fokus visual |
| --- | --- |
| Mahasiswa | Ringkasan status, stage stepper, jadwal, hasil, dokumen |
| Admin | Statistik, grafik, tabel data, form modal, status badge |
| Dosen | Daftar tugas, penilaian empat kriteria, rekomendasi, hasil publik |

### 10.4 Grafik

- Grafik dibangun dengan SVG, bukan library chart eksternal.
- Tersedia line chart dengan crosshair dan tooltip, donut chart dengan legend, bar chart, dan ring progress.
- Warna mengikuti `--chart-1` sampai `--chart-4`.
- Kondisi tanpa data memakai `.chart-empty` dengan pesan dan dot aksen.
- Animasi masuk memakai `chart-enter` 700 ms dan dimatikan saat reduced motion.

## 11. Status, Feedback, dan Edge State

| Kondisi | Perlakuan |
| --- | --- |
| Loading | Skeleton untuk daftar dan halaman, `aria-busy` pada container |
| Error | `.error-state` dengan ikon, pesan, dan tombol ulang |
| Empty | `EmptyState` dengan judul, penjelasan, dan ajakan |
| Validasi | `.field-error` 12 px di bawah field, border field berubah |
| Sukses | Toast dan pembaruan data tanpa reload penuh |
| Akses ditolak | Rute `/unauthorized` dengan pesan dan tautan kembali |
| Tidak ditemukan | Rute `*` dengan halaman 404 |

## 12. Interaksi dan Motion

- GSAP dipakai untuk word reveal pada hero dan transisi tertentu.
- Lenis dipakai untuk smooth scroll publik saat didukung.
- Reveal dilakukan per section, bukan per kata atau per kontrol, agar konten tetap terbaca tanpa JavaScript.
- Hero grid memiliki drift 48 detik, node pulse 3,8 detik, dan float panel 7 detik.
- Flow alur memakai progress berbasis gulir dengan transisi 180 ms.
- FAQ membuka dengan animasi 220 ms.
- Kartu dan panel memakai `fade-in`, `slide-in`, dan `scale-in` sesuai kebutuhan.
- Prefers reduced motion mematikan animasi, smooth scroll, dan efek node.
- Prefers reduced transparency memaksa latar solid pada header dan panel.

## 13. Responsivitas

- Di bawah 1024 px, kartu auth melebar penuh dan panel kiri menjadi strip navynya sendirian.
- Di bawah 1024 px, grid dashboard menjadi satu kolom.
- Di bawah 768 px, legend donut wraps dan chart memakai blur lebih ringan.
- Di bawah 640 px, grid hero memakai ukuran 56 px dan animasi grid dimatikan.
- Tabel publik dan dashboard digantikan kartu daftar pada layar sempit.
- Navbar publik memakai drawer mobile.
- Pasangan field Register bertumpuk dengan jarak 16 px di layar sempit.
- Seluruh tombol dan tautan penting minimal 44 px tingginya.

Viewport yang dipakai dalam verifikasi: 1440x900, 1366x768, dan 375x667 pada zoom 100 persen.

## 14. Aset dan Ikon

- Ikon: `lucide-react` dengan ukuran umum 16 px, 18 px, dan 20 px.
- Favicon: `frontend/public/favicon.svg`.
- Tidak ada emoji sebagai ikon utama.
- Tidak ada gambar hero raster; visual dibangun dengan CSS dan SVG.
- Dokumen pengguna bukan aset publik dan disajikan lewat endpoint privat.

## 15. Peta File Desain

| File | Isi |
| --- | --- |
| `frontend/src/index.css` | CSS variable, komponen kelas, state, animasi, media query, print style |
| `frontend/tailwind.config.js` | Palet warna, font, shadow, spacing, keyframe, dan animasi Tailwind |
| `frontend/src/layouts/PublicLayout.jsx` | Header, drawer, dan footer publik |
| `frontend/src/layouts/DashboardLayout.jsx` | Sidebar, topbar, dan shell dashboard |
| `frontend/src/layouts/AuthShell.jsx` | Kartu auth, panel kiri, dan blok form |
| `frontend/src/pages/LandingPage.jsx` | Bagian hero sampai CTA |
| `frontend/src/pages/auth/LoginPage.jsx` | Form Login dan blok demo |
| `frontend/src/pages/auth/RegisterPage.jsx` | Form Register dua langkah |
| `frontend/src/components/` | Komponen UI reusable |

## 16. Kriteria Visual

- Tidak ada teks terpotong, card menempel di tepi kartu, atau ruang kosong berlebih pada viewport uji.
- Judul form tidak berdesakan dan mengikuti clamp yang ditentukan.
- Kolom form, label, dan judul sejajar di satu tepi kiri.
- Kontras teks sekunder minimal 4,5:1.
- Status dan aksi dibedakan oleh warna, ikon, dan bentuk, bukan hanya warna.
- Mode terang dan gelap keduanya dapat dibaca.
- Animasi tidak menghalangi interaksi dan tidak berjalan saat reduced motion aktif.
- Setiap perubahan layout diverifikasi dengan build dan screenshot pada viewport uji.

## 17. Referensi

- `PRD.MD`: ruang lingkup produk, peran, alur, dan kriteria penerimaan.
- `docs/PENGUJIAN.md`: verifikasi visual dan black box testing.
- `README.md`: teknologi dan cara menjalankan aplikasi.
