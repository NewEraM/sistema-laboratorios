"""add user session version

Revision ID: 153f795ff8d6
Revises: 1cf089044a65
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "153f795ff8d6"
down_revision: Union[str, Sequence[str], None] = "1cf089044a65"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column(
            "session_version",
            sa.Integer(),
            nullable=False,
            server_default=sa.text("0"),
        ),
    )


def downgrade() -> None:
    op.drop_column("users", "session_version")