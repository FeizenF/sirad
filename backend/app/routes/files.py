import os

from flask import Blueprint, current_app, send_file
from flask_jwt_extended import jwt_required

from app.models import Dokumen, LowonganDosen
from app.utils.files import path_aman
from app.utils.responses import fail
from app.utils.security import current_user
from extensions import db

files_bp = Blueprint("files", __name__, url_prefix="/api/files")


def _boleh_akses(user, dokumen):
    if user.role == "admin":
        return True
    if user.role == "mahasiswa":
        return (
            user.mahasiswa
            and dokumen.pendaftaran
            and dokumen.pendaftaran.mahasiswa_id == user.mahasiswa.id
        )
    if user.role == "dosen":
        if not user.dosen or not dokumen.pendaftaran:
            return False
        return (
            LowonganDosen.query.filter_by(
                dosen_id=user.dosen.id,
                lowongan_id=dokumen.pendaftaran.lowongan_id,
            ).first()
            is not None
        )
    return False


@files_bp.get("/dokumen/<int:dokumen_id>")
@jwt_required()
def unduh_dokumen(dokumen_id):
    user = current_user()
    if not user:
        return fail("Akun tidak ditemukan.", 401)
    dokumen = db.session.get(Dokumen, dokumen_id)
    if not dokumen:
        return fail("Dokumen tidak ditemukan.", 404)
    if not _boleh_akses(user, dokumen):
        return fail("Anda tidak berhak mengakses dokumen ini.", 403)
    path = path_aman(current_app.config["UPLOAD_FOLDER"], dokumen.file_path)
    if not path or not os.path.isfile(path):
        return fail("File dokumen tidak tersedia di server.", 404)
    return send_file(
        path,
        mimetype=dokumen.file_type,
        as_attachment=True,
        download_name=dokumen.nama_asli,
        max_age=0,
    )
