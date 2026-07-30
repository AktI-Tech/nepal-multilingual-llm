from __future__ import annotations

import logging
from pathlib import Path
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
from fastapi.responses import FileResponse, Response
from fastapi.staticfiles import StaticFiles

from app import orgs, packs, store
from app.config import settings
from app.models import (
    ClipListItem,
    ClipMeta,
    Health,
    MeResponse,
    OrgCreate,
    OrgCreateResponse,
    PackListItem,
    PackManifest,
    PromoteRequest,
    ReviewUpdate,
    UploadResponse,
)
from app.orgs import Principal, can_review, can_upload
from app.storage import get_storage

logger = logging.getLogger("uvicorn.error")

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

STATIC_DIR = Path(__file__).resolve().parent / "static"
if STATIC_DIR.exists():
    app.mount("/admin", StaticFiles(directory=STATIC_DIR / "admin", html=True), name="admin")


@app.on_event("startup")
def on_startup() -> None:
    demo_key = orgs.bootstrap_demo_org()
    if demo_key:
        logger.info(
            "Bootstrapped demo-org. API key (save it): %s",
            demo_key,
        )
    logger.info(
        "Storage backend=%s open_local_dev=%s",
        settings.storage_backend,
        settings.open_local_dev,
    )


def get_principal(
    x_api_key: Annotated[str | None, Header()] = None,
) -> Principal:
    p = orgs.resolve_principal(x_api_key)
    if not p:
        raise HTTPException(
            status_code=401,
            detail="Invalid or missing X-API-Key",
        )
    return p


def require_upload(p: Principal = Depends(get_principal)) -> Principal:
    if not can_upload(p):
        raise HTTPException(status_code=403, detail="Upload not allowed")
    return p


def require_reviewer(p: Principal = Depends(get_principal)) -> Principal:
    if not can_review(p):
        raise HTTPException(status_code=403, detail="Review not allowed")
    return p


def _org_filter(p: Principal) -> str | None:
    if p.org_id == "*":
        return None
    return p.org_id


@app.get("/health", response_model=Health)
def health() -> Health:
    return Health(
        version=settings.api_version,
        clip_count=store.clip_count(),
        storage_backend=settings.storage_backend,
    )


@app.get("/v1/me", response_model=MeResponse)
def me(p: Principal = Depends(get_principal)) -> MeResponse:
    return MeResponse(
        org_id=p.org_id,
        role=p.role,
        display_name=p.display_name,
        key_label=p.key_label,
    )


@app.get("/v1/orgs")
def list_orgs(p: Principal = Depends(get_principal)) -> list[dict]:
    if p.org_id != "*" and p.role != "admin":
        # Non-platform: only see own org summary
        org = orgs.load_org(p.org_id)
        if not org:
            return []
        return [
            {
                "id": org["id"],
                "display_name": org.get("display_name"),
                "key_count": len(org.get("api_keys") or []),
            }
        ]
    return orgs.list_orgs_public()


@app.post("/v1/orgs", response_model=OrgCreateResponse)
def create_org(
    body: OrgCreate,
    p: Principal = Depends(get_principal),
) -> OrgCreateResponse:
    if p.org_id != "*" and p.role != "admin":
        # Only platform admin or open-dev admin for demo-org bootstrap path
        if not (p.role == "admin" and settings.open_local_dev):
            raise HTTPException(status_code=403, detail="Admin required")
    try:
        org, raw = orgs.create_org(body.id, body.display_name)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    return OrgCreateResponse(
        id=org["id"],
        display_name=org["display_name"],
        api_key=raw,
    )


@app.get("/v1/clips", response_model=list[ClipListItem])
def list_clips(
    review_status: str | None = Query(default=None),
    license: str | None = Query(default=None),
    track_id: str | None = Query(default=None),
    p: Principal = Depends(get_principal),
) -> list[ClipListItem]:
    return store.list_clips(
        review_status=review_status,  # type: ignore[arg-type]
        license_filter=license,
        track_id=track_id,
        org_id=_org_filter(p),
    )


@app.get("/v1/clips/{clip_id}", response_model=ClipMeta)
def get_clip(
    clip_id: str, p: Principal = Depends(get_principal)
) -> ClipMeta:
    meta = store.get_clip(clip_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Clip not found")
    scope = _org_filter(p)
    if scope and meta.org_id != scope:
        raise HTTPException(status_code=404, detail="Clip not found")
    return meta


@app.get("/v1/clips/{clip_id}/audio")
def get_audio(clip_id: str, p: Principal = Depends(get_principal)):
    meta = store.get_clip(clip_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Clip not found")
    scope = _org_filter(p)
    if scope and meta.org_id != scope:
        raise HTTPException(status_code=404, detail="Clip not found")

    storage = get_storage()
    local = storage.local_path(meta.audio_path)
    if local is not None:
        return FileResponse(
            local, media_type=meta.audio_mime, filename=local.name
        )
    try:
        data = storage.get_bytes(meta.audio_path)
    except Exception as e:
        raise HTTPException(status_code=404, detail="Audio missing") from e
    return Response(content=data, media_type=meta.audio_mime)


@app.patch("/v1/clips/{clip_id}/review", response_model=ClipMeta)
def review_clip(
    clip_id: str,
    body: ReviewUpdate,
    p: Principal = Depends(require_reviewer),
) -> ClipMeta:
    meta = store.get_clip(clip_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Clip not found")
    scope = _org_filter(p)
    if scope and meta.org_id != scope:
        raise HTTPException(status_code=404, detail="Clip not found")
    updated = store.update_review(clip_id, body.review_status)
    if not updated:
        raise HTTPException(status_code=404, detail="Clip not found")
    return updated


@app.post("/v1/clips", response_model=UploadResponse)
async def upload_clip(
    audio: UploadFile = File(...),
    client_clip_id: str | None = Form(default=None),
    org_id: str | None = Form(default=None),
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
    p: Principal = Depends(require_upload),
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

    # Org is taken from the API key principal (not client spoof)
    resolved_org = p.org_id if p.org_id != "*" else (org_id or "demo-org")

    fields = {
        "client_clip_id": client_clip_id,
        "org_id": resolved_org,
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
        org_id=meta.org_id,
        review_status=meta.review_status,
        audio_sha256=meta.audio_sha256,
        received_at=meta.received_at,
    )


@app.get("/v1/packs", response_model=list[PackListItem])
def list_packs(
    track_id: str | None = Query(default=None),
    published_only: bool = Query(default=False),
    p: Principal = Depends(get_principal),
) -> list[PackListItem]:
    scope = _org_filter(p)
    # Learners (uploader-only) default to published packs
    pub = published_only or p.role == "uploader"
    found = packs.list_packs(
        org_id=scope,
        track_id=track_id,
        published_only=pub if p.role == "uploader" else published_only,
    )
    return [
        PackListItem(
            id=pk.id,
            org_id=pk.org_id,
            track_id=pk.track_id,
            title=pk.title,
            version=pk.version,
            published=pk.published,
            item_count=len(pk.items),
            updated_at=pk.updated_at,
        )
        for pk in found
    ]


@app.get("/v1/packs/{org_id}/{pack_id}", response_model=PackManifest)
def get_pack(
    org_id: str,
    pack_id: str,
    p: Principal = Depends(get_principal),
) -> PackManifest:
    scope = _org_filter(p)
    if scope and scope != org_id:
        raise HTTPException(status_code=404, detail="Pack not found")
    pack = packs.load_pack(org_id, pack_id)
    if not pack:
        raise HTTPException(status_code=404, detail="Pack not found")
    # Uploaders may only pull published packs (learners)
    if p.role == "uploader" and not pack.published:
        raise HTTPException(status_code=404, detail="Pack not found")
    return pack


@app.post("/v1/clips/{clip_id}/promote", response_model=PackManifest)
def promote_clip(
    clip_id: str,
    body: PromoteRequest,
    p: Principal = Depends(require_reviewer),
) -> PackManifest:
    meta = store.get_clip(clip_id)
    if not meta:
        raise HTTPException(status_code=404, detail="Clip not found")
    scope = _org_filter(p)
    if scope and meta.org_id != scope:
        raise HTTPException(status_code=404, detail="Clip not found")
    try:
        return packs.promote_clip(meta, body, actor_org=p.org_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
