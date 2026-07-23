# Shared JSON Schemas

Canonical shapes for the oral-language backbone. Mobile, API, and admin should validate against these.

## Files

| Schema | Entity |
|--------|--------|
| `org.schema.json` | NGO / community tenant |
| `track.schema.json` | Language variety + origin metadata |
| `pack.schema.json` | Versioned lesson bundle |
| `item.schema.json` | Single lesson / prompt card |
| `consent.schema.json` | Consent event |
| `clip.schema.json` | Recorded audio metadata |
| `session.schema.json` | Self or guardian session |

Examples: `examples/`.

## Versioning

- Breaking changes bump the `schema_version` field inside documents and this folder’s release notes.
- Prefer additive optional fields over renames.

## Validation

Any JSON Schema Draft 2020-12 validator works, e.g.:

```bash
# example with check-jsonschema if installed
check-jsonschema --schemafile track.schema.json examples/track_demo.json
```

## Rules

- No real speaker PII in examples.
- Audio is referenced by URI/path + `sha256`, never inlined.
- `license` on clips: `private` | `research` | `open`.
