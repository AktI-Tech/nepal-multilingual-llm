# Hugging Face dataset repos (`AkAiNp`)

Three **stable org-level** dataset repositories. Create these first under  
[https://huggingface.co/AkAiNp](https://huggingface.co/AkAiNp).

| # | Repo id | Visibility | Purpose |
|---|---------|------------|---------|
| 1 | [`nepal-oral-demo`](./nepal-oral-demo.md) | **Public** | Fictional fixtures, CI, app demo pack — **no real speakers** |
| 2 | [`nepal-oral-packs-open`](./nepal-oral-packs-open.md) | **Public** | Open educational packs (JSON + seed audio) for the training app |
| 3 | [`nepal-oral-speech-research`](./nepal-oral-speech-research.md) | **Gated** | Research-tier speech only (not private family vault) |

Per-track open dumps can still be added later (`nepal-oral-{track}-open-vN`) if a single track grows large; until then prefer packing open material into **#2** and research material into **#3**.

## Hard rules

1. **Never** push `license=private` clips to any of these repos.  
2. **#1** must stay synthetic / demo-only forever.  
3. **#2** requires track steward approval + `license=open` (or pack default open with steward OK).  
4. **#3** requires MoU + access-request review; no public dump.  
5. Dataset cards live in this folder; copy README body to the Hub when creating the repo.  
6. Export scripts must refuse wrong-tier pushes (see planned `scripts/export_hf_dataset.py`).

## Load examples (after first publish)

```python
from datasets import load_dataset

# Public demo (safe for CI)
demo = load_dataset("AkAiNp/nepal-oral-demo")

# Open lesson packs for app / pedagogy
packs = load_dataset("AkAiNp/nepal-oral-packs-open")

# Research speech — requires HF access approval
# research = load_dataset("AkAiNp/nepal-oral-speech-research")
```

## Related

- [../HUGGINGFACE.md](../HUGGINGFACE.md) — full org strategy  
- [../DATA_GOVERNANCE.md](../DATA_GOVERNANCE.md) — license tiers  
- Monorepo schemas: `packages/schema/`  
- Demo pack source: `data/packs/_demo/`  
