import unittest

from app.services.pendaftaran_service import (
    ALLOWED_TRANSITIONS,
    TransitionError,
    transisi_status_valid,
    ubah_status,
)
from app.models import (
    STATUS_BERKAS_TIDAK_LENGKAP,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LOLOS_ADMINISTRASI,
    STATUS_LULUS,
    STATUS_MENUNGGU_VERIFIKASI,
    STATUS_TIDAK_LULUS,
)


class StatusTransitionTests(unittest.TestCase):
    def test_valid_transitions(self):
        valid = [
            (STATUS_MENUNGGU_VERIFIKASI, STATUS_BERKAS_TIDAK_LENGKAP),
            (STATUS_MENUNGGU_VERIFIKASI, STATUS_LOLOS_ADMINISTRASI),
            (STATUS_BERKAS_TIDAK_LENGKAP, STATUS_MENUNGGU_VERIFIKASI),
            (STATUS_BERKAS_TIDAK_LENGKAP, STATUS_LOLOS_ADMINISTRASI),
            (STATUS_LOLOS_ADMINISTRASI, STATUS_DALAM_PROSES_SELEKSI),
            (STATUS_LOLOS_ADMINISTRASI, STATUS_BERKAS_TIDAK_LENGKAP),
            (STATUS_DALAM_PROSES_SELEKSI, STATUS_LULUS),
            (STATUS_DALAM_PROSES_SELEKSI, STATUS_TIDAK_LULUS),
        ]
        for lama, baru in valid:
            with self.subTest(lama=lama, baru=baru):
                self.assertTrue(transisi_status_valid(lama, baru))

    def test_invalid_jumps_rejected(self):
        invalid = [
            (STATUS_MENUNGGU_VERIFIKASI, STATUS_LULUS),
            (STATUS_MENUNGGU_VERIFIKASI, STATUS_DALAM_PROSES_SELEKSI),
            (STATUS_BERKAS_TIDAK_LENGKAP, STATUS_LULUS),
            (STATUS_LOLOS_ADMINISTRASI, STATUS_LULUS),
            (STATUS_LULUS, STATUS_MENUNGGU_VERIFIKASI),
        ]
        for lama, baru in invalid:
            with self.subTest(lama=lama, baru=baru):
                self.assertFalse(transisi_status_valid(lama, baru))

    def test_final_states_have_no_outgoing_transitions(self):
        self.assertEqual(ALLOWED_TRANSITIONS[STATUS_LULUS], set())
        self.assertEqual(ALLOWED_TRANSITIONS[STATUS_TIDAK_LULUS], set())

    def test_transition_error_is_exception(self):
        err = TransitionError("x")
        self.assertEqual(err.message, "x")

    def test_berkas_tidak_lengkap_to_lolos_requires_dokumen_lengkap(self):
        class P:
            id = 1
            status = STATUS_BERKAS_TIDAK_LENGKAP
            dokumen_lengkap = False
            mahasiswa = None

        with self.assertRaises(TransitionError):
            ubah_status(P(), STATUS_LOLOS_ADMINISTRASI, notify=False)

        class P2:
            id = 1
            status = STATUS_BERKAS_TIDAK_LENGKAP
            dokumen_lengkap = True
            mahasiswa = None

        # passes guard; will fail later without db context, so only assert guard path
        p = P2()
        try:
            ubah_status(p, STATUS_LOLOS_ADMINISTRASI, notify=False)
        except TransitionError:
            self.fail("should not raise TransitionError when dokumen lengkap")
        except Exception:
            pass


if __name__ == "__main__":
    unittest.main()