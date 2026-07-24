from __future__ import annotations

import hashlib
import json
import uuid
from datetime import datetime, timezone
from pathlib import Path

from app.config import settings
from app.models import ClipListItem, ClipMeta, ReviewStatus
from app.storage import get_storage


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _meta_path(clip_id: str) -> Path:
    return settings.data_dir / "meta" / f"{clip_id}.json"


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def list_clips(
    *,
    review_status: ReviewStatus | None = None,
    license_filter: str | None = None,
    track_id: str | None = None,
    org_id: str | None = None,
) -> list[ClipListItem]:
    items: list[ClipListItem] = []
    meta_dir = settings.data_dir / "meta"
    for path in sorted(meta_dir.glob("*.json"), reverse=True):
        raw = json.loads(path.read_text(encoding="utf-8"))
        meta = ClipMeta.model_validate(raw)
        if org_id and meta.org_id != org_id:
            continue
        if review_status and meta.review_status != review_status:
            continue
        if license_filter and meta.license != license_filter:
            continue
        if track_id and meta.track_id != track_id:
            continue
        items.append(
            ClipListItem(
                id=meta.id,
                client_clip_id=meta.client_clip_id,
                org_id=meta.org_id,
                track_id=meta.track_id,
                mode=meta.mode,
                license=meta.license,
                variety_id=meta.variety_id,
                note=meta.note,
                review_status=meta.review_status,
                audio_sha256=meta.audio_sha256,
                audio_bytes=meta.audio_bytes,
                created_at=meta.created_at,
                received_at=meta.received_at,
            )
        )
    return items


def get_clip(clip_id: str) -> ClipMeta | None:
    path = _meta_path(clip_id)
    if not path.exists():
        return None
    return ClipMeta.model_validate(json.loads(path.read_text(encoding="utf-8")))


def save_clip_meta(meta: ClipMeta) -> None:
    path = _meta_path(meta.id)
    path.write_text(meta.model_dump_json(indent=2), encoding="utf-8")


def find_by_client_id(client_clip_id: str) -> ClipMeta | None:
    for path in (settings.data_dir / "meta").glob("*.json"):
        raw = json.loads(path.read_text(encoding="utf-8"))
        if raw.get("client_clip_id") == client_clip_id:
            return ClipMeta.model_validate(raw)
    return None


def find_by_sha256(digest: str) -> ClipMeta | None:
    for path in (settings.data_dir / "meta").glob("*.json"):
        raw = json.loads(path.read_text(encoding="utf-8"))
        if raw.get("audio_sha256") == digest:
            return ClipMeta.model_validate(raw)
    return None


async def store_upload(
    *,
    audio: bytes,
    filename: str,
    mime: str,
    fields: dict,
) -> ClipMeta:
    digest = sha256_bytes(audio)
    storage = get_storage()

    client_id = fields.get("client_clip_id") or None
    if client_id:
        existing = find_by_client_id(client_id)
        if existing:
            return existing
    existing_hash = find_by_sha256(digest)
    if existing_hash and client_id is None:
        return existing_hash

    clip_id = str(uuid.uuid4())
    ext = Path(filename).suffix or ".m4a"
    if len(ext) > 8:
        ext = ".m4a"
    key = f"audio/{clip_id}{ext}"
    storage.put_bytes(key, audio, mime or "audio/m4a")

    consent_raw = fields.get("consent_versions") or ""
    consent_versions = [c.strip() for c in consent_raw.split(",") if c.strip()]

    meta = ClipMeta(
        id=clip_id,
        client_clip_id=client_id,
        org_id=fields.get("org_id") or "demo-org",
        track_id=fields.get("track_id") or "unknown",
        session_id=fields.get("session_id") or None,
        item_id=fields.get("item_id") or None,
        mode=fields.get("mode") or "self",  # type: ignore[arg-type]
        license=fields.get("license") or "private",  # type: ignore[arg-type]
        variety_id=fields.get("variety_id") or None,
        note=fields.get("note") or None,
        source_clip_id=fields.get("source_clip_id") or None,
        operator_token=fields.get("operator_token") or None,
        speaker_token=fields.get("speaker_token") or None,
        consent_versions=consent_versions,
        review_status="pending",
        audio_path=key,
        audio_sha256=digest,
        audio_mime=mime or "audio/m4a",
        audio_bytes=len(audio),
        created_at=fields.get("created_at") or _now(),
        received_at=_now(),
    )
    save_clip_meta(meta)
    return meta


def update_review(clip_id: str, status: ReviewStatus) -> ClipMeta | None:
    meta = get_clip(clip_id)
    if not meta:
        return None
    meta.review_status = status
    save_clip_meta(meta)
    return meta


def clip_count() -> int:
    return len(list((settings.data_dir / "meta").glob("*.json")))
