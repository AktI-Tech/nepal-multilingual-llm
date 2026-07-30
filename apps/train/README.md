# Nepal Oral Train (`apps/train`)

Expo (React Native) MVP for **mother-tongue practice + self/guardian recording**.

## Features (v0.3)

- Demo track offline — 8 cards, 2 varieties
- Learn + **meaning quiz** + practiced progress
- Phrasebook / origin / **profile (variety pick)**
- Operator consent (persisted)
- Self-record with license (`private` default)
- Guardian dual consent + word prompts + **story prompts**
- Contribute hub: **respeak**, **teach a phrase**, guardian modes
- Local queue: play / remove / clear / **export JSON**
- **Upload to backbone API** (ping, upload pending, retry, status)
- **Load practice packs** from API (promoted approved clips → Learn + seed audio)
- About + Hugging Face dataset links

## Run

```bash
cd apps/train
npm install
npx expo start -c
```

Seeing a QR code and nothing else is **normal**. The terminal does not “open the project” for you — **Expo Go on your phone** loads it after it connects.

### Phone connection checklist

1. **Folder:** run commands only in `apps/train` (where `app.json` is), not the monorepo root.
2. **Expo Go:** install from the Play Store / App Store. This project targets **SDK 54**, which matches the store Expo Go build (SDK 57 is *not* on the stores yet — “please update Expo Go” was a false lead if you already had the latest store app).
3. **Scan with Expo Go, not the system Camera app**
   - Android: open **Expo Go** → **Scan QR code**
   - iPhone: Camera can work if it offers “Open in Expo Go”; otherwise use Expo Go’s scanner
4. **Same network:** phone and PC on the same Wi‑Fi (guest/VPN Wi‑Fi often blocks LAN).
5. **Windows Firewall:** allow Node.js / private networks when prompted.
6. If LAN still fails, use tunnel (slower, more reliable off-LAN):

```bash
cd apps/train
npx expo start -c --tunnel
```

7. Optional: in the terminal press **`s`** to switch connection type, or open the **exp://…** URL shown under the QR inside Expo Go manually.

Empty connection list in the server means the phone never reached Metro — almost always network, wrong scanner, or outdated Expo Go.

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

## Upload to local API

1. Start the API (from repo root):

```bash
cd services/api
python -m venv .venv
.\.venv\Scripts\activate   # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

2. In the app **Queue** screen, set API base URL:
   - Emulator/same PC: `http://127.0.0.1:8001`
   - Physical phone: `http://<your-pc-lan-ip>:8001` (same Wi‑Fi)
3. **Ping server** → **Upload pending**.

See `services/api/README.md`.

## Hugging Face

Open packs and fine-tunes later publish under **`AkAiNp`**.  
This app does **not** embed HF write tokens. See `docs/HUGGINGFACE.md`.

## Next

- Persist queue (AsyncStorage / SQLite)
- API upload + offline retry
- Load open packs from HF dataset when steward-published
