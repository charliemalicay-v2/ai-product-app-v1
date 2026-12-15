# Submission contents

- `src/app.js` — Node HTTP API, persistence, seed users, and access rules
- `public/` — responsive Folio document workspace
- `test/access.test.js` — automated access, rename, revoke, and Markdown-list tests
- `README.md` — local setup, demo accounts, and product limits
- `ARCHITECTURE.md` — product and engineering choices
- `AI_WORKFLOW.md` — AI use and verification note
- `walkthrough-video.txt` — walkthrough recording status

## Review links

- Live product URL: [https://ai-product-app-v1.vercel.app/](https://ai-product-app-v1.vercel.app/)
- Google Drive folder: **Not created.** This workspace contains the source and written materials; a Drive link can be added after upload.
- Walkthrough video: **Not recorded yet.**

## Accounts

Use Alex Morgan (`alex`) or Jules Kim (`jules`) to see owner and shared access. Use Sam Rivera (`sam`) to confirm an unshared document is not visible.

## Delivery status

Working: create, rename, rich-text edit, autosave/reopen, `.txt`/`.md` import, seeded-user sharing, and owned/shared distinction. The production app is deployed on Vercel and serves the workspace. Local JSON storage persists across restarts; deployed JSON data uses temporary instance storage.

Incomplete: Google Drive packaging, recorded walkthrough, real authentication, and durable multi-instance-safe production storage.

Next with 2–4 more hours: connect a managed database for durable production storage, record the 3–5 minute walkthrough, and replace demo identities with an authenticated setup if the deployment environment supports it.
