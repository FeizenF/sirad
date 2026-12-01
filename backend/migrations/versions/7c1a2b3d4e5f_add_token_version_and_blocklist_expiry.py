"""Add token version and blocklist expiry.

Revision ID: 7c1a2b3d4e5f
Revises: 4d2f6b8a9c10
"""

import sqlalchemy as sa
from alembic import op

revision = "7c1a2b3d4e5f"
down_revision = "4d2f6b8a9c10"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("users", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column("token_version", sa.Integer(), nullable=False, server_default="0")
        )

    with op.batch_alter_table("token_blocklist", schema=None) as batch_op:
        batch_op.add_column(sa.Column("expires_at", sa.DateTime(), nullable=True))
        batch_op.create_index(
            batch_op.f("ix_token_blocklist_expires_at"), ["expires_at"], unique=False
        )


def downgrade():
    with op.batch_alter_table("token_blocklist", schema=None) as batch_op:
        batch_op.drop_index(batch_op.f("ix_token_blocklist_expires_at"))
        batch_op.drop_column("expires_at")

    with op.batch_alter_table("users", schema=None) as batch_op:
        batch_op.drop_column("token_version")
