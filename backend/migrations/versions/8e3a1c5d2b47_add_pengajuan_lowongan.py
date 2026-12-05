"""Add pengajuan lowongan table.

Revision ID: 8e3a1c5d2b47
Revises: 7c1a2b3d4e5f
"""

import sqlalchemy as sa
from alembic import op

revision = "8e3a1c5d2b47"
down_revision = "7c1a2b3d4e5f"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "pengajuan_lowongan",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("dosen_id", sa.Integer(), nullable=False),
        sa.Column("judul", sa.String(length=180), nullable=False),
        sa.Column("deskripsi", sa.Text(), nullable=False),
        sa.Column("program_studi", sa.String(length=100), nullable=False),
        sa.Column("kuota", sa.SmallInteger(), nullable=False, server_default="1"),
        sa.Column("periode_mulai", sa.Date(), nullable=False),
        sa.Column("periode_selesai", sa.Date(), nullable=False),
        sa.Column(
            "status",
            sa.Enum(
                "diajukan",
                "disetujui",
                "ditolak",
                name="status_pengajuan_enum",
            ),
            nullable=False,
            server_default="diajukan",
        ),
        sa.Column("alasan_penolakan", sa.Text(), nullable=True),
        sa.Column("lowongan_id", sa.Integer(), nullable=True),
        sa.Column("reviewed_by", sa.Integer(), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["dosen_id"], ["dosen.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["lowongan_id"], ["lowongan.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["reviewed_by"], ["users.id"], ondelete="SET NULL"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("lowongan_id", name="uq_pengajuan_lowongan"),
    )
    op.alter_column("pengajuan_lowongan", "kuota", server_default=None)
    op.alter_column("pengajuan_lowongan", "status", server_default=None)
    op.create_index(
        "ix_pengajuan_lowongan_status", "pengajuan_lowongan", ["status"]
    )
    op.create_index(
        "ix_pengajuan_lowongan_dosen_id", "pengajuan_lowongan", ["dosen_id"]
    )


def downgrade():
    op.drop_index("ix_pengajuan_lowongan_dosen_id", table_name="pengajuan_lowongan")
    op.drop_index("ix_pengajuan_lowongan_status", table_name="pengajuan_lowongan")
    op.drop_table("pengajuan_lowongan")
