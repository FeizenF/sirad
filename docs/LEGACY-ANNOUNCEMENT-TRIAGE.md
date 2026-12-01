# Legacy Announcement Triage (is_hasil)

## Masalah

Migration `4d2f6b8a9c10_add_pengumuman_is_hasil.py` versi lama mengisi `is_hasil = 1` untuk semua pengumuman yang sudah `is_published = 1`. Versi file yang sudah diperbaiki **tidak** melakukan backfill otomatis, tetapi **tidak memperbaiki database yang sudah menjalankan versi lama**.

## Dampak

Pada database yang sudah terlanjur menjalankan migration lama, pengumuman non-hasil yang sudah dipublikasikan bisa ditandai sebagai hasil. Akibatnya status final pendaftaran dapat terlihat oleh mahasiswa sebelum seharusnya.

## Prosedur manual (wajib sebelum deploy/percaya hasil)

1. **Backup database** sebelum pemeriksaan.
2. Identifikasi pengumuman published:
   ```sql
   SELECT id, lowongan_id, judul, is_published, is_hasil, published_at
   FROM pengumuman
   WHERE is_published = 1
   ORDER BY published_at DESC;
   ```
3. Untuk setiap baris, tentukan manual apakah itu pengumuman hasil seleksi.
   - **Jangan** pakai keyword/judul sebagai aturan otomatis.
4. Jika bukan hasil:
   - Unpublish lewat aplikasi admin, atau set data dengan hati-hati lewat SQL yang disetujui DBA:
     ```sql
     UPDATE pengumuman SET is_hasil = 0 WHERE id = <id_non_hasil>;
     ```
   - Verifikasi di UI mahasiswa bahwa status final tidak bocor.
5. Jika memang hasil:
   - Pastikan `is_hasil = 1` dan konten sudah benar.
6. Catat hasil triage (siapa, kapan, ID yang diubah).

## Catatan

- Jangan jalankan UPDATE massal tanpa review baris per baris.
- Jangan hapus pengumuman hanya untuk memperbaiki flag.
- Setelah koreksi, uji endpoint mahasiswa: daftar lowongan, detail lowongan, detail pendaftaran, dan `/mahasiswa/hasil`.
