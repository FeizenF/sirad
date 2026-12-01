import os
import tempfile
import unittest

from app import create_app
from app.models import Dosen, Lowongan, LowonganDosen, User, utcnow
from extensions import db


class PublicPIITests(unittest.TestCase):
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
        user = User(
            nama="Dosen Uji",
            email="dosen@example.com",
            role="dosen",
            is_active=True,
        )
        user.set_password("Password123")
        dosen = Dosen(
            user=user,
            nidn="12345678",
            program_studi="Informatika",
            jabatan_fungsional="Lektor",
            no_hp="08123456789",
        )
        lowongan = Lowongan(
            kode_lowongan="AD-TEST-01",
            judul="Asisten Test",
            deskripsi="Desk",
            program_studi="Informatika",
            kuota=1,
            periode_mulai=utcnow().date(),
            periode_selesai=utcnow().date(),
            status="aktif",
        )
        db.session.add_all([user, dosen, lowongan])
        db.session.flush()
        db.session.add(LowonganDosen(lowongan_id=lowongan.id, dosen_id=dosen.id))
        db.session.commit()
        self.lowongan_id = lowongan.id
        self.client = self.app.test_client()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()
        self.tmp.cleanup()

    def test_public_lowongan_detail_hides_lecturer_pii(self):
        res = self.client.get(f"/api/public/lowongan/{self.lowongan_id}")
        self.assertEqual(res.status_code, 200)
        dosen = res.get_json()["data"]["dosen"][0]
        self.assertEqual(
            set(dosen.keys()),
            {"id", "nama", "program_studi", "jabatan_fungsional"},
        )
        self.assertNotIn("email", dosen)
        self.assertNotIn("nidn", dosen)
        self.assertNotIn("no_hp", dosen)


if __name__ == "__main__":
    unittest.main()