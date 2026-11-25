"""Base model helpers shared by all tables."""

from datetime import datetime, timezone

from extensions import db


def utcnow():
    """Timezone-aware current time stored as naive UTC for MySQL."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def iso(value):
    if not value:
        return None
    return value.isoformat() + "Z"


class TimestampMixin:
    created_at = db.Column(db.DateTime, nullable=False, default=utcnow)
    updated_at = db.Column(
        db.DateTime, nullable=False, default=utcnow, onupdate=utcnow
    )
