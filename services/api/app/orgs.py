from __future__ import annotations

import hashlib
import json
import secrets
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

from app.config import settings

Role = Literal["uploader", "reviewer", "admin"]


@dataclass
class Principal:
    org_id: str
    role: Role
    display_name: str
    key_label: str | None = None


def _hash_key(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def _org_path(org_id: str) -> Path:
    return settings.data_dir / "orgs" / f"{org_id}.json"


def list_org_files() -> list[Path]:
    return sorted((settings.data_dir / "orgs").glob("*.json"))


def load_org(org_id: str) -> dict | None:
    path = _org_path(org_id)
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def save_org(org: dict) -> None:
    path = _org_path(org["id"])
    path.write_text(json.dumps(org, indent=2), encoding="utf-8")


def bootstrap_demo_org() -> str | None:
    """
    Ensure demo-org exists. Returns the plaintext demo key if newly created
    (so startup can log it); otherwise None.
    """
    existing = load_org("demo-org")
    if existing:
        return None
    raw = settings.demo_org_api_key or secrets.token_urlsafe(16)
    org = {
        "id": "demo-org",
        "display_name": "Demo Org",
        "created_at": __import__("datetime").datetime.now(
            __import__("datetime").timezone.utc
        ).isoformat(),
        "api_keys": [
            {
                "label": "demo-bootstrap",
                "role": "admin",
                "key_hash": _hash_key(raw),
                "key_prefix": raw[:6],
            }
        ],
    }
    save_org(org)
    return raw


def resolve_principal(api_key: str | None) -> Principal | None:
    """Map X-API-Key to a Principal, or open-dev principal."""
    # Platform admin key
    if settings.api_key and api_key == settings.api_key:
        return Principal(
            org_id="*",
            role="admin",
            display_name="Platform admin",
            key_label="platform",
        )

    if api_key:
        digest = _hash_key(api_key)
        for path in list_org_files():
            org = json.loads(path.read_text(encoding="utf-8"))
            for key in org.get("api_keys", []):
                if key.get("key_hash") == digest:
                    role = key.get("role") or "uploader"
                    if role not in ("uploader", "reviewer", "admin"):
                        role = "uploader"
                    return Principal(
                        org_id=org["id"],
                        role=role,  # type: ignore[arg-type]
                        display_name=org.get("display_name") or org["id"],
                        key_label=key.get("label"),
                    )
        return None

    # Open local dev when enabled
    if settings.open_local_dev:
        return Principal(
            org_id="demo-org",
            role="admin",
            display_name="Open local dev",
            key_label="open-dev",
        )
    return None


def create_org(
    org_id: str,
    display_name: str,
    *,
    role: Role = "admin",
) -> tuple[dict, str]:
    """Create org and return (org_doc, plaintext_api_key)."""
    if load_org(org_id):
        raise ValueError("org already exists")
    raw = secrets.token_urlsafe(18)
    org = {
        "id": org_id,
        "display_name": display_name,
        "created_at": __import__("datetime").datetime.now(
            __import__("datetime").timezone.utc
        ).isoformat(),
        "api_keys": [
            {
                "label": "primary",
                "role": role,
                "key_hash": _hash_key(raw),
                "key_prefix": raw[:6],
            }
        ],
    }
    save_org(org)
    return org, raw


def list_orgs_public() -> list[dict]:
    out = []
    for path in list_org_files():
        org = json.loads(path.read_text(encoding="utf-8"))
        out.append(
            {
                "id": org["id"],
                "display_name": org.get("display_name"),
                "key_count": len(org.get("api_keys") or []),
            }
        )
    return out


def can_review(p: Principal) -> bool:
    return p.role in ("reviewer", "admin")


def can_upload(p: Principal) -> bool:
    return p.role in ("uploader", "reviewer", "admin")


def org_scope(p: Principal) -> str | None:
    """None means all orgs (*)."""
    if p.org_id == "*" or p.role == "admin" and p.org_id == "*":
        return None
    if p.org_id == "*":
        return None
    return p.org_id
