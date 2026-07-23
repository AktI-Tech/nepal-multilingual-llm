#!/usr/bin/env python3
"""Validate demo pack JSON against packages/schema (optional jsonschema)."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCHEMA_DIR = ROOT / "packages" / "schema"
DEMO = ROOT / "data" / "packs" / "_demo"


def load(path: Path):
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def main() -> int:
    try:
        import jsonschema
        from jsonschema import Draft202012Validator
    except ImportError:
        print("jsonschema not installed; checking JSON parse only.")
        for path in [
            DEMO / "track.json",
            DEMO / "pack.json",
            DEMO / "items.json",
            SCHEMA_DIR / "examples" / "track_demo.json",
            SCHEMA_DIR / "examples" / "clip_guardian_demo.json",
        ]:
            load(path)
            print(f"OK parse {path.relative_to(ROOT)}")
        return 0

    checks = [
        (DEMO / "track.json", SCHEMA_DIR / "track.schema.json"),
        (DEMO / "pack.json", SCHEMA_DIR / "pack.schema.json"),
        (SCHEMA_DIR / "examples" / "clip_guardian_demo.json", SCHEMA_DIR / "clip.schema.json"),
    ]

    for data_path, schema_path in checks:
        data = load(data_path)
        schema = load(schema_path)
        Draft202012Validator(schema).validate(data)
        print(f"OK schema {data_path.relative_to(ROOT)}")

    items = load(DEMO / "items.json")
    item_schema = load(SCHEMA_DIR / "item.schema.json")
    validator = Draft202012Validator(item_schema)
    for item in items:
        validator.validate(item)
    print(f"OK schema {DEMO.relative_to(ROOT)}/items.json ({len(items)} items)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
