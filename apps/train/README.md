# Nepal Oral Train (`apps/train`)

Expo (React Native) MVP for **mother-tongue practice + self/guardian recording**.

## Features (MVP)

- Demo language track (fictional) offline
- Learn / phrasebook / language origin screens
- Operator consent (persisted)
- Self-record with license choice (`private` default)
- **Guardian session** dual consent + prompts
- Local upload queue (persisted; play / remove / clear)
- About screen with the three `AkAiNp` dataset repos

## Run

```bash
cd apps/train
npm start
# then press a for Android emulator, w for web, or scan QR with Expo Go
```

**Important:** this monorepo root is not the Expo app. Always run Expo / EAS from `apps/train` (the folder that contains `app.json`).

```bash
# wrong (repo root) → "Run this command inside a project directory"
# npx eas-cli init ...

# right
cd apps/train
npx eas-cli@latest init --id 9638d936-13b9-4b27-9e1e-77b302cfda74
```

EAS project is linked (`extra.eas.projectId`, owner `akaiteks-team`). Preview APK:

```bash
cd apps/train
npx eas-cli@latest build -p android --profile preview
```

Microphone requires a **device or emulator with audio** (web may be limited).

## Hugging Face

Open packs and fine-tunes later publish under **`AkAiNp`**.  
This app does **not** embed HF write tokens. See `docs/HUGGINGFACE.md`.

## Next

- Persist queue (AsyncStorage / SQLite)
- API upload + offline retry
- Load open packs from HF dataset when steward-published
