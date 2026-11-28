from extensions import db
from .base import TimestampMixin, iso, utcnow

REKOMENDASI_DIREKOMENDASIKAN = "direkomendasikan"
REKOMENDASI_DIPERTIMBANGKAN = "dipertimbangkan"
REKOMENDASI_TIDAK = "tidak_direkomendasikan"

SELEKSI_DIJADWALKAN = "dijadwalkan"
SELEKSI_SELESAI = "selesai"
SELEKSI_DIBATALKAN = "dibatalkan"


class Penilaian(TimestampMixin, db.Model):
    __tablename__ = "penilaian"
    __table_args__ = (
        db.UniqueConstraint("pendaftaran_id", "dosen_id", name="uq_penilaian_pendaftaran_dosen"),
        db.Index("ix_penilaian_rata_rata", "rata_rata"),
    )

    id = db.Column(db.Integer, primary_key=True)
    pendaftaran_id = db.Column(
        db.Integer,
        db.ForeignKey("pendaftaran.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    dosen_id = db.Column(
        db.Integer,
        db.ForeignKey("dosen.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    nilai_akademik = db.Column(db.Numeric(5, 2), nullable=False)
    nilai_komunikasi = db.Column(db.Numeric(5, 2), nullable=False)
    nilai_teknis = db.Column(db.Numeric(5, 2), nullable=False)
    nilai_sikap = db.Column(db.Numeric(5, 2), nullable=False)
    rata_rata = db.Column(db.Numeric(5, 2), nullable=False)
    catatan = db.Column(db.Text, nullable=True)
    rekomendasi = db.Column(
        db.Enum(
            REKOMENDASI_DIREKOMENDASIKAN,
            REKOMENDASI_DIPERTIMBANGKAN,
            REKOMENDASI_TIDAK,
            name="rekomendasi_enum",
        ),
        nullable=False,
        default=REKOMENDASI_DIPERTIMBANGKAN,
    )

    pendaftaran = db.relationship("Pendaftaran", back_populates="penilaian")
    dosen = db.relationship("Dosen", back_populates="penilaian")

    def hitung_rata_rata(self):
        nilai = [
            float(self.nilai_akademik or 0),
            float(self.nilai_komunikasi or 0),
            float(self.nilai_teknis or 0),
            float(self.nilai_sikap or 0),
        ]
        self.rata_rata = round(sum(nilai) / 4, 2)
        return self.rata_rata

    def to_dict(self):
        return {
            "id": self.id,
            "pendaftaran_id": self.pendaftaran_id,
            "dosen_id": self.dosen_id,
            "dosen_nama": self.dosen.user.nama if self.dosen and self.dosen.user else None,
            "nilai_akademik": float(self.nilai_akademik),
            "nilai_komunikasi": float(self.nilai_komunikasi),
            "nilai_teknis": float(self.nilai_teknis),
            "nilai_sikap": float(self.nilai_sikap),
            "rata_rata": float(self.rata_rata),
            "catatan": self.catatan,
            "rekomendasi": self.rekomendasi,
            "created_at": iso(self.created_at),
            "updated_at": iso(self.updated_at),
        }


class Seleksi(TimestampMixin, db.Model):
    __tablename__ = "seleksi"
    __table_args__ = (
        db.UniqueConstraint("pendaftaran_id", name="uq_seleksi_pendaftaran"),
        db.Index("ix_seleksi_jadwal", "jadwal"),
    )

    id = db.Column(db.Integer, primary_key=True)
    pendaftaran_id = db.Column(
        db.Integer,
        db.ForeignKey("pendaftaran.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    lowongan_id = db.Column(
        db.Integer,
        db.ForeignKey("lowongan.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    tahap = db.Column(db.String(100), nullable=False, default="Wawancara")
    jadwal = db.Column(db.DateTime, nullable=False)
    tempat = db.Column(db.String(150), nullable=True)
    status = db.Column(
        db.Enum(
            SELEKSI_DIJADWALKAN,
            SELEKSI_SELESAI,
            SELEKSI_DIBATALKAN,
            name="status_seleksi_enum",
        ),
        nullable=False,
        default=SELEKSI_DIJADWALKAN,
    )
    catatan = db.Column(db.Text, nullable=True)

    pendaftaran = db.relationship("Pendaftaran", back_populates="seleksi")
    lowongan = db.relationship("Lowongan", back_populates="seleksi")

    def to_dict(self):
        return {
            "id": self.id,
            "pendaftaran_id": self.pendaftaran_id,
            "lowongan_id": self.lowongan_id,
            "tahap": self.tahap,
            "jadwal": iso(self.jadwal),
            "tempat": self.tempat,
            "status": self.status,
            "catatan": self.catatan,
            "mahasiswa_nama": self.pendaftaran.mahasiswa.user.nama
            if self.pendaftaran and self.pendaftaran.mahasiswa
            else None,
            "lowongan_judul": self.lowongan.judul if self.lowongan else None,
        }


class Pengumuman(TimestampMixin, db.Model):
    __tablename__ = "pengumuman"
    __table_args__ = (db.Index("ix_pengumuman_publikasi", "is_published", "published_at"),)

    id = db.Column(db.Integer, primary_key=True)
    lowongan_id = db.Column(
        db.Integer,
        db.ForeignKey("lowongan.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    judul = db.Column(db.String(180), nullable=False)
    isi = db.Column(db.Text, nullable=False)
    is_hasil = db.Column(db.Boolean, nullable=False, default=False)
    is_published = db.Column(db.Boolean, nullable=False, default=False)
    published_at = db.Column(db.DateTime, nullable=True)
    created_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )

    lowongan = db.relationship("Lowongan", back_populates="pengumuman")
    pembuat = db.relationship("User", foreign_keys=[created_by])

    def to_dict(self):
        return {
            "id": self.id,
            "lowongan_id": self.lowongan_id,
            "lowongan_judul": self.lowongan.judul if self.lowongan else None,
            "judul": self.judul,
            "isi": self.isi,
            "is_hasil": self.is_hasil,
            "is_published": self.is_published,
            "published_at": iso(self.published_at),
            "created_at": iso(self.created_at),
            "updated_at": iso(self.updated_at),
        }


class Notifikasi(db.Model):
    __tablename__ = "notifikasi"
    __table_args__ = (
        db.Index("ix_notifikasi_user_baca", "user_id", "is_read", "created_at"),
    )

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    judul = db.Column(db.String(180), nullable=False)
    pesan = db.Column(db.Text, nullable=False)
    tipe = db.Column(db.String(40), nullable=False, default="info")
    link = db.Column(db.String(200), nullable=True)
    is_read = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    user = db.relationship("User", back_populates="notifikasi")

    def to_dict(self):
        return {
            "id": self.id,
            "judul": self.judul,
            "pesan": self.pesan,
            "tipe": self.tipe,
            "link": self.link,
            "is_read": self.is_read,
            "created_at": iso(self.created_at),
        }
