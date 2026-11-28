import unittest

from app.models import (
    Lowongan,
    Mahasiswa,
    Penilaian,
    Pendaftaran,
    Seleksi,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LULUS,
    User,
    utcnow,
)


class PendaftaranMaskingTests(unittest.TestCase):
    def _pendaftaran(self):
        user = User(
            nama="Mahasiswa Uji",
            email="mhs@example.com",
            role="mahasiswa",
            is_active=True,
        )
        mahasiswa = Mahasiswa(
            user=user, nim="12345678", program_studi="Informatika", ipk=3.5
        )
        lowongan = Lowongan(
            kode_lowongan="AD-TEST-1",
            judul="Lowongan Uji",
            deskripsi="Deskripsi uji",
            program_studi="Informatika",
            kuota=1,
            periode_mulai=utcnow().date(),
            periode_selesai=utcnow().date(),
            status="aktif",
            persyaratan=[],
        )
        penilaian = Penilaian(
            nilai_akademik=90,
            nilai_komunikasi=88,
            nilai_teknis=92,
            nilai_sikap=90,
            rata_rata=90,
            catatan="Catatan dosen",
        )
        seleksi = Seleksi(
            tahap="Wawancara", jadwal=utcnow(), catatan="Catatan seleksi"
        )
        return Pendaftaran(
            mahasiswa=mahasiswa,
            lowongan=lowongan,
            status=STATUS_LULUS,
            catatan_admin="Catatan admin",
            dokumen=[],
            penilaian=[penilaian],
            seleksi=seleksi,
            riwayat=[],
        )

    def test_mask_final_drops_penilaian(self):
        data = self._pendaftaran().to_dict(detail=True, mask_final=True)
        self.assertNotIn("penilaian", data)
        self.assertEqual(data["status"], STATUS_DALAM_PROSES_SELEKSI)
        self.assertEqual(data["status_label"], "Dalam Proses Seleksi")
        self.assertIsNone(data["catatan_admin"])
        self.assertIsNone(data["rata_rata_nilai"])
        self.assertIsNone(data["seleksi"]["catatan"])

    def test_unmasked_keeps_penilaian(self):
        data = self._pendaftaran().to_dict(detail=True, mask_final=False)
        self.assertEqual(data["status"], STATUS_LULUS)
        self.assertEqual(data["status_label"], "Lulus")
        self.assertEqual(data["penilaian"][0]["catatan"], "Catatan dosen")
        self.assertEqual(data["seleksi"]["catatan"], "Catatan seleksi")
        self.assertEqual(data["catatan_admin"], "Catatan admin")


if __name__ == "__main__":
    unittest.main()
