# Hugging Face strategy — `AkAiNp`

**Account:** [https://huggingface.co/AkAiNp](https://huggingface.co/AkAiNp)  
CLI identity: `AkAiNp` (also in org **`nepalAKT`** — you can re-bootstrap under that org later with `$env:HF_ORG=nepalAKT`).

All **public ML artifacts** for this program currently live under **`AkAiNp`**. Optional later: transfer/recreate under `nepalAKT` for a cleaner institutional face.

**Bootstrap / re-sync cards from this monorepo:**

```powershell
pwsh scripts/hf_bootstrap_datasets.ps1
```

This does **not** replace the multi-tenant API for private fieldwork. Hugging Face is the **open / research publication + training layer**, not the only store for `private` family recordings.

### Live dataset URLs

| Repo | URL |
|------|-----|
| Demo | https://huggingface.co/datasets/AkAiNp/nepal-oral-demo |
| Open packs | https://huggingface.co/datasets/AkAiNp/nepal-oral-packs-open |
| Research (gated) | https://huggingface.co/datasets/AkAiNp/nepal-oral-speech-research |

## What to use HF for

| Use | HF product | When | License filter |
|-----|------------|------|----------------|
| Publish open lesson / speech packs | **Datasets** | After steward + clip license = `open` | Open only |
| Hold research-only corpora | **Datasets (gated / private)** | With written research agreement | `research` |
| Fine-tune ASR / TTS / small LMs | **Models** + Training (Jobs / local + `push_to_hub`) | Phase 4+ when density allows | Match training license |
| Host interactive demos | **Spaces** | Archive scanner, pack browser, consent-safe players | No private audio in public Spaces |
| Version open seed audio for the app | **Datasets** or Hub files | App downloads open pack media | Open only |
| Dataset / model cards | Repo cards (YAML + README) | Every public repo | Document consent, varieties, origin |
| Evaluate models | Hub metrics / local `evaluate` + card | After first checkpoints | — |
| Community discoverability | Org profile, collections | Ongoing | — |

## What **not** to put on public HF

- Clips with license `private`
- Unreviewed guardian free-stories
- Executed MoUs, real names, precise home locations
- Anything a track steward has not approved for that tier

Private/research material can use **private or gated** Hub repos **only if** the partner MoU allows Hub hosting; otherwise keep on self-hosted S3/API.

## Three dataset repos (create these first)

Full cards: [hf-datasets/](./hf-datasets/README.md).

| Repo | Visibility | Role |
|------|------------|------|
| **`nepal-oral-demo`** | Public | Fictional fixtures, CI, Expo offline demo — never real speakers |
| **`nepal-oral-packs-open`** | Public | Open educational packs (JSON + seed audio) for the training app |
| **`nepal-oral-speech-research`** | **Gated** | Research-tier speech only; access requests + MoU |

```
AkAiNp/
  nepal-oral-demo
  nepal-oral-packs-open
  nepal-oral-speech-research

  # Optional later if a track is huge:
  # nepal-oral-{track_id}-open-v{N}

  # Models (later)
  whisper-small-nepal-oral-{track}-v{N}
  mms-tts-{track}-v{N}
  nepal-multilingual-lm-{phase}-v{N}

  # Spaces
  nepal-archive-scanner
  nepal-oral-pack-browser
  nepal-oral-contribution-stats
```

**Collections (recommended):**

1. `nepal-oral-datasets` — the three repos above  
2. `nepal-oral-models`  
3. `nepal-oral-spaces`  

### Hub create checklist

1. Create each repo under org `AkAiNp` with the visibility above.  
2. Paste the matching card from `docs/hf-datasets/*.md` as Hub `README.md`.  
3. For `nepal-oral-speech-research`, enable **gated** access and review requests.  
4. Do not upload private fieldwork. Bootstrap demo content only into `nepal-oral-demo`.

## Mapping our data model → Dataset

Each open export row should preserve backbone fields so re-import and training stay ethical:

| Our field | Dataset column / feature |
|-----------|---------------------------|
| `clip.id` | `clip_id` |
| `track_id` / variety | `track_id`, `variety_id` |
| `mode` | `mode` (`self`, `guardian`, …) |
| `license` | `license` (must be `open` for public set) |
| `consent` version ids | `consent_versions` |
| audio | `audio` (HF `Audio` feature) |
| meaning (from item) | `meaning_en`, `meaning_ne` |
| `provisional_text` | `text` (optional) |
| duration / sha256 | `duration_ms`, `sha256` |

**Dataset card must state:**

- Consent model (dual consent for guardian clips)  
- That software is MIT but **this dataset** has its own license (e.g. CC-BY-4.0)  
- Language origin / family / districts (from track)  
- How to withdraw / contact steward  

Export tooling (Phase 2+) should live under `scripts/export_hf_dataset.py` and **refuse** to push non-open clips to a public repo.

## Training / fine-tune path (later)

1. Export open (or approved research) set → `AkAiNp/nepal-oral-…`  
2. Load with `datasets.load_dataset("AkAiNp/…")`  
3. Fine-tune (e.g. Whisper / MMS / small LLM adapters) on GPU locally or HF Jobs  
4. `push_to_hub("AkAiNp/…")` with a **model card** listing train data repos + licenses  
5. Optional: Space demo that only loads open models + open samples  

Do **not** train production models on `private` vault data.

## App integration (near term)

| Phase | HF role for the mobile app |
|-------|----------------------------|
| MVP now | Demo pack stays **in-repo**; no HF required to open the app offline |
| After first open pack | App may `fetch` pack manifest + open seed audio from a public dataset or Space CDN |
| Always | Contribution uploads go to **our API** first; HF publish is a **steward-triggered export**, not every phone upload |

Config placeholder (do not commit tokens):

```bash
# .env.example (server / export scripts only — never in the mobile app for write tokens)
HF_ORG=AkAiNp
HF_TOKEN=   # write token for export CI only
```

Mobile apps should use **read-only** public URLs or a backend proxy — never embed a write token.

## Spaces vs API

| Need | Prefer |
|------|--------|
| Field upload, consent, private queue | `services/api` |
| Public demo, OCR toy, open pack browser | **Spaces** |
| Long-running training | Local GPU / cluster / HF Jobs → Models |

`tools/archive_scanner` already fits a Space under the same org.

## Security project alignment

When you firm up the security project, treat HF as an **external processor**:

- Org 2FA, access tokens scoped (read vs write)  
- No production secrets in Space source  
- Gated datasets for research; review access requests  
- Separate tokens for CI export vs human admin  
- Audit who can create repos under `AkAiNp`  

## Immediate recommendations (this quarter)

1. Create org **collections** and a short org README pointing at this monorepo.  
2. Publish **`nepal-oral-demo`** (schema examples + empty/synthetic audio) so tooling can be tested.  
3. Keep all real partner audio off the Hub until export + MoU checklist pass.  
4. Point `tools/archive_scanner` Space at `AkAiNp` if not already.  
5. Add `HF_ORG=AkAiNp` to server `.env.example` when API lands.

## Related

- [DATA_GOVERNANCE.md](./DATA_GOVERNANCE.md)  
- [ARCHITECTURE.md](./ARCHITECTURE.md)  
- [ROADMAP.md](./ROADMAP.md)  
- [FOR_NGOS.md](./FOR_NGOS.md)  
