# Dataset card — `AkAiNp/nepal-oral-demo`

Copy this file to the Hub as `README.md` when creating the dataset repo.  
YAML block below is Hugging Face dataset-card front matter.

```yaml
---
pretty_name: Nepal Oral Demo
language:
  - und
  - ne
  - en
license: mit
task_categories:
  - audio-classification
  - automatic-speech-recognition
tags:
  - nepal
  - oral-languages
  - demo
  - synthetic
  - language-documentation
size_categories:
  - n<1K
---
```

## Summary

**Public, always-safe fixtures** for the Nepal oral-language backbone.

- Fictional “Demo Himalayan” track only  
- Schema examples aligned with this monorepo (`packages/schema`)  
- Used by CI, export-script tests, and the Expo app’s offline demo pack  
- **No real community speakers, ever**

Source of truth in git: `data/packs/_demo/` + `packages/schema/examples/`.

## Intended uses

| OK | Not OK |
|----|--------|
| Unit tests, pipeline dry-runs | Training production ASR/TTS as if it were real speech |
| Onboarding developers / NGO tech staff | Claiming demographic or linguistic findings |
| App UI without partner data | Substituting for a partner-gated language track |

## Data fields (target schema)

| Field | Type | Notes |
|-------|------|--------|
| `clip_id` | string | Demo ids only |
| `track_id` | string | Always `demo-himalayan` (or similar) |
| `variety_id` | string | e.g. `demo-central` |
| `mode` | string | `self` \| `guardian` \| … |
| `license` | string | `open` for demo rows |
| `meaning_en` / `meaning_ne` | string | Glosses |
| `text` | string | Provisional / placeholder |
| `audio` | Audio | Optional silent or synthetic tone; may be null in early versions |
| `duration_ms` | int | |
| `sha256` | string | Of audio bytes if present |
| `consent_versions` | list[string] | Template version ids, not real consent events |

## Splits

- `train` — small fixed set (e.g. 5–20 rows) for deterministic CI  

## License

- **Software / card text:** MIT (project)  
- **Demo content:** free to use for testing; do not misrepresent as real Nepali languages  

## Maintenance

- Org: `AkAiNp`  
- Linked monorepo: `nepal-multilingual-llm`  
- Contact: maintainers listed on the org / monorepo README  

## Citation

If you use this repo only for tooling tests, a link to the monorepo is enough. Do not cite as linguistic data.
