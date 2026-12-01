import tempfile
import unittest

from app import create_app
from app.models import Lowongan, Mahasiswa, Pendaftaran, Pengumuman, User, utcnow
from app.models.pendaftaran import STATUS_LULUS
from extensions import db


class AnnouncementVisibilityTests(unittest.TestCase):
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
        user = User(nama="Mhs", email="mhs@example.com", role="mahasiswa", is_active=True)
        user.set_password("Password123")
        mhs = Mahasiswa(user=user, nim="12345678", program_studi="Informatika", semester=5, ipk=3.5)
        low = Lowongan(
            kode_lowongan="AD-T-01",
            judul="Low",
            deskripsi="D",
            program_studi="Informatika",
            kuota=1,
            periode_mulai=utcnow().date(),
            periode_selesai=utcnow().date(),
            status="aktif",
        )
        db.session.add_all([user, mhs, low])
        db.session.flush()
        p = Pendaftaran(mahasiswa_id=mhs.id, lowongan_id=low.id, status=STATUS_LULUS)
        pub = Pengumuman(lowongan_id=low.id, judul="Jadwal", isi="Info", is_hasil=False, is_published=True, published_at=utcnow())
        db.session.add_all([p, pub])
        db.session.commit()
        self.pendaftaran = p
        self.client = self.app.test_client()
        # login
        res = self.client.post("/api/auth/login", json={"email": "mhs@example.com", "password": "Password123"})
        self.token = res.get_json()["data"]["access_token"]

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        db.engine.dispose()
        self.ctx.pop()
        self.tmp.cleanup()

    def test_published_non_hasil_does_not_unmask_result(self):
        res = self.client.get(
            f"/api/mahasiswa/pendaftaran/{self.pendaftaran.id}",
            headers={"Authorization": f"Bearer {self.token}"},
        )
        self.assertEqual(res.status_code, 200)
        data = res.get_json()["data"]
        self.assertFalse(data["hasil_dipublikasikan"])
        self.assertEqual(data["status"], "dalam_proses_seleksi")
        self.assertNotIn("penilaian", data)

    def test_migration_does_not_auto_classify_published_as_hasil(self):
        from pathlib import Path

        migration = Path(__file__).resolve().parents[1] / "migrations/versions/4d2f6b8a9c10_add_pengumuman_is_hasil.py"
        text = migration.read_text(encoding="utf-8")
        self.assertNotIn("SET is_hasil = 1 WHERE is_published = 1", text)


if __name__ == "__main__":
    unittest.main()