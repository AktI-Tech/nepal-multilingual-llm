from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field


License = Literal["private", "research", "open"]
Mode = Literal["self", "guardian", "respeak", "translate", "teach", "story"]
ReviewStatus = Literal["pending", "approved", "rejected", "withdrawn"]
UploadStatus = Literal["stored"]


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
    time: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class UploadResponse(BaseModel):
    id: str
    client_clip_id: str | None
    review_status: ReviewStatus
    audio_sha256: str
    received_at: str
