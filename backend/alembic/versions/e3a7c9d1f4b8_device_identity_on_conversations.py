"""device identity on conversations (anonymous abuse/cost controls)

Revision ID: e3a7c9d1f4b8
Revises: d9c3b8a4e2f6
Create Date: 2026-09-19 10:00:00.000000+00:00

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'e3a7c9d1f4b8'
down_revision: Union[str, None] = 'd9c3b8a4e2f6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('conversations', sa.Column('device_id', sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column('conversations', 'device_id')