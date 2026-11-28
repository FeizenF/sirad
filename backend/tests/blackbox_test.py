"""Black Box Testing end-to-end untuk SIRAD.

Skrip ini menguji aplikasi melalui HTTP API publik (tanpa mengimpor kode
aplikasi), mencakup autentikasi, RBAC, CRUD lowongan, pendaftaran, upload
dokumen, verifikasi, penjadwalan seleksi, penilaian dosen, penetapan hasil,
publikasi pengumuman, keamanan berkas, dan validasi form.

Prasyarat:
    1. MySQL berjalan dan database uji bersih (lihat docs/PENGUJIAN.md).
    2. Backend berjalan dengan database tersebut dan sudah di-seed.
       Contoh:
           $env:DB_NAME = 'rekrutmen_asisten_dosen_test'
           python -m flask --app run.py db upgrade
           python -m flask --app run.py seed
           python -m flask --app run.py run --port 5001
    3. Jalankan:
           python tests/blackbox_test.py
       atau dengan URL lain:
           $env:BASE_URL = 'http://127.0.0.1:5001/api'
           python tests/blackbox_test.py

Hasil ditampilkan sebagai tabel PASS/FAIL dan exit code 1 bila ada kegagalan.
"""

import json
import os
import sys
import uuid
from datetime import date, timedelta
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

BASE_URL = os.getenv("BASE_URL", "http://127.0.0.1:5001/api").rstrip("/")
TIMEOUT = 20

ACCOUNTS = {
    "admin": ("admin@kampus.ac.id", "Admin123!"),
    "dosen": ("budi@kampus.ac.id", "Dosen123!"),
    "dosen2": ("sari@kampus.ac.id", "Dosen123!"),
    "mahasiswa": ("mahasiswa@kampus.ac.id", "Mhs123!"),
    "mahasiswa2": ("rina@kampus.ac.id", "Mhs123!"),
}

RESULTS = []
TOKENS = {}


# ---------------------------------------------------------------------------
# HTTP helpers (stdlib only)
# ---------------------------------------------------------------------------


def call(method, path, token=None, json_body=None, raw_body=None, content_type=None):
    """Return (status_code, parsed_json_or_bytes_or_text, headers)."""
    url = f"{BASE_URL}{path}"
    headers = {"Accept": "application/json"}
    data = None

    if json_body is not None:
        data = json.dumps(json_body).encode("utf-8")
        headers["Content-Type"] = "application/json"
    elif raw_body is not None:
        data = raw_body
        if content_type:
            headers["Content-Type"] = content_type

    if token:
        headers["Authorization"] = f"Bearer {token}"

    request = Request(url, data=data, headers=headers, method=method)
    try:
        with urlopen(request, timeout=TIMEOUT) as response:
            status = response.status
            payload = response.read()
            response_headers = dict(response.headers)
    except HTTPError as error:
        status = error.code
        payload = error.read()
        response_headers = dict(error.headers or {})
    except URLError as error:
        raise SystemExit(
            f"Tidak dapat terhubung ke {url}: {error.reason}. "
            "Pastikan backend uji berjalan (lihat docstring)."
        ) from error

    content_type_header = response_headers.get("Content-Type", "")
    if "application/json" in content_type_header:
        try:
            return status, json.loads(payload.decode("utf-8")), response_headers
        except json.JSONDecodeError:
            return status, payload, response_headers
    return status, payload, response_headers


def multipart(fields, filename, content, content_type="application/pdf"):
    boundary = f"----SIRAD{uuid.uuid4().hex}"
    lines = []
    for name, value in fields.items():
        lines.append(f"--{boundary}\r\n")
        lines.append(f'Content-Disposition: form-data; name="{name}"\r\n\r\n')
        lines.append(f"{value}\r\n")
    lines.append(f"--{boundary}\r\n")
    lines.append(
        f'Content-Disposition: form-data; name="file"; filename="{filename}"\r\n'
    )
    lines.append(f"Content-Type: {content_type}\r\n\r\n")
    body = "".join(lines).encode("utf-8") + content + f"\r\n--{boundary}--\r\n".encode()
    return body, f"multipart/form-data; boundary={boundary}"


def record(test_id, name, expected, response, predicate=None, note=""):
    status, body, _ = response
    passed = status == expected and (predicate(body) if predicate else True)
    message = body.get("message") if isinstance(body, dict) else ""
    RESULTS.append(
        {
            "id": test_id,
            "name": name,
            "expected": str(expected),
            "actual": str(status),
            "passed": passed,
            "note": note or message,
        }
    )
    print(
        f"[{'PASS' if passed else 'FAIL'}] {test_id:<5} {name:<58} "
        f"HTTP {status} (harap {expected})"
    )
    if not passed:
        print(f"       respons: {body}")
    return body


def items(body):
    return (body or {}).get("data", {}).get("items", [])


def data(body):
    return (body or {}).get("data")


def login(email, password):
    return call("POST", "/auth/login", json_body={"email": email, "password": password})


# ---------------------------------------------------------------------------
# Skenario pengujian
# ---------------------------------------------------------------------------


def main():
    today = date.today()
    mulai = (today - timedelta(days=1)).isoformat()
    selesai = (today + timedelta(days=30)).isoformat()

    # 1. Kesehatan layanan & autentikasi dasar
    record("T01", "Health check API tersedia", 200, call("GET", "/health"))

    record(
        "T02",
        "Login dengan password salah ditolak",
        401,
        login(ACCOUNTS["admin"][0], "PasswordSalah!"),
    )

    for key, (email, password) in ACCOUNTS.items():
        response = login(email, password)
        body = record(f"T03-{key}", f"Login akun seed {key}", 200, response)
        token = (data(body) or {}).get("access_token")
        if token:
            TOKENS[key] = token

    if len(TOKENS) < len(ACCOUNTS):
        raise SystemExit("Login akun seed gagal; pastikan database sudah di-seed.")

    # 2. Registrasi, validasi, dan token
    suffix = uuid.uuid4().hex[:6]
    email_baru = f"uji.{suffix}@kampus.ac.id"
    nim_baru = f"2099{suffix[:4]}"
    registrasi = call(
        "POST",
        "/auth/register",
        json_body={
            "nama": "Mahasiswa Pengujian",
            "email": email_baru,
            "password": "Uji123!ok",
            "nim": nim_baru,
            "program_studi": "Informatika",
            "fakultas": "Fakultas Teknik",
            "semester": 5,
            "ipk": 3.5,
            "no_hp": "081200009999",
            "alamat": "Jl. Pengujian No. 1",
        },
    )
    body = record("T04", "Registrasi mahasiswa baru", 201, registrasi)
    TOKENS["baru"] = (data(body) or {}).get("access_token")

    record(
        "T05",
        "Registrasi email duplikat ditolak",
        422,
        call(
            "POST",
            "/auth/register",
            json_body={
                "nama": "Mahasiswa Duplikat",
                "email": email_baru,
                "password": "Uji123!ok",
                "nim": f"2098{suffix[:4]}",
                "program_studi": "Informatika",
                "semester": 5,
                "ipk": 3.5,
            },
        ),
    )

    record(
        "T06",
        "Validasi form registrasi (email & password lemah)",
        422,
        call(
            "POST",
            "/auth/register",
            json_body={
                "nama": "X",
                "email": "bukan-email",
                "password": "123",
                "nim": "1",
                "program_studi": "",
                "semester": 99,
                "ipk": 9,
            },
        ),
    )

    record(
        "T07",
        "Akses API tanpa token ditolak",
        401,
        call("GET", "/mahasiswa/dashboard"),
    )

    # 3. RBAC
    record(
        "T08",
        "Mahasiswa tidak dapat membuka dashboard admin",
        403,
        call("GET", "/admin/dashboard", TOKENS["baru"]),
    )
    record(
        "T09",
        "Mahasiswa tidak dapat membuka dashboard dosen",
        403,
        call("GET", "/dosen/dashboard", TOKENS["baru"]),
    )
    record(
        "T10",
        "Dosen tidak dapat membuka data pendaftaran admin",
        403,
        call("GET", "/admin/pendaftaran", TOKENS["dosen"]),
    )

    # 4. Profil mahasiswa
    record(
        "T11",
        "Mahasiswa memperbarui profil akademik",
        200,
        call(
            "PUT",
            "/mahasiswa/profil",
            TOKENS["baru"],
            json_body={"no_hp": "081277778888", "semester": 6, "ipk": 3.66},
        ),
        lambda body: data(body).get("semester") == 6,
    )

    # 5. Pengelolaan lowongan oleh admin
    _, dosen_list, _ = call("GET", "/admin/dosen?per_page=100", TOKENS["admin"])
    dosen_items = items(dosen_list)
    dosen_budi = next(
        (item for item in dosen_items if item.get("email") == ACCOUNTS["dosen"][0]),
        None,
    )
    if not dosen_budi:
        raise SystemExit("Data dosen seed tidak ditemukan.")

    lowongan_baru = call(
        "POST",
        "/admin/lowongan",
        TOKENS["admin"],
        json_body={
            "kode_lowongan": f"AD-UJI-{suffix.upper()}",
            "judul": "Asisten Dosen Pengujian Black Box",
            "deskripsi": (
                "Lowongan pengujian otomatis untuk memverifikasi alur rekrutmen "
                "asisten dosen dari pendaftaran sampai pengumuman hasil."
            ),
            "program_studi": "Informatika",
            "kuota": 2,
            "periode_mulai": mulai,
            "periode_selesai": selesai,
            "status": "aktif",
        },
    )
    body = record("T12", "Admin membuat lowongan baru", 201, lowongan_baru)
    lowongan = data(body) or {}
    lowongan_id = lowongan.get("id")

    record(
        "T13",
        "Kode lowongan duplikat ditolak",
        422,
        call(
            "POST",
            "/admin/lowongan",
            TOKENS["admin"],
            json_body={
                "kode_lowongan": lowongan.get("kode_lowongan"),
                "judul": "Lowongan Duplikat",
                "deskripsi": "Deskripsi pengujian yang cukup panjang untuk validasi.",
                "program_studi": "Informatika",
                "kuota": 1,
                "periode_mulai": mulai,
                "periode_selesai": selesai,
            },
        ),
    )

    record(
        "T14",
        "Admin memperbarui kuota lowongan",
        200,
        call(
            "PUT",
            f"/admin/lowongan/{lowongan_id}",
            TOKENS["admin"],
            json_body={"kuota": 3},
        ),
        lambda body: data(body).get("kuota") == 3,
    )

    syarat_wajib = call(
        "POST",
        f"/admin/lowongan/{lowongan_id}/persyaratan",
        TOKENS["admin"],
        json_body={
            "nama": "CV Pengujian",
            "deskripsi": "Curriculum Vitae untuk pengujian.",
            "wajib": True,
        },
    )
    body = record("T15", "Admin menambah persyaratan wajib", 201, syarat_wajib)
    syarat_wajib_id = (data(body) or {}).get("id")

    syarat_opsional = call(
        "POST",
        f"/admin/lowongan/{lowongan_id}/persyaratan",
        TOKENS["admin"],
        json_body={
            "nama": "Sertifikat Pengujian",
            "deskripsi": "Sertifikat pendukung (opsional).",
            "wajib": False,
        },
    )
    body = record("T16", "Admin menambah persyaratan opsional", 201, syarat_opsional)
    syarat_opsional_id = (data(body) or {}).get("id")

    record(
        "T17",
        "Admin menugaskan dosen penilai",
        200,
        call(
            "PUT",
            f"/admin/lowongan/{lowongan_id}/dosen",
            TOKENS["admin"],
            json_body={"dosen_ids": [dosen_budi["id"]]},
        ),
        lambda body: len(data(body) or []) == 1,
    )

    # 6. Pendaftaran mahasiswa dan upload dokumen
    record(
        "T18",
        "Mahasiswa melihat lowongan aktif",
        200,
        call("GET", "/mahasiswa/lowongan?per_page=50", TOKENS["baru"]),
        lambda body: any(item["id"] == lowongan_id for item in items(body)),
    )

    pendaftaran_response = call(
        "POST",
        "/mahasiswa/pendaftaran",
        TOKENS["baru"],
        json_body={"lowongan_id": lowongan_id},
    )
    body = record("T19", "Mahasiswa mendaftar lowongan", 201, pendaftaran_response)
    pendaftaran_id = (data(body) or {}).get("id")

    record(
        "T20",
        "Pendaftaran ganda pada lowongan sama ditolak",
        409,
        call(
            "POST",
            "/mahasiswa/pendaftaran",
            TOKENS["baru"],
            json_body={"lowongan_id": lowongan_id},
        ),
    )

    record(
        "T21",
        "Verifikasi lolos ditolak saat berkas belum lengkap",
        400,
        call(
            "PUT",
            f"/admin/pendaftaran/{pendaftaran_id}/verifikasi",
            TOKENS["admin"],
            json_body={"status": "lolos_administrasi"},
        ),
    )

    invalid_upload_body, invalid_upload_type = multipart(
        {"persyaratan_id": str(syarat_wajib_id)},
        "virus.txt",
        b"bukan file yang diizinkan",
        "text/plain",
    )
    record(
        "T22",
        "Upload format file terlarang ditolak",
        400,
        call(
            "POST",
            f"/mahasiswa/pendaftaran/{pendaftaran_id}/dokumen",
            TOKENS["baru"],
            raw_body=invalid_upload_body,
            content_type=invalid_upload_type,
        ),
    )

    pdf_bytes = (
        b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
        b"2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
        b"3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\n"
        b"trailer<</Root 1 0 R>>\n%%EOF\n"
    )
    upload_body, upload_type = multipart(
        {"persyaratan_id": str(syarat_wajib_id)},
        "CV_Pengujian.pdf",
        pdf_bytes,
    )
    body = record(
        "T23",
        "Mahasiswa mengunggah dokumen wajib (PDF)",
        200,
        call(
            "POST",
            f"/mahasiswa/pendaftaran/{pendaftaran_id}/dokumen",
            TOKENS["baru"],
            raw_body=upload_body,
            content_type=upload_type,
        ),
        lambda body: (data(body) or {}).get("dokumen_lengkap") is True,
    )
    dokumen_id = ((data(body) or {}).get("dokumen") or {}).get("id")

    upload_body2, upload_type2 = multipart(
        {"persyaratan_id": str(syarat_opsional_id)},
        "Sertifikat_Pengujian.pdf",
        pdf_bytes,
    )
    record(
        "T24",
        "Mahasiswa mengunggah dokumen opsional",
        200,
        call(
            "POST",
            f"/mahasiswa/pendaftaran/{pendaftaran_id}/dokumen",
            TOKENS["baru"],
            raw_body=upload_body2,
            content_type=upload_type2,
        ),
    )

    # 7. Keamanan akses dokumen privat
    record(
        "T25",
        "Dokumen privat tidak dapat diakses tanpa token",
        401,
        call("GET", f"/files/dokumen/{dokumen_id}"),
    )
    record(
        "T26",
        "Mahasiswa lain tidak dapat mengunduh dokumen",
        403,
        call("GET", f"/files/dokumen/{dokumen_id}", TOKENS["mahasiswa2"]),
    )
    record(
        "T27",
        "Dosen yang tidak ditugaskan tidak dapat mengunduh dokumen",
        403,
        call("GET", f"/files/dokumen/{dokumen_id}", TOKENS["dosen2"]),
    )
    record(
        "T28",
        "Pemilik dokumen dapat mengunduh berkas",
        200,
        call("GET", f"/files/dokumen/{dokumen_id}", TOKENS["baru"]),
    )
    record(
        "T29",
        "Dosen penilai dapat mengunduh dokumen",
        200,
        call("GET", f"/files/dokumen/{dokumen_id}", TOKENS["dosen"]),
    )

    # 8. Verifikasi, penjadwalan, dan penilaian
    body = record(
        "T30",
        "Admin meloloskan pendaftar setelah berkas lengkap",
        200,
        call(
            "PUT",
            f"/admin/pendaftaran/{pendaftaran_id}/verifikasi",
            TOKENS["admin"],
            json_body={
                "status": "lolos_administrasi",
                "catatan": "Berkas lengkap dan valid.",
            },
        ),
        lambda body: data(body).get("status") == "lolos_administrasi",
    )

    body = record(
        "T31",
        "Admin membuat jadwal seleksi",
        201,
        call(
            "POST",
            "/admin/seleksi",
            TOKENS["admin"],
            json_body={
                "pendaftaran_id": pendaftaran_id,
                "tahap": "Wawancara",
                "jadwal": f"{(today + timedelta(days=3)).isoformat()}T09:00",
                "tempat": "Ruang Pengujian",
                "catatan": "Wawancara teknis.",
            },
        ),
    )
    seleksi_id = (data(body) or {}).get("id")

    record(
        "T32",
        "Status otomatis menjadi Dalam Proses Seleksi",
        200,
        call(
            "GET",
            f"/admin/pendaftaran/{pendaftaran_id}",
            TOKENS["admin"],
        ),
        lambda body: data(body).get("status") == "dalam_proses_seleksi",
    )

    record(
        "T33",
        "Penilaian dengan nilai di luar 0-100 ditolak",
        422,
        call(
            "POST",
            "/dosen/penilaian",
            TOKENS["dosen"],
            json_body={
                "pendaftaran_id": pendaftaran_id,
                "nilai_akademik": 120,
                "nilai_komunikasi": 80,
                "nilai_teknis": 80,
                "nilai_sikap": 80,
                "rekomendasi": "direkomendasikan",
            },
        ),
    )

    body = record(
        "T34",
        "Dosen menyimpan penilaian calon asisten",
        201,
        call(
            "POST",
            "/dosen/penilaian",
            TOKENS["dosen"],
            json_body={
                "pendaftaran_id": pendaftaran_id,
                "nilai_akademik": 90,
                "nilai_komunikasi": 85,
                "nilai_teknis": 88,
                "nilai_sikap": 92,
                "rekomendasi": "direkomendasikan",
                "catatan": "Kandidat kuat dan komunikatif.",
            },
        ),
        lambda body: data(body).get("rata_rata") == 88.75,
    )
    penilaian_id = (data(body) or {}).get("id")

    record(
        "T35",
        "Penilaian ganda oleh dosen yang sama ditolak",
        409,
        call(
            "POST",
            "/dosen/penilaian",
            TOKENS["dosen"],
            json_body={
                "pendaftaran_id": pendaftaran_id,
                "nilai_akademik": 80,
                "nilai_komunikasi": 80,
                "nilai_teknis": 80,
                "nilai_sikap": 80,
                "rekomendasi": "dipertimbangkan",
            },
        ),
    )

    record(
        "T36",
        "Dosen memperbarui penilaian",
        200,
        call(
            "PUT",
            f"/dosen/penilaian/{penilaian_id}",
            TOKENS["dosen"],
            json_body={
                "nilai_akademik": 91,
                "nilai_komunikasi": 86,
                "nilai_teknis": 89,
                "nilai_sikap": 93,
                "rekomendasi": "direkomendasikan",
                "catatan": "Penilaian diperbarui setelah wawancara.",
            },
        ),
        lambda body: data(body).get("nilai_akademik") == 91,
    )

    _, seeded_lowongan, _ = call("GET", "/admin/lowongan?search=AD-2026-002", TOKENS["admin"])
    seeded_id = (items(seeded_lowongan) or [{}])[0].get("id")
    record(
        "T37",
        "Dosen tidak dapat membuka lowongan yang bukan tugasnya",
        403,
        call("GET", f"/dosen/lowongan/{seeded_id}", TOKENS["dosen"]),
    )

    # 9. Hasil akhir, masking, dan pengumuman
    body = record(
        "T38",
        "Admin menetapkan status akhir Lulus",
        200,
        call(
            "PUT",
            f"/admin/pendaftaran/{pendaftaran_id}/status",
            TOKENS["admin"],
            json_body={"status": "lulus", "catatan": "Lulus seleksi."},
        ),
        lambda body: data(body).get("status") == "lulus",
    )

    record(
        "T39",
        "Hasil akhir disembunyikan sebelum pengumuman dipublikasikan",
        200,
        call(
            "GET",
            f"/mahasiswa/pendaftaran/{pendaftaran_id}",
            TOKENS["baru"],
        ),
        lambda body: data(body).get("status") == "dalam_proses_seleksi"
        and data(body).get("hasil_dipublikasikan") is False
        and "penilaian" not in data(body)
        and data(body).get("rata_rata_nilai") is None,
    )

    pengumuman = call(
        "POST",
        "/admin/pengumuman",
        TOKENS["admin"],
        json_body={
            "lowongan_id": lowongan_id,
            "judul": "Pengumuman Hasil Seleksi Pengujian",
            "isi": "Hasil seleksi asisten dosen pengujian telah ditetapkan.",
        },
    )
    body = record("T40", "Admin membuat pengumuman hasil", 201, pengumuman)
    pengumuman_id = (data(body) or {}).get("id")

    record(
        "T41",
        "Admin mempublikasikan pengumuman",
        200,
        call(
            "PUT",
            f"/admin/pengumuman/{pengumuman_id}/publish",
            TOKENS["admin"],
            json_body={"is_published": True},
        ),
        lambda body: data(body).get("is_published") is True,
    )

    record(
        "T42",
        "Mahasiswa melihat hasil final setelah publikasi",
        200,
        call(
            "GET",
            f"/mahasiswa/pendaftaran/{pendaftaran_id}",
            TOKENS["baru"],
        ),
        lambda body: data(body).get("status") == "lulus"
        and data(body).get("hasil_dipublikasikan") is True
        and len(data(body).get("penilaian") or []) > 0
        and data(body).get("rata_rata_nilai") is not None,
    )

    record(
        "T43",
        "Hasil seleksi tampil pada halaman hasil mahasiswa",
        200,
        call("GET", "/mahasiswa/hasil", TOKENS["baru"]),
        lambda body: any(
            entry["pendaftaran"]["id"] == pendaftaran_id for entry in (data(body) or [])
        ),
    )

    record(
        "T44",
        "Dosen melihat hasil seleksi yang telah dipublikasikan",
        200,
        call("GET", "/dosen/hasil", TOKENS["dosen"]),
        lambda body: any(
            entry["pengumuman"]["id"] == pengumuman_id for entry in (data(body) or [])
        ),
    )

    # 10. Notifikasi dan integritas data
    record(
        "T45",
        "Mahasiswa menerima notifikasi perubahan status",
        200,
        call("GET", "/notifikasi?limit=100", TOKENS["baru"]),
        lambda body: len(items(body)) > 0,
    )

    record(
        "T46",
        "Lowongan dengan pendaftar tidak dapat dihapus",
        409,
        call("DELETE", f"/admin/lowongan/{lowongan_id}", TOKENS["admin"]),
    )

    record(
        "T47",
        "Persyaratan dengan dokumen tidak dapat dihapus",
        409,
        call("DELETE", f"/admin/persyaratan/{syarat_wajib_id}", TOKENS["admin"]),
    )

    record(
        "T48",
        "Jadwal seleksi dapat diperbarui",
        200,
        call(
            "PUT",
            f"/admin/seleksi/{seleksi_id}",
            TOKENS["admin"],
            json_body={"status": "selesai", "catatan": "Wawancara selesai."},
        ),
        lambda body: data(body).get("status") == "selesai",
    )

    # 11. Logout & token blocklist
    record("T49", "Logout mengakhiri sesi", 200, call("POST", "/auth/logout", TOKENS["admin"]))
    record(
        "T50",
        "Token yang sudah logout tidak dapat digunakan",
        401,
        call("GET", "/auth/me", TOKENS["admin"]),
    )

    # Ringkasan
    passed = sum(1 for row in RESULTS if row["passed"])
    failed = len(RESULTS) - passed
    print("\n" + "=" * 78)
    print(f"Total skenario: {len(RESULTS)} | PASS: {passed} | FAIL: {failed}")
    print("=" * 78)
    if failed:
        print("\nSkenario gagal:")
        for row in RESULTS:
            if not row["passed"]:
                print(
                    f"  {row['id']} - {row['name']} "
                    f"(harap {row['expected']}, aktual {row['actual']})"
                )
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
