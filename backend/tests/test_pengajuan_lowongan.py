import tempfile
import unittest
from datetime import date, timedelta

import app.routes.auth as auth
from flask import g
from app import create_app
from app.models import Dosen, Lowongan, Mahasiswa, PengajuanLowongan, User, utcnow
from extensions import db


class PengajuanLowonganTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.app = create_app(
            type(
                "Cfg",
                (),
                {
                    "ENV": "development",
                    "DEBUG": False,
                    "SECRET_KEY": "test-secret-key-12345678901234567890",
                    "JWT_SECRET_KEY": "test-jwt-secret-12345678901234567890",
                    "JWT_SECRET_KEY_CONFIGURED": True,
                    "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
                    "SQLALCHEMY_TRACK_MODIFICATIONS": False,
                    "SQLALCHEMY_ENGINE_OPTIONS": {},
                    "UPLOAD_FOLDER": self.tmp.name,
                    "MAX_CONTENT_LENGTH": 5 * 1024 * 1024,
                    "CORS_ORIGINS": ["http://localhost"],
                },
            )
        )
        self.ctx = self.app.app_context()
        self.ctx.push()
        db.create_all()

        admin = User(
            nama="Admin", email="admin@example.com", role="admin", is_active=True
        )
        admin.set_password("Admin123!")
        dosen_user = User(
            nama="Budi", email="budi@example.com", role="dosen", is_active=True
        )
        dosen_user.set_password("Dosen123!")
        other_user = User(
            nama="Sari", email="sari@example.com", role="dosen", is_active=True
        )
        other_user.set_password("Dosen123!")
        mhs_user = User(
            nama="Mhs", email="mhs@example.com", role="mahasiswa", is_active=True
        )
        mhs_user.set_password("Mhs12345!")
        db.session.add_all([admin, dosen_user, other_user, mhs_user])
        db.session.flush()
        self.dosen = Dosen(
            user_id=dosen_user.id, nidn="1001", program_studi="Informatika"
        )
        self.other = Dosen(
            user_id=other_user.id, nidn="1002", program_studi="Informatika"
        )
        db.session.add_all([self.dosen, self.other])
        db.session.add(
            Mahasiswa(
                user_id=mhs_user.id,
                nim="2001",
                program_studi="Informatika",
                semester=5,
                ipk=3.0,
            )
        )
        db.session.commit()

        self.client = self.app.test_client()
        self.admin_token = self.login("admin@example.com", "Admin123!")
        self.dosen_token = self.login("budi@example.com", "Dosen123!")
        self.other_token = self.login("sari@example.com", "Dosen123!")
        self.mhs_token = self.login("mhs@example.com", "Mhs12345!")

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()
        self.tmp.cleanup()
        auth._RATE_LIMITS.clear()

    def call(self, method, *args, **kwargs):
        g.pop("current_user", None)
        return getattr(self.client, method)(*args, **kwargs)

    def login(self, email, password):
        res = self.call("post", 
            "/api/auth/login", json={"email": email, "password": password}
        )
        return res.get_json()["data"]["access_token"]

    def auth(self, token):
        return {"Authorization": f"Bearer {token}"}

    def payload(self, judul="Asisten Dosen Struktur Data"):
        today = date.today()
        return {
            "judul": judul,
            "deskripsi": "Membantu pengajaran mata kuliah struktur data.",
            "program_studi": "Informatika",
            "kuota": 2,
            "periode_mulai": today.isoformat(),
            "periode_selesai": (today + timedelta(days=30)).isoformat(),
        }

    def submit(self, token=None):
        res = self.call("post", 
            "/api/dosen/pengajuan",
            headers=self.auth(token or self.dosen_token),
            json=self.payload(),
        )
        self.assertEqual(res.status_code, 201, res.get_json())
        return res.get_json()["data"]

    def test_submit_hidden_from_public_until_approved(self):
        data = self.submit()
        self.assertEqual(data["status"], "diajukan")
        self.assertIsNone(data["lowongan_id"])
        self.assertEqual(Lowongan.query.count(), 0)

        public = self.call("get", "/api/public/lowongan")
        self.assertEqual(public.status_code, 200)
        self.assertEqual(public.get_json()["data"]["items"], [])

        res = self.call("put", 
            f"/api/admin/pengajuan/{data['id']}/setujui",
            headers=self.auth(self.admin_token),
        )
        self.assertEqual(res.status_code, 200, res.get_json())
        pengajuan = db.session.get(PengajuanLowongan, data["id"])
        self.assertEqual(pengajuan.status, "disetujui")
        lowongan = db.session.get(Lowongan, pengajuan.lowongan_id)
        self.assertIsNotNone(lowongan)
        self.assertEqual(lowongan.status, "aktif")

        public = self.call("get", "/api/public/lowongan")
        judul = [item["judul"] for item in public.get_json()["data"]["items"]]
        self.assertIn(data["judul"], judul)

    def test_dosen_only_sees_own_submission(self):
        theirs = self.submit(self.other_token)
        res = self.call("get", 
            f"/api/dosen/pengajuan/{theirs['id']}",
            headers=self.auth(self.dosen_token),
        )
        self.assertEqual(res.status_code, 403)
        res = self.call("get", "/api/dosen/pengajuan", headers=self.auth(self.dosen_token))
        self.assertEqual(res.get_json()["data"]["items"], [])

    def test_reject_requires_reason_and_records_it(self):
        data = self.submit()
        res = self.call("put", 
            f"/api/admin/pengajuan/{data['id']}/tolak",
            headers=self.auth(self.admin_token),
            json={},
        )
        self.assertEqual(res.status_code, 422)
        res = self.call("put", 
            f"/api/admin/pengajuan/{data['id']}/tolak",
            headers=self.auth(self.admin_token),
            json={"alasan_penolakan": "Kuota prodi sudah cukup."},
        )
        self.assertEqual(res.status_code, 200, res.get_json())
        pengajuan = db.session.get(PengajuanLowongan, data["id"])
        self.assertEqual(pengajuan.status, "ditolak")
        self.assertEqual(pengajuan.alasan_penolakan, "Kuota prodi sudah cukup.")
        self.assertEqual(Lowongan.query.count(), 0)

    def test_cannot_process_twice(self):
        data = self.submit()
        first = self.call("put", 
            f"/api/admin/pengajuan/{data['id']}/setujui",
            headers=self.auth(self.admin_token),
        )
        self.assertEqual(first.status_code, 200)
        second = self.call("put", 
            f"/api/admin/pengajuan/{data['id']}/setujui",
            headers=self.auth(self.admin_token),
        )
        self.assertEqual(second.status_code, 409)
        rejected = self.call("put", 
            f"/api/admin/pengajuan/{data['id']}/tolak",
            headers=self.auth(self.admin_token),
            json={"alasan_penolakan": "Terlambat."},
        )
        self.assertEqual(rejected.status_code, 409)
        self.assertEqual(Lowongan.query.count(), 1)

    def test_approved_lowongan_cannot_be_deleted(self):
        data = self.submit()
        res = self.call(
            "put",
            f"/api/admin/pengajuan/{data['id']}/setujui",
            headers=self.auth(self.admin_token),
        )
        self.assertEqual(res.status_code, 200, res.get_json())
        lowongan_id = res.get_json()["data"]["lowongan_id"]

        res = self.call(
            "delete",
            f"/api/admin/lowongan/{lowongan_id}",
            headers=self.auth(self.admin_token),
        )
        self.assertEqual(res.status_code, 409, res.get_json())
        self.assertIsNotNone(db.session.get(Lowongan, lowongan_id))

    def test_dosen_with_pengajuan_cannot_be_deleted(self):
        self.submit()
        res = self.call(
            "delete",
            f"/api/admin/dosen/{self.dosen.id}",
            headers=self.auth(self.admin_token),
        )
        self.assertEqual(res.status_code, 409, res.get_json())
        self.assertIsNotNone(db.session.get(Dosen, self.dosen.id))

    def test_duplicate_generated_code_is_retried_on_approval(self):
        import app.routes.admin as admin

        kode_bentrok = f"AD-{utcnow().year}-001"
        db.session.add(
            Lowongan(
                kode_lowongan=kode_bentrok,
                judul="Lowongan yang sudah ada",
                deskripsi="Lowongan lama untuk memicu kode duplikat.",
                program_studi="Informatika",
                kuota=1,
                periode_mulai=date.today(),
                periode_selesai=date.today() + timedelta(days=30),
                status="aktif",
            )
        )
        db.session.commit()

        data = self.submit()
        calls = {"n": 0}
        reads = []
        real = admin._generate_kode

        def fake_generate(*args, **kwargs):
            calls["n"] += 1
            reads.append(kwargs.get("current_read", False))
            if calls["n"] == 1:
                return kode_bentrok
            return f"AD-{utcnow().year}-099"

        admin._generate_kode = fake_generate
        try:
            res = self.call(
                "put",
                f"/api/admin/pengajuan/{data['id']}/setujui",
                headers=self.auth(self.admin_token),
            )
        finally:
            admin._generate_kode = real

        self.assertEqual(res.status_code, 200, res.get_json())
        self.assertEqual(calls["n"], 2)
        self.assertEqual(reads, [False, True])
        pengajuan = db.session.get(PengajuanLowongan, data["id"])
        self.assertEqual(
            pengajuan.lowongan.kode_lowongan, f"AD-{utcnow().year}-099"
        )

    def test_duplicate_generated_code_is_retried_on_create(self):
        import app.routes.admin as admin

        kode_bentrok = f"AD-{utcnow().year}-001"
        db.session.add(
            Lowongan(
                kode_lowongan=kode_bentrok,
                judul="Lowongan yang sudah ada",
                deskripsi="Lowongan lama untuk memicu kode duplikat.",
                program_studi="Informatika",
                kuota=1,
                periode_mulai=date.today(),
                periode_selesai=date.today() + timedelta(days=30),
                status="aktif",
            )
        )
        db.session.commit()

        calls = {"n": 0}
        reads = []
        real = admin._generate_kode

        def fake_generate(*args, **kwargs):
            calls["n"] += 1
            reads.append(kwargs.get("current_read", False))
            if calls["n"] == 1:
                return kode_bentrok
            return f"AD-{utcnow().year}-099"

        admin._generate_kode = fake_generate
        try:
            res = self.call(
                "post",
                "/api/admin/lowongan",
                headers=self.auth(self.admin_token),
                json={
                    "judul": "Asisten Dosen Jaringan",
                    "deskripsi": "Membantu pengajaran mata kuliah jaringan komputer.",
                    "program_studi": "Informatika",
                    "kuota": 1,
                    "periode_mulai": date.today().isoformat(),
                    "periode_selesai": (
                        date.today() + timedelta(days=30)
                    ).isoformat(),
                },
            )
        finally:
            admin._generate_kode = real

        self.assertEqual(res.status_code, 201, res.get_json())
        self.assertEqual(calls["n"], 2)
        self.assertEqual(reads, [False, True])
        self.assertEqual(
            res.get_json()["data"]["kode_lowongan"], f"AD-{utcnow().year}-099"
        )

    def test_submit_rejects_overlong_fields(self):
        payload = self.payload()
        payload["judul"] = "A" * 181
        res = self.call(
            "post",
            "/api/dosen/pengajuan",
            headers=self.auth(self.dosen_token),
            json=payload,
        )
        self.assertEqual(res.status_code, 422, res.get_json())
        self.assertIn("judul", res.get_json()["errors"])

        payload = self.payload()
        payload["program_studi"] = "B" * 101
        res = self.call(
            "post",
            "/api/dosen/pengajuan",
            headers=self.auth(self.dosen_token),
            json=payload,
        )
        self.assertEqual(res.status_code, 422, res.get_json())
        self.assertIn("program_studi", res.get_json()["errors"])

    def test_admin_lowongan_rejects_overlong_fields(self):
        base = {
            "judul": "Asisten Dosen Jaringan",
            "deskripsi": "Membantu pengajaran mata kuliah jaringan komputer.",
            "program_studi": "Informatika",
            "kuota": 1,
            "periode_mulai": date.today().isoformat(),
            "periode_selesai": (date.today() + timedelta(days=30)).isoformat(),
        }
        payload = {**base, "judul": "A" * 181}
        res = self.call(
            "post",
            "/api/admin/lowongan",
            headers=self.auth(self.admin_token),
            json=payload,
        )
        self.assertEqual(res.status_code, 422, res.get_json())
        self.assertIn("judul", res.get_json()["errors"])

        payload = {**base, "program_studi": "B" * 101}
        res = self.call(
            "post",
            "/api/admin/lowongan",
            headers=self.auth(self.admin_token),
            json=payload,
        )
        self.assertEqual(res.status_code, 422, res.get_json())
        self.assertIn("program_studi", res.get_json()["errors"])

    def test_reject_after_approval_returns_409_before_reason_validation(self):
        data = self.submit()
        res = self.call(
            "put",
            f"/api/admin/pengajuan/{data['id']}/setujui",
            headers=self.auth(self.admin_token),
        )
        self.assertEqual(res.status_code, 200, res.get_json())

        res = self.call(
            "put",
            f"/api/admin/pengajuan/{data['id']}/tolak",
            headers=self.auth(self.admin_token),
            json={},
        )
        self.assertEqual(res.status_code, 409, res.get_json())

    def test_role_guards(self):
        res = self.call("get", 
            "/api/dosen/pengajuan", headers=self.auth(self.mhs_token)
        )
        self.assertEqual(res.status_code, 403)
        res = self.call("get", 
            "/api/admin/pengajuan", headers=self.auth(self.dosen_token)
        )
        self.assertEqual(res.status_code, 403)


if __name__ == "__main__":
    unittest.main()
