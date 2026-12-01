"""Private file storage helpers."""

import os
import uuid

from werkzeug.utils import secure_filename

ALLOWED_EXTENSIONS = {"pdf", "jpg", "jpeg", "png"}
ALLOWED_MIME = {
    "application/pdf",
    "image/jpeg",
    "image/png",
}
EXTENSION_MIME = {
    "pdf": "application/pdf",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "png": "image/png",
}
MAGIC_BYTES = {
    "pdf": (b"%PDF-",),
    "png": (b"\x89PNG\r\n\x1a\n",),
    "jpg": (b"\xff\xd8\xff",),
    "jpeg": (b"\xff\xd8\xff",),
}


class FileValidationError(Exception):
    def __init__(self, message):
        super().__init__(message)
        self.message = message


def allowed_file(filename):
    return (
        "." in (filename or "")
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


def _signature_valid(ext, header):
    for magic in MAGIC_BYTES.get(ext, ()):
        if header.startswith(magic):
            return True
    return False


def simpan_file(file_storage, upload_root, subdir, max_bytes=None):
    filename = secure_filename(file_storage.filename or "")
    if not filename or not allowed_file(filename):
        raise FileValidationError(
            "Format file tidak diizinkan. Gunakan PDF, JPG, JPEG, atau PNG."
        )
    ext = filename.rsplit(".", 1)[1].lower()
    mimetype = (file_storage.mimetype or "").lower()
    if mimetype and mimetype not in ALLOWED_MIME:
        raise FileValidationError("Tipe MIME file tidak diizinkan.")

    stream = file_storage.stream
    try:
        stream.seek(0, os.SEEK_END)
        size_hint = stream.tell()
        stream.seek(0)
        header = stream.read(16)
        stream.seek(0)
    except Exception:
        raise FileValidationError("File tidak dapat dibaca.")
    if max_bytes is not None and size_hint > max_bytes:
        raise FileValidationError(
            f"Ukuran file melebihi batas {max_bytes // (1024 * 1024)} MB."
        )
    if not header:
        raise FileValidationError("File kosong tidak dapat diunggah.")
    if not _signature_valid(ext, header):
        raise FileValidationError("Konten file tidak sesuai dengan format yang diizinkan.")

    destination_dir = os.path.join(upload_root, subdir)
    os.makedirs(destination_dir, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}.{ext}"
    absolute_path = os.path.join(destination_dir, stored_name)
    file_storage.save(absolute_path)
    size = os.path.getsize(absolute_path)
    if max_bytes is not None and size > max_bytes:
        os.remove(absolute_path)
        raise FileValidationError(
            f"Ukuran file melebihi batas {max_bytes // (1024 * 1024)} MB."
        )
    if size == 0:
        os.remove(absolute_path)
        raise FileValidationError("File kosong tidak dapat diunggah.")
    relative_path = os.path.join(subdir, stored_name).replace("\\", "/")
    return {
        "relative_path": relative_path,
        "nama_asli": filename,
        "file_type": EXTENSION_MIME.get(ext, "application/octet-stream"),
        "file_size": size,
    }


def hapus_file(upload_root, relative_path):
    if not relative_path:
        return
    root = os.path.abspath(upload_root)
    target = os.path.abspath(os.path.join(root, relative_path))
    if os.path.commonpath([root, target]) != root:
        return
    try:
        if os.path.isfile(target):
            os.remove(target)
    except OSError:
        pass


def path_aman(upload_root, relative_path):
    root = os.path.abspath(upload_root)
    target = os.path.abspath(os.path.join(root, relative_path or ""))
    if os.path.commonpath([root, target]) != root:
        return None
    return target
