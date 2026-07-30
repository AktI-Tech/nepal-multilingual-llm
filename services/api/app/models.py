from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field


License = Literal["private", "research", "open"]
Mode = Literal["self", "guardian", "respeak", "translate", "teach", "story"]
ReviewStatus = Literal["pending", "approved", "rejected", "withdrawn"]


class ClipMeta(BaseModel):
    schema_version: str = "1.0.0"
    id: str
    client_clip_id: str | None = None
    org_id: str = "demo-org"
    track_id: str
    session_id: str | None = None
    item_id: str | None = None
    mode: Mode
    license: License = "private"
    variety_id: str | None = None
    note: str | None = None
    source_clip_id: str | None = None
    operator_token: str | None = None
    speaker_token: str | None = None
    consent_versions: list[str] = Field(default_factory=list)
    review_status: ReviewStatus = "pending"
    audio_path: str
    audio_sha256: str
    audio_mime: str = "audio/m4a"
    audio_bytes: int = 0
    created_at: str
    received_at: str


class ClipListItem(BaseModel):
    id: str
    client_clip_id: str | None = None
    org_id: str = "demo-org"
    track_id: str
    mode: Mode
    license: License
    variety_id: str | None = None
    note: str | None = None
    review_status: ReviewStatus
    audio_sha256: str
    audio_bytes: int
    created_at: str
    received_at: str


class ReviewUpdate(BaseModel):
    review_status: ReviewStatus


class Health(BaseModel):
    status: str = "ok"
    version: str
    clip_count: int
    storage_backend: str = "local"
    time: str = Field(
        default_factory=lambda: datetime.now(timezone.utc).isoformat()
    )


class UploadResponse(BaseModel):
    id: str
    client_clip_id: str | None
    org_id: str
    review_status: ReviewStatus
    audio_sha256: str
    received_at: str


class OrgCreate(BaseModel):
    id: str
    display_name: str


class OrgCreateResponse(BaseModel):
    id: str
    display_name: str
    api_key: str
    note: str = "Store this API key securely; it is not shown again."


class MeResponse(BaseModel):
    org_id: str
    role: str
    display_name: str
    key_label: str | None = None


class PackItem(BaseModel):
    id: str
    kind: str = "word"
    meaning_ne: str = ""
    meaning_en: str = ""
    provisional_text: str = ""
    tags: list[str] = Field(default_factory=list)
    license: License = "private"
    variety_id: str | None = None
    source_clip_id: str | None = None
    seed_audio_clip_id: str | None = None
    sort_index: int = 0


class PackManifest(BaseModel):
    schema_version: str = "1.0.0"
    id: str
    org_id: str
    track_id: str
    title: str
    version: str = "0.1.0"
    published: bool = False
    items: list[PackItem] = Field(default_factory=list)
    created_at: str
    updated_at: str


class PromoteRequest(BaseModel):
    """Promote an approved clip into a practice pack item."""

    pack_id: str | None = None
    pack_title: str | None = None
    meaning_ne: str | None = None
    meaning_en: str | None = None
    provisional_text: str | None = None
    kind: str | None = None
    tags: list[str] | None = None
    publish: bool = False


class PackListItem(BaseModel):
    id: str
    org_id: str
    track_id: str
    title: str
    version: str
    published: bool
    item_count: int
    updated_at: str
