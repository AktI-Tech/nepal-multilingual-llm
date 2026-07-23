# Data Governance

**Open software ≠ open every recording.**

This project open-sources code and protocols so communities and NGOs can collaborate. Community speech and cultural knowledge remain under **speaker and community control**.

## Principles

1. **Consent first** — no upload without recorded consent (self or dual youth–elder).
2. **Private by default** — new clips are `private` until the speaker (and track steward, for pack publish) chooses otherwise.
3. **Purpose limitation** — data is for language learning, documentation, revitalization, and (only if licensed) research or model training.
4. **No silent commercial resale** — commercial use requires explicit license and steward agreement.
5. **Withdrawal** — speakers and operators can request deletion of identifiable contributions.
6. **Partner veto** — track stewards can refuse publication or export of their track’s content.
7. **Minors** — no collection from child speakers without a parental consent flow; youth operators under 18 get extra guidance.

## License tiers (per clip)

| Tier | Code | Meaning |
|------|------|---------|
| Private | `private` | Family / org vault only; not for public packs or model training |
| Research | `research` | May be used by named research partners under agreement; not public dump |
| Open | `open` | Redistributable under a stated open content license (e.g. CC-BY-4.0, CC-BY-NC-4.0) |

Pack-level defaults may be stricter than the most open clip in the pack.

## Roles and rights

| Role | Data rights |
|------|-------------|
| Speaker | Consent, license choice, withdraw own speech |
| Operator (youth) | Runs session; does not override speaker license |
| Track steward | Publish/veto practice packs; set track policy |
| Org admin | Manage org members; export only by license rules |
| Platform maintainer | Ops, security, schema — not owner of community audio |

## What may be stored

- Audio/video clips and checksums
- Prompt IDs, mode (self / guardian / respeak / translate / teach)
- Consent version and timestamps
- Pseudonymous tokens (prefer over real names)
- Optional: age band, district (approximate), variety/dialect
- Language-origin metadata on tracks (family, homeland, script status)

## What we avoid

- Requiring legal names for basic contribution
- Precise home GPS without clear need and consent
- Publishing free-story content without extra confirmation
- Committing real community audio to git
- Training models on `private` or `research` data without written agreement

## Model training policy

| Clip license | Default allowed for model training? |
|--------------|-------------------------------------|
| `private` | No |
| `research` | Only under written research agreement |
| `open` | Yes, if the stated content license allows it |

Downstream LLM / ASR / TTS work in this monorepo must filter by license.

## Hugging Face (`AkAiNp`)

- **Public Datasets / Spaces / Models:** only `open` (or synthetic demo) material, plus required dataset/model cards.  
- **Gated/private Hub repos:** only if MoU allows; still never for clips that remain `private` without speaker+steward approval.  
- Training jobs that `push_to_hub` must list source dataset repos and licenses on the model card.  
- Full layout and naming: [HUGGINGFACE.md](./HUGGINGFACE.md).

## Exports

Exports must:

1. Filter by license tier requested
2. Include consent version and license on every row/file
3. Exclude withdrawn or rejected clips
4. Respect steward holds

## Incidents

Suspected misuse, leak, or consent failure: stop distribution of affected clips, notify stewards, document in an incident note under `data/legal/incidents/` (private; not public unless required).

## Related

- Consent templates: `data/legal/`
- Field protocol: [FIELD_PROTOCOL.md](./FIELD_PROTOCOL.md)
- Schemas: `packages/schema/`
