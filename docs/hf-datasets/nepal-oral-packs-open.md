# Dataset card — `AkAiNp/nepal-oral-packs-open`

Copy this file to the Hub as `README.md` when creating the dataset repo.

```yaml
---
pretty_name: Nepal Oral Open Packs
language:
  - ne
  - en
  - multilingual
license: cc-by-4.0
task_categories:
  - automatic-speech-recognition
  - text-to-speech
  - audio-classification
tags:
  - nepal
  - oral-languages
  - mother-tongue
  - education
  - lesson-packs
  - language-documentation
size_categories:
  - n<1K
---
```

> **Note:** Change `license` on the Hub if a steward pack uses a different open license (e.g. CC-BY-NC-4.0). Prefer per-row `content_license` when mixed.

## Summary

**Public educational packs** for the Nepal Oral Train app and NGO classroom use:

- Versioned **lesson packs** (meanings, tags, provisional text)  
- **Seed / model-speaker audio** only when license is **open**  
- Language **origin metadata** (family, homeland, script status, varieties)  
- Multi-track over time; starts empty or with steward-approved open content only  

This is what the mobile app may **download read-only** after a pack is published.  
It is **not** a dump of every phone contribution.

## Pipeline

```
Partner seed / reviewed open clips
  → pack version in API
  → steward “publish open pack”
  → export → AkAiNp/nepal-oral-packs-open
  → app / Spaces fetch manifest + audio
```

## Intended uses

| OK | Not OK |
|----|--------|
| In-app lessons, phrasebooks | Assuming all rows are the same language |
| Open pedagogy, Bloom/SIL-style materials | Ignoring `track_id` / `variety_id` |
| Fine-tune TTS/ASR **only** on rows that include audio + open license | Training on rows without audio as speech |
| Research citing language origin fields | Re-identifying speakers (none should be named) |

## Data fields (target schema)

| Field | Type | Notes |
|-------|------|--------|
| `pack_id` | string | Pack bundle id |
| `pack_version` | string | Semver |
| `track_id` | string | Language track |
| `item_id` | string | Lesson card id |
| `kind` | string | word / phrase / … |
| `meaning_en` / `meaning_ne` | string | |
| `provisional_text` | string | Optional; orthography may be experimental |
| `tags` | list[string] | |
| `family` | string | From track |
| `variety_id` | string | |
| `script_status` | string | |
| `homelands` | list[string] | |
| `origin_summary_en` | string | Short atlas blurb |
| `audio` | Audio | Seed audio if present |
| `duration_ms` / `sha256` | | |
| `content_license` | string | e.g. `cc-by-4.0` |
| `steward_name` | string | Org or committee label (not private email in public dump if avoidable) |
| `published_at` | string | ISO-8601 |

## Splits

- Prefer one config per track later, or a single `train` table with `track_id` filter.  
- Early v0 may ship **metadata-only** rows (audio null) until seed recordings exist.

## Consent & ethics

- Only material with **open** clip/pack license and steward publish action.  
- Guardian-mode material may appear **only** if the speaker chose open **and** steward approved pack inclusion.  
- Withdrawal: steward can publish a new pack version omitting items; document contact on the card.

## License

Default dataset license **CC-BY-4.0** unless a pack requires stricter terms.  
Software monorepo remains MIT — separate from content.

## Maintenance

- Org: `AkAiNp`  
- Export: steward-triggered only  
- App config key: `HF_ORG` + dataset id `nepal-oral-packs-open`  

## Empty repo bootstrap

Until first partner open pack:

1. Create the Hub repo public with this card.  
2. Optionally push a single “hello” metadata row from demo **clearly tagged** `track_id=demo-himalayan` or keep the dataset empty with card only.  
3. Prefer keeping real demo fixtures only in `nepal-oral-demo` to avoid polluting education packs.
