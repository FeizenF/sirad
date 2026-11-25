"""Shared validation helpers with consistent Indonesian error messages."""

import re
from datetime import datetime

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
NIM_RE = re.compile(r"^[A-Za-z0-9.\-]{4,20}$")
PHONE_RE = re.compile(r"^[0-9+\-\s]{8,20}$")


class ValidationError(Exception):
    def __init__(self, errors, message="Data tidak valid."):
        super().__init__(message)
        self.errors = errors
        self.message = message


def get_json(data):
    return data if isinstance(data, dict) else {}


def wajib_isi(data, fields):
    errors = {}
    for field, label in fields.items():
        value = data.get(field)
        if value is None or (isinstance(value, str) and not value.strip()):
            errors[field] = f"{label} wajib diisi."
    if errors:
        raise ValidationError(errors)


def validasi_email(email):
    email = (email or "").strip().lower()
    if not EMAIL_RE.match(email):
        raise ValidationError({"email": "Format email tidak valid."})
    return email


def validasi_password(password):
    password = password or ""
    if len(password) < 8:
        raise ValidationError({"password": "Password minimal 8 karakter."})
    if not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password):
        raise ValidationError(
            {"password": "Password harus mengandung huruf dan angka."}
        )
    return password


def validasi_nim(nim):
    nim = (nim or "").strip()
    if not NIM_RE.match(nim):
        raise ValidationError(
            {"nim": "NIM harus 4-20 karakter (huruf, angka, titik, atau tanda hubung)."}
        )
    return nim


def validasi_telepon(no_hp, field="no_hp", wajib=False):
    no_hp = (no_hp or "").strip()
    if not no_hp:
        if wajib:
            raise ValidationError({field: "Nomor HP wajib diisi."})
        return None
    if not PHONE_RE.match(no_hp):
        raise ValidationError({field: "Nomor HP tidak valid."})
    return no_hp


def validasi_int(data, field, label, minimum=None, maximum=None):
    try:
        value = int(data.get(field))
    except (TypeError, ValueError):
        raise ValidationError({field: f"{label} harus berupa angka."})
    if minimum is not None and value < minimum:
        raise ValidationError({field: f"{label} minimal {minimum}."})
    if maximum is not None and value > maximum:
        raise ValidationError({field: f"{label} maksimal {maximum}."})
    return value


def validasi_float(data, field, label, minimum=None, maximum=None):
    try:
        value = float(data.get(field))
    except (TypeError, ValueError):
        raise ValidationError({field: f"{label} harus berupa angka."})
    if minimum is not None and value < minimum:
        raise ValidationError({field: f"{label} minimal {minimum}."})
    if maximum is not None and value > maximum:
        raise ValidationError({field: f"{label} maksimal {maximum}."})
    return value


def validasi_tanggal(value, field, label):
    try:
        return datetime.strptime(str(value), "%Y-%m-%d").date()
    except (TypeError, ValueError):
        raise ValidationError({field: f"{label} harus berformat YYYY-MM-DD."})


def validasi_datetime(value, field, label):
    text = str(value or "").replace("Z", "")
    for fmt in ("%Y-%m-%dT%H:%M", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M"):
        try:
            return datetime.strptime(text, fmt)
        except ValueError:
            continue
    raise ValidationError({field: f"{label} harus berupa tanggal dan waktu yang valid."})


def validasi_pilihan(value, field, label, choices):
    if value not in choices:
        raise ValidationError({field: f"{label} tidak valid."})
    return value
