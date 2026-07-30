# services/api — Nepal Oral Backbone API (v0.2)

FastAPI backend for consented clip **upload**, **partner review**, multi-**org** API keys, and **local or S3** audio storage.

## Quick start

```bash
cd services/api
python -m venv .venv
.\.venv\Scripts\activate   # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

| URL | Purpose |
|-----|---------|
| http://127.0.0.1:8001/health | Health |
| http://127.0.0.1:8001/docs | OpenAPI |
| http://127.0.0.1:8001/admin/ | **Partner review UI** |

Port **8001** is the project default.

On first boot, **demo-org** is created. If you set `DEMO_ORG_API_KEY` (default `demo-local-key`), that key is hashed and stored. With `OPEN_LOCAL_DEV=true` (default), empty `X-API-Key` still works as demo-org admin for local demos.

## Auth model

| Header | Effect |
|--------|--------|
| (none) + open local dev | demo-org admin |
| `X-API-Key: <org key>` | Scoped to that org; role uploader / reviewer / admin |
| `X-API-Key: <API_KEY env>` | Platform admin (`org_id=*`) |

Create an org (admin):

```http
POST /v1/orgs
{ "id": "partner-a", "display_name": "Partner A" }
```

Response includes a one-time **api_key**.

`GET /v1/me` shows current principal.

## Partner review UI

Open `/admin/`, set API base + key, **Connect**. Filter by status, **Load audio**, Approve / Reject / Withdraw.

## Storage

### Local (default)

```
STORAGE_BACKEND=local
services/api/data/audio/
services/api/data/meta/
services/api/data/orgs/
```

### S3-compatible (R2 / MinIO / AWS)

```env
STORAGE_BACKEND=s3
S3_ENDPOINT_URL=https://xxxx.r2.cloudflarestorage.com
S3_BUCKET=nepal-oral
S3_ACCESS_KEY=...
S3_SECRET_KEY=...
S3_PREFIX=nepal-oral/
S3_REGION=auto
```

Metadata still lives on local disk (`data/meta`); only audio bytes go to the bucket. Postgres migration can come later.

## Endpoints (summary)

| Method | Path | Notes |
|--------|------|-------|
| GET | `/health` | |
| GET | `/v1/me` | Auth |
| GET/POST | `/v1/orgs` | List / create |
| POST | `/v1/clips` | Multipart upload |
| GET | `/v1/clips` | Filter by review/license/track; org-scoped |
| GET | `/v1/clips/{id}/audio` | Stream audio |
| PATCH | `/v1/clips/{id}/review` | Reviewer+ |
| POST | `/v1/clips/{id}/promote` | Approved clip → practice pack item |
| GET | `/v1/packs` | List packs |
| GET | `/v1/packs/{org_id}/{pack_id}` | Full pack manifest for the app |

### Promote → Learn loop

1. Upload from the mobile app  
2. In `/admin`, **Approve** the clip  
3. **Promote to pack** or **Promote + publish**  
4. In the app: **Practice packs (API)** → Load into Learn → play seed audio

## Smoke test

```bash
python scripts/smoke_upload.py http://127.0.0.1:8001
```

## Mobile app

In Expo **Queue**, set base URL to `http://<host>:8001` and optional API key, then upload.

## Security notes

- Open local dev is for laptops only — set `OPEN_LOCAL_DEV=false` and real keys in shared environments.
- Never commit `data/` or plaintext production keys.
- License tiers (`private` / `research` / `open`) are stored per clip; public HF export must filter to `open`.
