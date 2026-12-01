# Deployment Guide (Portfolio)

Dokumen ini untuk deployment portfolio pribadi SIRAD (bukan operasional kampus).

## 1. Model deployment

- **Direkomendasikan:** 1 instance Flask API + 1 reverse proxy (Nginx/Caddy) yang melayani `frontend/dist` dan mem-proxy `/api`.
- **Rate limiter:** in-memory, single-process (`backend/app/routes/auth.py`, `shortcut` comment). Aman untuk 1 instance/1 worker. **Tidak cocok** untuk multi-worker/gunicorn workers>1/load balancer tanpa shared store (Redis). Untuk portfolio 1 instance, batasan ini diterima; jangan aktifkan multi-worker sebelum migrasi ke shared store.
- **JWT:** saat ini di `localStorage` frontend. Risiko XSS tetap ada; mitigasi: CSP ketat di reverse proxy, audit dependency, tidak render HTML mentah.

## 2. Environment variables

Salin `backend/.env.example` ke `backend/.env` dan isi nilai nyata.

| Variabel | Production | Catatan |
| --- | --- | --- |
| `APP_ENV` | `production` | Wajib. Memicu validasi security config. |
| `FLASK_DEBUG` | `0` / tidak diset | Jangan pernah aktif di production. |
| `SECRET_KEY` | random >=32 char | Wajib kuat, berbeda dari JWT. |
| `JWT_SECRET_KEY` | random >=32 char | Wajib eksplisit, kuat, berbeda dari SECRET_KEY. |
| `JWT_ACCESS_TOKEN_HOURS` | `8` (default) | Sesuaikan kebutuhan. |
| `DB_*` | kredensial MySQL | Gunakan user DB least-privilege. |
| `CORS_ORIGINS` | origin frontend produksi | Contoh: `https://demo.example.com`. Tanpa wildcard. |
| `MAX_CONTENT_LENGTH_MB` | `5` (default) | Harus selaras dengan `client_max_body_size` reverse proxy. |
| `UPLOAD_FOLDER` | path privat | Jangan di bawah static/public web root. |
| `CSP_HEADER` | default API-safe | API default: `default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`. CSP SPA HTML diset di reverse proxy. |
| `ENABLE_HSTS` | `true` | Aktifkan hanya jika HTTPS valid di reverse proxy/end-to-end. |

Contoh generate secret:

```powershell
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

## 3. Reverse proxy / HTTPS / CSP

- **HTTPS wajib** di production publik. Set `ENABLE_HSTS=true` setelah HTTPS aktif.
- Set `client_max_body_size` selaras dengan `MAX_CONTENT_LENGTH_MB` (default 5m).
- Set security headers di reverse proxy untuk frontend HTML:

```nginx
# contoh Nginx - sesuaikan origin/API Anda
add_header Content-Security-Policy "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; img-src 'self' data: blob: https:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self' https://api.example.com;" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "no-referrer" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;
```

Catatan CSP: `style-src 'unsafe-inline'` dipertahankan karena gaya inline/runtime yang umum pada stack SPA; review sebelum memperketat. `connect-src` harus memuat origin API produksi.

## 4. Backup dan restore MySQL

Skrip: `backend/scripts/backup_db.ps1`, `backend/scripts/restore_db.ps1`. Membutuhkan `mysqldump` dan `mysql` client di PATH.

### Backup

```powershell
cd backend
.\scripts\backup_db.ps1
# opsional: -EnvFile .\.env -OutputDir .\backups -Database rekrutmen_asisten_dosen
```

Output: `backend/backups/<db>-yyyyMMdd-HHmmss.sql` (termasuk routines/triggers/events).

### Restore (database sementara / recovery)

```powershell
cd backend
.\scripts\restore_db.ps1 -InputFile .\backups\<file>.sql -Database rekrutmen_asisten_dosen_restore_test
```

Skrip akan meminta konfirmasi nama database. **Jangan restore ke DB production tanpa backup baru dan window maintenance.**

### Uji prosedur

Uji minimal sebelum deploy:
1. Backup DB sumber ke file SQL.
2. Restore ke database sementara baru.
3. Verifikasi row count/tabel kunci (`users`, `lowongan`, `pendaftaran`, `dokumen`, `alembic_version`).
4. Hapus database sementara setelah verifikasi.

## 5. Checklist deployment

- [ ] Backup DB production.
- [ ] `APP_ENV=production`, `FLASK_DEBUG=0`, secret kuat/unik.
- [ ] `flask db upgrade` di staging lalu production.
- [ ] Triage legacy `is_hasil` jika DB pernah menjalankan migration lama (lihat `docs/LEGACY-ANNOUNCEMENT-TRIAGE.md`).
- [ ] CORS hanya origin produksi.
- [ ] HTTPS aktif, HSTS aktif setelah verifikasi.
- [ ] Reverse proxy CSP untuk SPA HTML; `client_max_body_size` selaras.
- [ ] Jalankan 1 instance API (rate limiter in-memory).
- [ ] Verifikasi upload, auth, RBAC, dan alur pendaftaran.
- [ ] Uji backup/restore di DB sementara.

## 6. Risiko diterima untuk portfolio

- JWT di `localStorage` (bukan HttpOnly cookie) - mitigasi CSP + no XSS sinks known.
- Rate limiter in-memory - diterima untuk single-instance portfolio.
- Tidak ada shared session/revocation store lintas instance.
- Data seed adalah demo; ganti password/bersihkan data sebelum penggunaan nyata.
