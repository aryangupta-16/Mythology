"""add temple entity

Revision ID: d9c3b8a4e2f6
Revises: d4a8e2f1b6c9
Create Date: 2026-09-09 12:00:00.000000+00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'd9c3b8a4e2f6'
down_revision: Union[str, None] = 'd4a8e2f1b6c9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("ALTER TYPE node_type ADD VALUE IF NOT EXISTS 'temple'")
    op.create_table(
        'temples',
        sa.Column('node_id', sa.Uuid(), sa.ForeignKey('nodes.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('location', sa.Text(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('temple_type', sa.Text(), nullable=True),
    )


def downgrade() -> None:
    # Postgres cannot drop an enum value cheaply; the extra 'temple' member is
    # left in place (inserting 'temple' rows just fails on the FK after the
    # table is gone). Drop the table only.
    op.drop_table('temples')