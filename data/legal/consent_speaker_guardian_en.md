# Guardian / Speaker Consent (English) — template v2026-07

**Version ID:** `consent-speaker-guardian-2026-07-v1`  
**Use:** Dual-consent second step. Large type. Pass-the-phone UI.

---

## Pass-the-phone screen

**Please give the phone to the person who will speak.**

---

## Speaker agreement (short)

Someone in your family or community wants to record your voice to help **learn and keep your language alive**.

You can say **no**. Nothing bad will happen if you refuse.

If you say **yes**:

1. We will record your voice saying words, phrases, or short stories you choose to share.
2. You can stop at any time.
3. Choose how your recording may be used:

| Choice | Meaning |
|--------|---------|
| **Private** (default) | Only family / this language project — not public |
| **Research** | May be used by approved researchers under rules |
| **Open** | May be used in free learning materials others can share |

The young person holding the phone is only helping. **You** decide.

**[ I Agree — Private ]**  
**[ I Agree — Research ]**  
**[ I Agree — Open ]**  
**[ I Do Not Agree ]**

---

## Optional verbal consent prompt

After tap-agree, optional recording:

> “I agree to record my voice for language learning. My choice is [private / research / open].”

Store as a separate clip linked to the same consent id.

---

## Implementer notes

- Non-skippable before guardian-mode prompts.
- Store license choice on the consent record and inherit on clips (clip may only narrow, not widen, without new consent).
- Refusal: end session; do not upload practice audio.
