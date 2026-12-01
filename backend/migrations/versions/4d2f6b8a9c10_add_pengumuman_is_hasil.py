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
    # Legacy rows have no reliable type marker. Do not auto-classify.
    # Manual triage required before relying on result visibility:
    # 1) Review published pengumuman rows.
    # 2) For true result announcements, set is_hasil=1 and republish if needed.
    # 3) Keep non-result announcements as is_hasil=0.


def downgrade():
    op.drop_column("pengumuman", "is_hasil")
