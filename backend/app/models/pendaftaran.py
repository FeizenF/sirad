from extensions import db
from .base import TimestampMixin, iso, utcnow

STATUS_MENUNGGU_VERIFIKASI = "menunggu_verifikasi"
STATUS_BERKAS_TIDAK_LENGKAP = "berkas_tidak_lengkap"
STATUS_LOLOS_ADMINISTRASI = "lolos_administrasi"
STATUS_DALAM_PROSES_SELEKSI = "dalam_proses_seleksi"
STATUS_LULUS = "lulus"
STATUS_TIDAK_LULUS = "tidak_lulus"

PENDAFTARAN_STATUS = [
    STATUS_MENUNGGU_VERIFIKASI,
    STATUS_BERKAS_TIDAK_LENGKAP,
    STATUS_LOLOS_ADMINISTRASI,
    STATUS_DALAM_PROSES_SELEKSI,
    STATUS_LULUS,
    STATUS_TIDAK_LULUS,
]

STATUS_LABELS = {
    STATUS_MENUNGGU_VERIFIKASI: "Menunggu Verifikasi",
    STATUS_BERKAS_TIDAK_LENGKAP: "Berkas Tidak Lengkap",
    STATUS_LOLOS_ADMINISTRASI: "Lolos Administrasi",
    STATUS_DALAM_PROSES_SELEKSI: "Dalam Proses Seleksi",
    STATUS_LULUS: "Lulus",
    STATUS_TIDAK_LULUS: "Tidak Lulus",
}


def status_tampil(status, mask_final=False):
    if mask_final and status in (STATUS_LULUS, STATUS_TIDAK_LULUS):
        status = STATUS_DALAM_PROSES_SELEKSI
    return status, STATUS_LABELS.get(status, status)


class Pendaftaran(TimestampMixin, db.Model):
    __tablename__ = "pendaftaran"
    __table_args__ = (
        db.UniqueConstraint("mahasiswa_id", "lowongan_id", name="uq_pendaftaran_mahasiswa_lowongan"),
        db.Index("ix_pendaftaran_status", "status"),
        db.Index("ix_pendaftaran_tanggal", "tanggal_daftar"),
    )

    id = db.Column(db.Integer, primary_key=True)
    mahasiswa_id = db.Column(
        db.Integer,
        db.ForeignKey("mahasiswa.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    lowongan_id = db.Column(
        db.Integer,
        db.ForeignKey("lowongan.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    status = db.Column(
        db.Enum(*PENDAFTARAN_STATUS, name="status_pendaftaran_enum"),
        nullable=False,
        default=STATUS_MENUNGGU_VERIFIKASI,
        index=True,
    )
    catatan_admin = db.Column(db.Text, nullable=True)
    tanggal_daftar = db.Column(db.DateTime, nullable=False, default=utcnow)
    verified_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    verified_at = db.Column(db.DateTime, nullable=True)

    mahasiswa = db.relationship("Mahasiswa", back_populates="pendaftaran")
    lowongan = db.relationship("Lowongan", back_populates="pendaftaran")
    verifikator = db.relationship("User", foreign_keys=[verified_by])
    dokumen = db.relationship(
        "Dokumen", back_populates="pendaftaran", cascade="all, delete-orphan"
    )
    penilaian = db.relationship(
        "Penilaian", back_populates="pendaftaran", cascade="all, delete-orphan"
    )
    seleksi = db.relationship(
        "Seleksi",
        back_populates="pendaftaran",
        uselist=False,
        cascade="all, delete-orphan",
    )
    riwayat = db.relationship(
        "RiwayatStatus",
        back_populates="pendaftaran",
        cascade="all, delete-orphan",
        order_by="RiwayatStatus.created_at",
    )

    @property
    def dokumen_lengkap(self):
        if not self.lowongan:
            return False
        wajib = {p.id for p in self.lowongan.persyaratan if p.wajib}
        dimiliki = {d.persyaratan_id for d in self.dokumen if d.persyaratan_id}
        return wajib.issubset(dimiliki)

    @property
    def rata_rata_nilai(self):
        nilai = [float(p.rata_rata) for p in self.penilaian if p.rata_rata is not None]
        return round(sum(nilai) / len(nilai), 2) if nilai else None

    def to_dict(self, detail=False, mask_final=False):
        status, status_label = status_tampil(self.status, mask_final)
        final_status = (STATUS_LULUS, STATUS_TIDAK_LULUS)
        data = {
            "id": self.id,
            "mahasiswa_id": self.mahasiswa_id,
            "lowongan_id": self.lowongan_id,
            "status": status,
            "status_label": status_label,
            "catatan_admin": None if mask_final else self.catatan_admin,
            "tanggal_daftar": iso(self.tanggal_daftar),
            "verified_at": iso(self.verified_at),
            "dokumen_lengkap": self.dokumen_lengkap,
            "rata_rata_nilai": None if mask_final else self.rata_rata_nilai,
            "mahasiswa": self.mahasiswa.to_dict() if self.mahasiswa else None,
            "lowongan": {
                "id": self.lowongan.id,
                "judul": self.lowongan.judul,
                "kode_lowongan": self.lowongan.kode_lowongan,
                "program_studi": self.lowongan.program_studi,
                "kuota": self.lowongan.kuota,
                "periode_mulai": self.lowongan.periode_mulai.isoformat()
                if self.lowongan.periode_mulai
                else None,
                "periode_selesai": self.lowongan.periode_selesai.isoformat()
                if self.lowongan.periode_selesai
                else None,
                "status": self.lowongan.status,
            }
            if self.lowongan
            else None,
        }
        if detail:
            data["dokumen"] = [d.to_dict() for d in self.dokumen]
            if not mask_final:
                data["penilaian"] = [p.to_dict() for p in self.penilaian]
            data["seleksi"] = self.seleksi.to_dict() if self.seleksi else None
            if mask_final and data["seleksi"]:
                data["seleksi"]["catatan"] = None
            riwayat = self.riwayat
            if mask_final:
                riwayat = [
                    r
                    for r in riwayat
                    if r.status_baru not in final_status
                    and r.status_lama not in final_status
                ]
            data["riwayat"] = [
                {**r.to_dict(), "keterangan": None} if mask_final else r.to_dict()
                for r in riwayat
            ]
        return data

    def __repr__(self):
        return f"<Pendaftaran {self.id} - {self.status}>"


class Dokumen(TimestampMixin, db.Model):
    __tablename__ = "dokumen"
    __table_args__ = (
        db.UniqueConstraint(
            "pendaftaran_id", "persyaratan_id", name="uq_dokumen_pendaftaran_persyaratan"
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    pendaftaran_id = db.Column(
        db.Integer,
        db.ForeignKey("pendaftaran.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    persyaratan_id = db.Column(
        db.Integer,
        db.ForeignKey("persyaratan.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    nama_asli = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(255), nullable=False)
    file_type = db.Column(db.String(100), nullable=False)
    file_size = db.Column(db.Integer, nullable=False)
    uploaded_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    pendaftaran = db.relationship("Pendaftaran", back_populates="dokumen")
    persyaratan = db.relationship("Persyaratan", back_populates="dokumen")

    def to_dict(self):
        return {
            "id": self.id,
            "pendaftaran_id": self.pendaftaran_id,
            "persyaratan_id": self.persyaratan_id,
            "persyaratan_nama": self.persyaratan.nama if self.persyaratan else None,
            "nama_asli": self.nama_asli,
            "file_type": self.file_type,
            "file_size": self.file_size,
            "uploaded_at": iso(self.uploaded_at),
            "download_url": f"/api/files/dokumen/{self.id}",
        }


class RiwayatStatus(db.Model):
    __tablename__ = "riwayat_status"
    __table_args__ = (db.Index("ix_riwayat_pendaftaran_waktu", "pendaftaran_id", "created_at"),)

    id = db.Column(db.Integer, primary_key=True)
    pendaftaran_id = db.Column(
        db.Integer,
        db.ForeignKey("pendaftaran.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    status_lama = db.Column(db.String(40), nullable=True)
    status_baru = db.Column(db.String(40), nullable=False)
    keterangan = db.Column(db.Text, nullable=True)
    changed_by = db.Column(
        db.Integer, db.ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)

    pendaftaran = db.relationship("Pendaftaran", back_populates="riwayat")
    user = db.relationship("User", foreign_keys=[changed_by])

    def to_dict(self):
        return {
            "id": self.id,
            "status_lama": self.status_lama,
            "status_lama_label": STATUS_LABELS.get(self.status_lama, self.status_lama),
            "status_baru": self.status_baru,
            "status_baru_label": STATUS_LABELS.get(self.status_baru, self.status_baru),
            "keterangan": self.keterangan,
            "changed_by": self.user.nama if self.user else "Sistem",
            "created_at": iso(self.created_at),
        }
