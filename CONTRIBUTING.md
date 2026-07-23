# Contributing

Thank you for helping build an open backbone for Nepal’s oral languages.

## Ways to contribute

| Path | Examples |
|------|----------|
| Code | Mobile UX, API, admin, schemas, tests |
| Content protocols | Prompt lists, picture sets, translations of UI/consent |
| Community | Partner introductions, stewarding a track (not via random PRs of audio) |
| Docs | Clarity for NGOs, field protocol improvements |
| Review | Issue triage, accessibility, offline edge cases |

**Do not** open PRs that add real community recordings or personal data. Audio belongs in consented storage, not git.

## Development principles

1. **Schema stability** beats feature sprawl — change `packages/schema` carefully.  
2. **Consent and license** are product features, not footnotes.  
3. **Offline-first** thinking for anything mobile.  
4. **Respect** indigenous knowledge; no scrape-and-dump datasets.  
5. Prefer small PRs with a clear problem statement.

## Getting started (Phase 0–1)

```text
# Schemas and demo pack — no heavy toolchain required
packages/schema/
data/packs/_demo/
docs/
```

Mobile/API scaffolds will land in Phase 1 under `apps/` and `services/`. Follow their READMEs when present.

## Pull requests

1. Fork and branch from `main`.  
2. Describe *why*, not only *what*.  
3. Update schemas/docs if you change data shapes.  
4. Do not commit secrets, `.env`, or media from real speakers.  
5. Be kind in review.

## Track content vs code

- **Code/docs/schemas** → GitHub PRs.  
- **Language track content** → track steward / partner admin tools / MoU process ([docs/FOR_NGOS.md](docs/FOR_NGOS.md)).

## License

Code contributions are accepted under the repository **MIT** license.  
You confirm you have the right to submit the material.

## Code of conduct

See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Questions

Open a GitHub issue with the `question` label, or contact the maintainers listed in the README.
