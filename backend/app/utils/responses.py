"""Uniform JSON response helpers."""

from flask import jsonify


def ok(data=None, message="Berhasil.", status=200):
    payload = {"message": message}
    if data is not None:
        payload["data"] = data
    return jsonify(payload), status


def created(data=None, message="Data berhasil dibuat."):
    return ok(data, message, 201)


def fail(message, status=400, errors=None):
    payload = {"message": message}
    if errors:
        payload["errors"] = errors
    return jsonify(payload), status


def paginated(pagination, serializer, message="Berhasil."):
    return ok(
        {
            "items": [serializer(item) for item in pagination.items],
            "pagination": {
                "page": pagination.page,
                "per_page": pagination.per_page,
                "total": pagination.total,
                "pages": pagination.pages,
                "has_next": pagination.has_next,
                "has_prev": pagination.has_prev,
            },
        },
        message,
    )


def paginate(query, page=1, per_page=10):
    """Paginate a legacy Flask-SQLAlchemy Query object safely."""
    return query.paginate(page=page, per_page=per_page, error_out=False)
