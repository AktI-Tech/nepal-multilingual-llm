# Architecture

## System overview

```
┌─────────────────────────────────────────────────────────────┐
│  apps/train (Expo / React Native) — Android-first           │
│  Lessons · Self-record · Guardian sessions · Offline packs  │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS when online
┌──────────────────────────▼──────────────────────────────────┐
│  services/api — multi-tenant                                │
│  orgs · tracks · packs · clips · consent · review · export  │
│  Object storage (S3-compatible) for audio                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│  apps/admin — partner dashboard                             │
│  Review queue · pack publish · license filter · stats       │
└─────────────────────────────────────────────────────────────┘

Shared: packages/schema (JSON Schema)
Data on disk (dev): data/packs/, data/fieldwork/ (never real audio in git)

Open / research publication + training (not private vault):
  Hugging Face org: AkAiNp
  Datasets · Models · Spaces  — see docs/HUGGINGFACE.md
```


## Design goals

1. **Offline-first mobile** — rural connectivity is normal, not exceptional.  
2. **Multi-tenant orgs** — many NGOs, isolated tracks.  
3. **Pack-based content** — versioned lesson bundles without app store release for every phrase.  
4. **Consent-linked media** — every clip references a consent record.  
5. **Self-hostable** — NGOs can run their own API + storage.  
6. **Open software, gated content** — demo pack in repo; real audio out of band.

## Repository layout

```
apps/
  train/                 # Mobile training + contribution (Phase 1)
  admin/                 # Partner web dashboard (Phase 1–2)
services/
  api/                   # Multi-tenant API (Phase 1)
packages/
  schema/                # JSON schemas + examples
data/
  packs/_demo/           # Demo track only
  fieldwork/             # Local ingest (gitignored content)
  legal/                 # Templates (no personal data)
docs/                    # Roadmap, governance, protocols
tools/
  archive_scanner/       # Side track (manuscripts / OCR)
```

## Core entities

| Entity | Purpose |
|--------|---------|
| `Org` | NGO or community project tenant |
| `Track` | Language variety + origin metadata + steward |
| `Pack` | Versioned set of lesson items for a track |
| `Item` | One teachable card (meaning, prompt, seed audio ref) |
| `Consent` | Versioned agreement for operator and/or speaker |
| `Clip` | Recorded audio + mode + license + links to consent |
| `Session` | Self or guardian session grouping clips |

Schemas live in `packages/schema/`.

## Mobile (apps/train)

**Stack (planned):** Expo, TypeScript, offline DB (SQLite / WatermelonDB), `expo-audio`, upload queue.

**Modes:**

- Learn (listen, choose meaning, speak)  
- Self contribute  
- Guardian session (dual consent)  
- Respeak / oral translate / teach-a-phrase  

**Offline:** download pack blobs; queue clip uploads with checksums.

## API (services/api)

**Stack (planned):** FastAPI + Postgres + S3-compatible storage (MinIO/R2), or Supabase for early speed with a migration path.

**Key endpoints (sketch):**

- `POST /v1/orgs`, `GET /v1/tracks`  
- `GET /v1/tracks/{id}/packs/latest`  
- `POST /v1/consents`  
- `POST /v1/clips` (multipart or presigned URL)  
- `GET /v1/review/queue`  
- `POST /v1/export` (license-filtered)

Auth: org members + contributor tokens; no requirement for legal name on basic contribute.

## Admin (apps/admin)

Partner reviewers: approve/reject clips, promote to pack, set holds, view counts by license.

## Data flow — guardian session

1. Operator starts guardian session offline.  
2. Dual consent saved locally (`consent` records).  
3. Clips recorded with `mode=guardian`, `operator_id`, `speaker_id`, `consent_ids`.  
4. On network: upload consents then clips (order matters).  
5. Reviewer promotes selected clips → new pack version items point at seed audio.

## Security notes

- Presigned uploads preferred for large audio.  
- Checksums (`sha256`) on every object.  
- Export jobs audited.  
- Separate object prefixes per org.

## Hugging Face (`AkAiNp`)

| Layer | Role |
|-------|------|
| API + object storage | Private/research uploads, consent, review |
| **HF Datasets** | Publish **open** (or gated research) exports after steward approval |
| **HF Models** | Fine-tuned ASR/TTS/LM checkpoints (Phase 4+) |
| **HF Spaces** | Public demos (archive scanner, open pack browser) |

Phones never hold HF write tokens. Export scripts / CI use org tokens. Details: [HUGGINGFACE.md](./HUGGINGFACE.md).

## Non-goals (MVP)

- Real-time multiplayer  
- Automatic ASR required for contribution  
- Social public feed of family stories  
- Training LLMs inside the mobile app  
- Pushing every contribution straight to the Hub  

## Related

- [ROADMAP.md](./ROADMAP.md)
- [DATA_GOVERNANCE.md](./DATA_GOVERNANCE.md)
- [HUGGINGFACE.md](./HUGGINGFACE.md)
- `packages/schema/README.md`
