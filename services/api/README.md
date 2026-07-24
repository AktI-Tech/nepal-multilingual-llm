# services/api — Nepal Oral Backbone API (v0.1)

Minimal FastAPI backend for **consented clip upload**, listing, and review status.  
Local disk storage (no S3 yet). Suitable for LAN demos with the Expo app.

## Quick start

```bash
cd services/api
python -m venv .venv

# Windows
.\.venv\Scripts\activate
# macOS/Linux
# source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

> Port **8001** is the project default (8000 is often taken by other local APIs).

- Health: http://127.0.0.1:8001/health  
- Docs: http://127.0.0.1:8001/docs  

**Phone on same Wi‑Fi:** use your PC’s LAN IP, e.g. `http://192.168.1.20:8001`  
in the app’s API base URL (Queue → set URL).

## Auth

If `API_KEY` is set in `.env`, clients must send header `X-API-Key: <key>`.  
If empty (default), uploads work without a key for local dev only.

## Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/health` | Liveness + clip count |
| POST | `/v1/clips` | Multipart audio + metadata |
| GET | `/v1/clips` | List (filter `review_status`, `license`, `track_id`) |
| GET | `/v1/clips/{id}` | Metadata |
| GET | `/v1/clips/{id}/audio` | Audio file |
| PATCH | `/v1/clips/{id}/review` | `{ "review_status": "approved" \| … }` |

### Upload fields (form)

`audio` (file), `track_id`, `mode`, `license`, optional: `client_clip_id`, `item_id`, `variety_id`, `note`, `source_clip_id`, `consent_versions` (comma-separated), `created_at`, `org_id`.

**Idempotency:** re-upload with the same `client_clip_id` returns the existing row.

## Data layout

```
services/api/data/
  audio/{uuid}.m4a
  meta/{uuid}.json
```

Do not commit real community audio. `data/` is gitignored.

## License tiers

Stored per clip: `private` | `research` | `open`.  
Export to public HF must filter to `open` only (tooling later).

## Next

- Postgres + S3/R2  
- Partner admin UI  
- Presigned uploads  
- Auth per org  
