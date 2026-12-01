import io
import os
import tempfile
import unittest

from werkzeug.datastructures import FileStorage

from app.utils.files import FileValidationError, simpan_file


class FileValidationTests(unittest.TestCase):
    def _storage(self, data, filename="file.pdf", mimetype="application/pdf"):
        return FileStorage(
            stream=io.BytesIO(data),
            filename=filename,
            content_type=mimetype,
        )

    def test_pdf_signature_mismatch_rejected(self):
        with tempfile.TemporaryDirectory() as root:
            with self.assertRaises(FileValidationError):
                simpan_file(
                    self._storage(b"not-a-pdf", "x.pdf", "application/pdf"),
                    root,
                    "dokumen",
                )
            self.assertEqual(os.listdir(root), [])

    def test_png_signature_mismatch_rejected(self):
        with tempfile.TemporaryDirectory() as root:
            with self.assertRaises(FileValidationError):
                simpan_file(
                    self._storage(b"not-a-png", "x.png", "image/png"),
                    root,
                    "dokumen",
                )

    def test_jpeg_signature_mismatch_rejected(self):
        with tempfile.TemporaryDirectory() as root:
            with self.assertRaises(FileValidationError):
                simpan_file(
                    self._storage(b"not-a-jpeg", "x.jpg", "image/jpeg"),
                    root,
                    "dokumen",
                )

    def test_empty_file_rejected(self):
        with tempfile.TemporaryDirectory() as root:
            with self.assertRaises(FileValidationError):
                simpan_file(self._storage(b"", "x.pdf", "application/pdf"), root, "dokumen")

    def test_valid_pdf_saved(self):
        with tempfile.TemporaryDirectory() as root:
            info = simpan_file(
                self._storage(b"%PDF-1.4\n1 0 obj\n", "x.pdf", "application/pdf"),
                root,
                "dokumen",
            )
            self.assertTrue(os.path.isfile(os.path.join(root, info["relative_path"])))

    def test_valid_png_saved(self):
        with tempfile.TemporaryDirectory() as root:
            info = simpan_file(
                self._storage(b"\x89PNG\r\n\x1a\nrest", "x.png", "image/png"),
                root,
                "dokumen",
            )
            self.assertTrue(os.path.isfile(os.path.join(root, info["relative_path"])))


if __name__ == "__main__":
    unittest.main()