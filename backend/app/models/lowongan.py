from extensions import db
from .base import TimestampMixin, iso, utcnow

STATUS_DRAFT = "draft"
STATUS_AKTIF = "aktif"
STATUS_DITUTUP = "ditutup"


class Lowongan(TimestampMixin, db.Model):
    __tablename__ = "lowongan"
    __table_args__ = (
        db.Index("ix_lowongan_status_periode", "status", "periode_mulai", "periode_selesai"),
        db.Index("ix_lowongan_prodi", "program_studi"),
    )

    id = db.Column(db.Integer, primary_key=True)
    kode_lowongan = db.Column(db.String(30), nullable=False, unique=True, index=True)
    judul = db.Column(db.String(180), nullable=False)
    deskripsi = db.Column(db.Text, nullable=False)
    program_studi = db.Column(db.String(100), nullable=False)
    kuota = db.Column(db.SmallInteger, nullable=False, default=1)
    periode_mulai = db.Column(db.Date, nullable=False)
    periode_selesai = db.Column(db.Date, nullable=False)
    status = db.Column(
        db.Enum(STATUS_DRAFT, STATUS_AKTIF, STATUS_DITUTUP, name="status_lowongan_enum"),
        nullable=False,
        default=STATUS_DRAFT,
        index=True,
    )
    created_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    persyaratan = db.relationship(
        "Persyaratan",
        back_populates="lowongan",
        cascade="all, delete-orphan",
        order_by="Persyaratan.id",
    )
    penugasan = db.relationship(
        "LowonganDosen", back_populates="lowongan", cascade="all, delete-orphan"
    )
    pendaftaran = db.relationship(
        "Pendaftaran", back_populates="lowongan", cascade="all, delete-orphan"
    )
    seleksi = db.relationship(
        "Seleksi", back_populates="lowongan", cascade="all, delete-orphan"
    )
    pengumuman = db.relationship(
        "Pengumuman", back_populates="lowongan", cascade="all, delete-orphan"
    )

    @property
    def berjalan(self):
        today = utcnow().date()
        return (
            self.status == STATUS_AKTIF
            and self.periode_mulai <= today <= self.periode_selesai
        )

    def to_dict(self, detail=False, with_stats=False):
        data = {
            "id": self.id,
            "kode_lowongan": self.kode_lowongan,
            "judul": self.judul,
            "deskripsi": self.deskripsi,
            "program_studi": self.program_studi,
            "kuota": self.kuota,
            "periode_mulai": self.periode_mulai.isoformat() if self.periode_mulai else None,
            "periode_selesai": self.periode_selesai.isoformat() if self.periode_selesai else None,
            "status": self.status,
            "berjalan": self.berjalan,
            "created_at": iso(self.created_at),
            "updated_at": iso(self.updated_at),
        }
        if detail:
            data["persyaratan"] = [p.to_dict() for p in self.persyaratan]
            data["dosen"] = [
                {"id": p.dosen.id, **p.dosen.to_dict()} for p in self.penugasan if p.dosen
            ]
        if with_stats:
            data["jumlah_pendaftar"] = len(self.pendaftaran)
            data["sisa_kuota"] = max(self.kuota - self.jumlah_lulus, 0)
        return data

    @property
    def jumlah_lulus(self):
        return sum(1 for p in self.pendaftaran if p.status == "lulus")

    def __repr__(self):
        return f"<Lowongan {self.kode_lowongan}>"


class Persyaratan(TimestampMixin, db.Model):
    __tablename__ = "persyaratan"
    __table_args__ = (
        db.UniqueConstraint("lowongan_id", "nama", name="uq_persyaratan_lowongan_nama"),
    )

    id = db.Column(db.Integer, primary_key=True)
    lowongan_id = db.Column(
        db.Integer,
        db.ForeignKey("lowongan.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    nama = db.Column(db.String(150), nullable=False)
    deskripsi = db.Column(db.Text, nullable=True)
    wajib = db.Column(db.Boolean, nullable=False, default=True)

    lowongan = db.relationship("Lowongan", back_populates="persyaratan")
    dokumen = db.relationship("Dokumen", back_populates="persyaratan")

    def to_dict(self):
        return {
            "id": self.id,
            "lowongan_id": self.lowongan_id,
            "nama": self.nama,
            "deskripsi": self.deskripsi,
            "wajib": self.wajib,
        }


class LowonganDosen(TimestampMixin, db.Model):
    __tablename__ = "lowongan_dosen"
    __table_args__ = (
        db.UniqueConstraint("lowongan_id", "dosen_id", name="uq_penugasan_lowongan_dosen"),
    )

    id = db.Column(db.Integer, primary_key=True)
    lowongan_id = db.Column(
        db.Integer,
        db.ForeignKey("lowongan.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    dosen_id = db.Column(
        db.Integer,
        db.ForeignKey("dosen.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    lowongan = db.relationship("Lowongan", back_populates="penugasan")
    dosen = db.relationship("Dosen", back_populates="penugasan")

    def to_dict(self):
        return {
            "id": self.id,
            "lowongan_id": self.lowongan_id,
            "dosen_id": self.dosen_id,
        }
