# Operator Consent (English) — template v2026-07

**Version ID:** `consent-operator-2026-07-v1`  
**Use:** Show in-app before self-recording or running a guardian session. Localize to Nepali in `consent_operator_ne.md`.

---

## Short form (in-app)

I am using this app to practice and/or document a language.

I understand:

1. I may record my own voice or help a guardian/elder record theirs.
2. When I help someone else record, **they** must agree separately, and I must not pressure them.
3. Recordings are **private by default** unless the speaker chooses research or open sharing.
4. I can request deletion of contributions linked to my account.
5. The open-source app software is separate from rights over voice recordings.

I agree to act respectfully and to follow the project’s community guidelines.

**[ I Agree ]**   **[ Not now ]**

---

## Notes for implementers

- Store `consent_version`, timestamp, locale, and operator pseudonymous id.
- Do not proceed to recording without agreement.
- Under-18 operators: show additional guidance screen (family awareness recommended).
