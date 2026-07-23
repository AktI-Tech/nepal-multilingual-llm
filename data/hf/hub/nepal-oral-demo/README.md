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

# Nepal Oral Demo

**Public, always-safe fixtures** for the Nepal oral-language backbone ([AkAiNp](https://huggingface.co/AkAiNp)).

- Fictional “Demo Himalayan” track only
- Schema examples for CI, export-script tests, and the Expo training app offline demo pack
- **No real community speakers, ever**

Monorepo: [nepal-multilingual-llm](https://github.com/) (local project). Source: `data/packs/_demo/` + `packages/schema/examples/`.

## Intended uses

| OK | Not OK |
|----|--------|
| Unit tests, pipeline dry-runs | Training production ASR/TTS as if it were real speech |
| Onboarding developers / NGO tech staff | Claiming demographic or linguistic findings |
| App UI without partner data | Substituting for a partner-gated language track |

## Data fields

| Field | Type | Notes |
|-------|------|--------|
| `clip_id` | string | Demo ids only |
| `track_id` | string | `demo-himalayan` |
| `variety_id` | string | e.g. `demo-central` |
| `mode` | string | `self` \| `guardian` \| … |
| `license` | string | `open` for demo rows |
| `meaning_en` / `meaning_ne` | string | Glosses |
| `text` | string | Provisional / placeholder |
| `audio` | Audio | Optional; may be null in early versions |
| `duration_ms` | int | |
| `sha256` | string | Of audio bytes if present |
| `consent_versions` | list[string] | Template version ids |
| `item_id` | string | Lesson item id |

## Files

- `rows.jsonl` — demo metadata rows (no real audio)

## License

MIT for this fixture content. Do not misrepresent as real Nepali languages.

## Related datasets

- [`AkAiNp/nepal-oral-packs-open`](https://huggingface.co/datasets/AkAiNp/nepal-oral-packs-open) — open educational packs
- [`AkAiNp/nepal-oral-speech-research`](https://huggingface.co/datasets/AkAiNp/nepal-oral-speech-research) — gated research speech
