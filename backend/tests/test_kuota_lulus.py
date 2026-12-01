import tempfile
import unittest

import app.routes.auth as auth
from datetime import date

from app import create_app
from app.models import Lowongan, Mahasiswa, Pendaftaran, User
from app.models.pendaftaran import STATUS_DALAM_PROSES_SELEKSI, STATUS_LULUS
from extensions import db


class KuotaLulusTests(unittest.TestCase):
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
        admin = User(nama="Admin", email="admin@example.com", role="admin", is_active=True)
        admin.set_password("Admin123!")
        db.session.add(admin)

        low = Lowongan(
            kode_lowongan="AD-K-01",
            judul="Low",
            deskripsi="Desk",
            program_studi="Informatika",
            kuota=1,
            periode_mulai=date.today(),
            periode_selesai=date.today(),
            status="aktif",
        )
        db.session.add(low)
        db.session.flush()

        self.pids = []
        for i in range(2):
            u = User(nama=f"M{i}", email=f"m{i}@example.com", role="mahasiswa", is_active=True)
            u.set_password("Password123")
            m = Mahasiswa(user=u, nim=f"100{i}", program_studi="Informatika", semester=5, ipk=3.0)
            db.session.add_all([u, m])
            db.session.flush()
            p = Pendaftaran(mahasiswa_id=m.id, lowongan_id=low.id, status=STATUS_DALAM_PROSES_SELEKSI)
            db.session.add(p)
            db.session.flush()
            self.pids.append(p.id)
        db.session.commit()
        self.client = self.app.test_client()
        res = self.client.post("/api/auth/login", json={"email": "admin@example.com", "password": "Admin123!"})
        self.admin_token = res.get_json()["data"]["access_token"]

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()
        self.tmp.cleanup()
        auth._RATE_LIMITS.clear()

    def test_second_lulus_rejected_when_kuota_full(self):
        res = self.client.put(
            f"/api/admin/pendaftaran/{self.pids[0]}/status",
            headers={"Authorization": f"Bearer {self.admin_token}"},
            json={"status": STATUS_LULUS},
        )
        self.assertEqual(res.status_code, 200)
        res = self.client.put(
            f"/api/admin/pendaftaran/{self.pids[1]}/status",
            headers={"Authorization": f"Bearer {self.admin_token}"},
            json={"status": STATUS_LULUS},
        )
        self.assertEqual(res.status_code, 409)


if __name__ == "__main__":
    unittest.main()
