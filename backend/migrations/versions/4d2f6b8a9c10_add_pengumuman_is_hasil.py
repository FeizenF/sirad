"""Add result flag to pengumuman.

Revision ID: 4d2f6b8a9c10
Revises: bf235e58bd7a
"""

import sqlalchemy as sa
from alembic import op

revision = "4d2f6b8a9c10"
down_revision = "bf235e58bd7a"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "pengumuman",
        sa.Column("is_hasil", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.alter_column("pengumuman", "is_hasil", server_default=None)
    # Old rows have no reliable type marker; preserve every published result.
    # Admins must unpublish, clear is_hasil, then republish legacy non-result rows.
    op.execute("UPDATE pengumuman SET is_hasil = 1 WHERE is_published = 1")


def downgrade():
    op.drop_column("pengumuman", "is_hasil")
