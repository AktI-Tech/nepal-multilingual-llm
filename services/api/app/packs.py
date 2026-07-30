from __future__ import annotations

import json
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path

from app.config import settings
from app.models import ClipMeta, PackItem, PackManifest, PromoteRequest

_PACKS = settings.data_dir / "packs"


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _slug(s: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9_-]+", "-", s.strip().lower()).strip("-")
    return s or "pack"


def _pack_path(org_id: str, pack_id: str) -> Path:
    return _PACKS / org_id / f"{pack_id}.json"


def ensure_dirs() -> None:
    _PACKS.mkdir(parents=True, exist_ok=True)


def load_pack(org_id: str, pack_id: str) -> PackManifest | None:
    path = _pack_path(org_id, pack_id)
    if not path.exists():
        return None
    return PackManifest.model_validate(json.loads(path.read_text(encoding="utf-8")))


def save_pack(pack: PackManifest) -> None:
    path = _pack_path(pack.org_id, pack.id)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(pack.model_dump_json(indent=2), encoding="utf-8")


def list_packs(
    *,
    org_id: str | None = None,
    track_id: str | None = None,
    published_only: bool = False,
) -> list[PackManifest]:
    ensure_dirs()
    out: list[PackManifest] = []
    roots = [_PACKS / org_id] if org_id else list(_PACKS.glob("*"))
    for root in roots:
        if not root.is_dir():
            continue
        for path in sorted(root.glob("*.json"), reverse=True):
            pack = PackManifest.model_validate(
                json.loads(path.read_text(encoding="utf-8"))
            )
            if track_id and pack.track_id != track_id:
                continue
            if published_only and not pack.published:
                continue
            out.append(pack)
    return out


def _parse_meanings(note: str | None, item_id: str | None) -> tuple[str, str, str]:
    """Return (meaning_ne, meaning_en, provisional_text)."""
    ne, en, text = "", "", ""
    if note and note.startswith("teach|"):
        # teach|ne=...|en=...
        parts = note.split("|")
        for p in parts[1:]:
            if p.startswith("ne="):
                ne = p[3:]
            elif p.startswith("en="):
                en = p[3:]
        text = en or ne or "taught phrase"
    elif note and note.startswith("story|"):
        text = note
        en = "story"
        ne = "कथा"
    elif item_id:
        text = item_id
        en = item_id
        ne = item_id
    else:
        text = "phrase"
        en = "phrase"
        ne = "वाक्य"
    return ne, en, text


def promote_clip(
    clip: ClipMeta,
    req: PromoteRequest,
    *,
    actor_org: str,
) -> PackManifest:
    """Add an approved clip as a pack lesson item (seed audio = clip)."""
    if clip.review_status != "approved":
        raise ValueError("Only approved clips can be promoted")
    if actor_org != "*" and clip.org_id != actor_org:
        raise ValueError("Clip not in your org")

    ensure_dirs()
    pack_id = req.pack_id or f"{_slug(clip.track_id)}-practice"
    pack = load_pack(clip.org_id, pack_id)
    if pack is None:
        pack = PackManifest(
            id=pack_id,
            org_id=clip.org_id,
            track_id=clip.track_id,
            title=req.pack_title or f"{clip.track_id} practice",
            version="0.1.0",
            published=req.publish,
            items=[],
            created_at=_now(),
            updated_at=_now(),
        )
    else:
        if pack.track_id != clip.track_id:
            raise ValueError("Pack track_id does not match clip track_id")

    # Avoid duplicate promotion of same clip
    if any(i.source_clip_id == clip.id for i in pack.items):
        pack.updated_at = _now()
        if req.publish:
            pack.published = True
        save_pack(pack)
        return pack

    ne, en, provisional = _parse_meanings(clip.note, clip.item_id)
    if req.meaning_ne:
        ne = req.meaning_ne
    if req.meaning_en:
        en = req.meaning_en
    if req.provisional_text:
        provisional = req.provisional_text

    item = PackItem(
        id=str(uuid.uuid4()),
        kind=req.kind or ("phrase" if clip.mode in ("teach", "self") else "word"),
        meaning_ne=ne,
        meaning_en=en,
        provisional_text=provisional,
        tags=req.tags or [clip.mode],
        license=clip.license,
        variety_id=clip.variety_id,
        source_clip_id=clip.id,
        seed_audio_clip_id=clip.id,
        sort_index=len(pack.items) + 1,
    )
    pack.items.append(item)
    pack.updated_at = _now()
    if req.publish:
        pack.published = True
    # bump patch version on each promote
    try:
        major, minor, patch = (pack.version or "0.1.0").split(".")
        pack.version = f"{major}.{minor}.{int(patch) + 1}"
    except Exception:
        pack.version = "0.1.1"

    save_pack(pack)
    return pack
