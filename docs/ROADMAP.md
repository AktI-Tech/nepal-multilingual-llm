# Roadmap — Open Oral-Language Backbone for Nepal

## Vision

Build **shared open-source infrastructure** for mother-tongue survival in Nepal: a mobile training app where young people practice oral languages and document them — including recording parents and grandparents — so communities and NGOs share one ethical backbone instead of reinventing recorders, consent, and lesson packs.

**Learn ↔ Contribute ↔ Transmit.**  
Youth learn from elder audio; elders’ voices become lesson material for the next generation.

Long-horizon (years 3–10): speech models, multilingual LLMs, legal-tech tools — only on curated, permitted data.  
Year-1 focus: credible open platform + intergenerational recording + first partner language track.

## Product decisions

| Decision | Choice |
|----------|--------|
| Front door | Training app (practice + drills) |
| Capture | Self-recording + **youth records guardians/elders** |
| Languages | Partner-gated (unlocked with steward + seed content) |
| Software | Open source (MIT) |
| Audio rights | Per-clip license; **private by default** |
| Role | Sector backbone for NGOs in endangered-language work |

## Phases

### Phase 0 — Open foundations (weeks 1–4) — *largely complete in repo*

- [x] Strategy and roadmap
- [x] Governance docs (data, contributing, CoC)
- [x] Consent + MoU templates (`data/legal/`)
- [x] Shared JSON schemas (`packages/schema/`)
- [x] Demo language pack (`data/packs/_demo/`)
- [ ] Partner outreach (parallel; outside git)

### Phase 1 — MVP app (months 1–3)

- [x] Expo mobile app scaffold: lessons, self-record, guardian session, local queue (`apps/train`)
- [x] Persist operator consent + queue (AsyncStorage)
- [x] Document three HF dataset repos (`docs/hf-datasets/`)
- [x] Learn progress + meaning quiz (offline)
- [x] Variety/dialect selection (profile)
- [x] Contribute modes: respeak, teach phrase, guardian story prompts
- [x] Queue JSON export (share sheet) for backup / pre-API handoff
- [x] Minimal FastAPI: multipart clip upload, list, review, local disk (`services/api`)
- [x] App queue: API URL settings, ping, upload pending, per-clip retry + status
- [x] Partner review UI at `/admin/` (approve / reject / play)
- [x] Org API keys (uploader/reviewer/admin) + open local dev
- [x] S3-compatible storage backend (optional via `STORAGE_BACKEND=s3`)
- [ ] Postgres metadata (replace JSON files)
- [ ] Presigned direct-to-S3 uploads
- [ ] Optional: read-only fetch of open packs from `AkAiNp` HF datasets
- [ ] Public repo ready for external contributors
- [x] Demo track only in public builds

### Phase 2 — First partner track (months 3–6)

- [ ] First language unlocked after MoU-lite + ≥50 seed items
- [ ] Field-test dual consent (youth + elder)
- [x] Review → promote approved clips into practice packs (`POST /v1/clips/{id}/promote`)
- [x] App loads remote packs into Learn (`Packs` screen + PackContext)
- [ ] Export open-licensed subset (if any)
- [ ] Case study for NGOs

### Phase 3 — Backbone hardening (months 6–12)

- [ ] Docker self-host path
- [ ] Soft white-label (logo, project name)
- [ ] Origin atlas + variety handling
- [ ] 2–4 orgs/tracks
- [ ] Optional classroom / facilitator roster

### Phase 4 — Speech tech & scale (year 2+)

- [ ] Export open packs to Hugging Face (`AkAiNp`) — see [HUGGINGFACE.md](./HUGGINGFACE.md)
- [ ] ASR/TTS fine-tunes → HF Models where density + license allow
- [ ] Spaces for open pack browser / demos
- [ ] Cross-org open educational pack discovery
- [ ] Downstream multilingual models / legal-tech from permitted data only

## Success criteria (year 1)

1. Strangers can clone the repo, run a demo, and understand data governance.
2. Android app supports training + self-record + guardian mode.
3. At least one real partner track (not demo).
4. Dual consent used in real guardian sessions.
5. At least one external contributor or second org evaluating self-host.
6. Clear public story: sector infrastructure, not a one-off pilot.

## What we will not do in year 1

- Launch empty language tracks without stewards
- Force all community audio to be open
- Prioritize LLM training over consent and pack quality
- Put real community audio in git

## Related docs

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DATA_GOVERNANCE.md](./DATA_GOVERNANCE.md)
- [FIELD_PROTOCOL.md](./FIELD_PROTOCOL.md)
- [FOR_NGOS.md](./FOR_NGOS.md)
- [CONTRIBUTING.md](../CONTRIBUTING.md)
