from extensions import db
from .base import TimestampMixin, iso

STATUS_DIAJUKAN = "diajukan"
STATUS_DISETUJUI = "disetujui"
STATUS_DITOLAK = "ditolak"

PENGAJUAN_STATUS = (STATUS_DIAJUKAN, STATUS_DISETUJUI, STATUS_DITOLAK)


class PengajuanLowongan(TimestampMixin, db.Model):
    __tablename__ = "pengajuan_lowongan"
    __table_args__ = (db.Index("ix_pengajuan_lowongan_status", "status"),)

    id = db.Column(db.Integer, primary_key=True)
    dosen_id = db.Column(
        db.Integer,
        db.ForeignKey("dosen.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    judul = db.Column(db.String(180), nullable=False)
    deskripsi = db.Column(db.Text, nullable=False)
    program_studi = db.Column(db.String(100), nullable=False)
    kuota = db.Column(db.SmallInteger, nullable=False, default=1)
    periode_mulai = db.Column(db.Date, nullable=False)
    periode_selesai = db.Column(db.Date, nullable=False)
    status = db.Column(
        db.Enum(*PENGAJUAN_STATUS, name="status_pengajuan_enum"),
        nullable=False,
        default=STATUS_DIAJUKAN,
    )
    alasan_penolakan = db.Column(db.Text, nullable=True)
    lowongan_id = db.Column(
        db.Integer,
        db.ForeignKey("lowongan.id", ondelete="SET NULL"),
        nullable=True,
        unique=True,
    )
    reviewed_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    reviewed_at = db.Column(db.DateTime, nullable=True)

    dosen = db.relationship("Dosen")
    lowongan = db.relationship("Lowongan")
    reviewer = db.relationship("User")

    def to_dict(self, detail=False):
        data = {
            "id": self.id,
            "dosen_id": self.dosen_id,
            "judul": self.judul,
            "deskripsi": self.deskripsi,
            "program_studi": self.program_studi,
            "kuota": self.kuota,
            "periode_mulai": self.periode_mulai.isoformat()
            if self.periode_mulai
            else None,
            "periode_selesai": self.periode_selesai.isoformat()
            if self.periode_selesai
            else None,
            "status": self.status,
            "alasan_penolakan": self.alasan_penolakan,
            "lowongan_id": self.lowongan_id,
            "reviewed_by": self.reviewed_by,
            "reviewed_at": iso(self.reviewed_at),
            "created_at": iso(self.created_at),
            "updated_at": iso(self.updated_at),
            "dosen": {
                "id": self.dosen.id,
                "nama": self.dosen.user.nama if self.dosen and self.dosen.user else None,
                "nidn": self.dosen.nidn if self.dosen else None,
                "program_studi": self.dosen.program_studi if self.dosen else None,
            }
            if self.dosen
            else None,
            "lowongan": {
                "id": self.lowongan.id,
                "kode_lowongan": self.lowongan.kode_lowongan,
                "judul": self.lowongan.judul,
                "status": self.lowongan.status,
            }
            if self.lowongan
            else None,
        }
        if detail and self.reviewer:
            data["reviewer"] = {"id": self.reviewer.id, "nama": self.reviewer.nama}
        return data

    def __repr__(self):
        return f"<PengajuanLowongan {self.id} ({self.status})>"
