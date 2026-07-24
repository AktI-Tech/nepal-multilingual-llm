from __future__ import annotations

from typing import Annotated

from fastapi import (
    Depends,
    FastAPI,
    File,
    Form,
    Header,
    HTTPException,
    Query,
    UploadFile,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from app.config import settings
from app.models import (
    ClipListItem,
    ClipMeta,
    Health,
    ReviewUpdate,
    UploadResponse,
)
from app import store

app = FastAPI(title=settings.api_title, version=settings.api_version)

origins = (
    ["*"]
    if settings.cors_origins.strip() == "*"
    else [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def require_api_key(x_api_key: Annotated[str | None, Header()] = None) -> None:
    if not settings.api_key:
        return
    if x_api_key != settings.api_key:
        raise HTTPException(status_code=401, detail="Invalid or missing X-API-Key")


@app.get("/health", response_model=Health)
def health() -> Health:
    return Health(version=settings.api_version, clip_count=store.clip_count())


@app.get("/v1/clips", response_model=list[ClipListItem])
def list_clips(
    review_status: str | None = Query(default=None),
    license: str | None = Query(default=None),
    track_id: str | None = Query(default=None),
    _: None = Depends(require_api_key),
) -> list[ClipListItem]:
    return store.list_clips(
        review_status=review_status,  # type: ignore[arg-type]
        license_filter=license,
        track_id=track_id,
    )


@app.get("/v1/clips/{clip_id}", response_model=ClipMeta)
def get_clip(clip_id: str, _: None = Depends(require_api_key)) -> ClipMeta:
    meta = store.get_clip(clip_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Clip not found")
    return meta


@app.get("/v1/clips/{clip_id}/audio")
def get_audio(clip_id: str, _: None = Depends(require_api_key)):
    meta = store.get_clip(clip_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Clip not found")
    path = settings.data_dir / meta.audio_path
    if not path.exists():
        raise HTTPException(status_code=404, detail="Audio file missing")
    return FileResponse(path, media_type=meta.audio_mime, filename=path.name)


@app.patch("/v1/clips/{clip_id}/review", response_model=ClipMeta)
def review_clip(
    clip_id: str,
    body: ReviewUpdate,
    _: None = Depends(require_api_key),
) -> ClipMeta:
    meta = store.update_review(clip_id, body.review_status)
    if not meta:
        raise HTTPException(status_code=404, detail="Clip not found")
    return meta


@app.post("/v1/clips", response_model=UploadResponse)
async def upload_clip(
    audio: UploadFile = File(...),
    client_clip_id: str | None = Form(default=None),
    org_id: str = Form(default="demo-org"),
    track_id: str = Form(...),
    session_id: str | None = Form(default=None),
    item_id: str | None = Form(default=None),
    mode: str = Form(default="self"),
    license: str = Form(default="private"),
    variety_id: str | None = Form(default=None),
    note: str | None = Form(default=None),
    source_clip_id: str | None = Form(default=None),
    operator_token: str | None = Form(default=None),
    speaker_token: str | None = Form(default=None),
    consent_versions: str = Form(default=""),
    created_at: str | None = Form(default=None),
    _: None = Depends(require_api_key),
) -> UploadResponse:
    data = await audio.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty audio file")
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(status_code=413, detail="File too large")

    if license not in ("private", "research", "open"):
        raise HTTPException(status_code=400, detail="Invalid license")
    if mode not in ("self", "guardian", "respeak", "translate", "teach", "story"):
        raise HTTPException(status_code=400, detail="Invalid mode")

    fields = {
        "client_clip_id": client_clip_id,
        "org_id": org_id,
        "track_id": track_id,
        "session_id": session_id,
        "item_id": item_id,
        "mode": mode,
        "license": license,
        "variety_id": variety_id,
        "note": note,
        "source_clip_id": source_clip_id,
        "operator_token": operator_token,
        "speaker_token": speaker_token,
        "consent_versions": consent_versions,
        "created_at": created_at,
    }
    meta = await store.store_upload(
        audio=data,
        filename=audio.filename or "clip.m4a",
        mime=audio.content_type or "audio/m4a",
        fields=fields,
    )
    return UploadResponse(
        id=meta.id,
        client_clip_id=meta.client_clip_id,
        review_status=meta.review_status,
        audio_sha256=meta.audio_sha256,
        received_at=meta.received_at,
    )
