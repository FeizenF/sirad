import bcrypt

from extensions import db
from .base import TimestampMixin, iso, utcnow

ROLE_MAHASISWA = "mahasiswa"
ROLE_ADMIN = "admin"
ROLE_DOSEN = "dosen"


class User(TimestampMixin, db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    nama = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), nullable=False, unique=True, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(
        db.Enum(ROLE_MAHASISWA, ROLE_ADMIN, ROLE_DOSEN, name="role_enum"),
        nullable=False,
        index=True,
    )
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    token_version = db.Column(db.Integer, nullable=False, default=0)

    mahasiswa = db.relationship(
        "Mahasiswa",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    dosen = db.relationship(
        "Dosen", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    notifikasi = db.relationship(
        "Notifikasi", back_populates="user", cascade="all, delete-orphan"
    )

    def set_password(self, raw_password):
        self.password_hash = bcrypt.hashpw(
            raw_password.encode("utf-8"), bcrypt.gensalt(rounds=12)
        ).decode("utf-8")

    def check_password(self, raw_password):
        if not self.password_hash:
            return False
        try:
            return bcrypt.checkpw(
                raw_password.encode("utf-8"), self.password_hash.encode("utf-8")
            )
        except ValueError:
            return False

    def to_dict(self, include_profile=True):
        data = {
            "id": self.id,
            "nama": self.nama,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": iso(self.created_at),
            "updated_at": iso(self.updated_at),
        }
        if include_profile and self.role == ROLE_MAHASISWA and self.mahasiswa:
            data["profil"] = self.mahasiswa.to_dict()
        if include_profile and self.role == ROLE_DOSEN and self.dosen:
            data["profil"] = self.dosen.to_dict()
        return data

    def __repr__(self):
        return f"<User {self.email} ({self.role})>"


class Mahasiswa(TimestampMixin, db.Model):
    __tablename__ = "mahasiswa"
    __table_args__ = (
        db.Index("ix_mahasiswa_prodi_semester", "program_studi", "semester"),
    )

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    nim = db.Column(db.String(20), nullable=False, unique=True, index=True)
    program_studi = db.Column(db.String(100), nullable=False, index=True)
    fakultas = db.Column(db.String(100), nullable=True)
    semester = db.Column(db.SmallInteger, nullable=False, default=1)
    ipk = db.Column(db.Numeric(3, 2), nullable=False, default=0)
    no_hp = db.Column(db.String(20), nullable=True)
    alamat = db.Column(db.Text, nullable=True)

    user = db.relationship("User", back_populates="mahasiswa")
    pendaftaran = db.relationship(
        "Pendaftaran",
        back_populates="mahasiswa",
        cascade="all, delete-orphan",
        order_by="Pendaftaran.tanggal_daftar.desc()",
    )

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "nama": self.user.nama if self.user else None,
            "email": self.user.email if self.user else None,
            "nim": self.nim,
            "program_studi": self.program_studi,
            "fakultas": self.fakultas,
            "semester": self.semester,
            "ipk": float(self.ipk) if self.ipk is not None else None,
            "no_hp": self.no_hp,
            "alamat": self.alamat,
            "is_active": self.user.is_active if self.user else None,
            "created_at": iso(self.created_at),
        }

    def __repr__(self):
        return f"<Mahasiswa {self.nim}>"


class Dosen(TimestampMixin, db.Model):
    __tablename__ = "dosen"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    nidn = db.Column(db.String(30), nullable=False, unique=True, index=True)
    program_studi = db.Column(db.String(100), nullable=False, index=True)
    jabatan_fungsional = db.Column(db.String(80), nullable=True)
    no_hp = db.Column(db.String(20), nullable=True)

    user = db.relationship("User", back_populates="dosen")
    penilaian = db.relationship(
        "Penilaian", back_populates="dosen", cascade="all, delete-orphan"
    )
    penugasan = db.relationship(
        "LowonganDosen", back_populates="dosen", cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "nama": self.user.nama if self.user else None,
            "email": self.user.email if self.user else None,
            "nidn": self.nidn,
            "program_studi": self.program_studi,
            "jabatan_fungsional": self.jabatan_fungsional,
            "no_hp": self.no_hp,
            "is_active": self.user.is_active if self.user else None,
            "created_at": iso(self.created_at),
        }

    def __repr__(self):
        return f"<Dosen {self.nidn}>"
