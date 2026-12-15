# Submission contents

- `src/app.js` — local Node server, API handler, persistence, seed users, and access rules
- `api/handler.js` and `vercel.json` — single Vercel API function and API path rewrite
- `public/` — responsive Folio document workspace
- `test/access.test.js` — automated access, rename, revoke, and Markdown-list tests
- `data/documents.json` — local demo document data
- `package.json` — start and test scripts
- `README.md` — local setup, demo accounts, and product limits
- `ARCHITECTURE.md` — product and engineering choices
- `AI_WORKFLOW.md` — AI use and verification note
- `WALKTHROUGH_SCRIPT.md` — timed 3–5 minute narration and screen actions
- `walkthrough-video.txt` — recording status and outline

## Review links

- Live product URL: [https://ai-product-app-v1.vercel.app/](https://ai-product-app-v1.vercel.app/)
- Google Drive folder: [Project folder](https://drive.google.com/drive/folders/1tUKMTc3bGs0ABtl6hDfqYWYoXAf6r0z9?usp=sharing)
- Walkthrough video: [Loom demo](https://www.loom.com/share/197161ed2891429595383c86ce05eba2)

## Accounts

Use Alex Morgan (`alex`) or Jules Kim (`jules`) to see owner and shared access. Use Sam Rivera (`sam`) to confirm an unshared document is not visible.

## Delivery status

Working and verified in the live production app: create, rename, rich-text edit, autosave/reopen, `.txt`/`.md` import, seeded-user sharing, and owned/shared distinction. The browser walkthrough covered Alex, Jules, and Sam; granting Sam updates the selector and disables the grant button when everyone has access, while revoking Sam restores the option and re-enables the button. Sam then sees an empty workspace. The production app is deployed on Vercel. Local JSON storage persists across restarts; deployed JSON data uses temporary instance storage and is not durable across cold starts or shared among instances.

The walkthrough video is recorded and available on [Loom](https://www.loom.com/share/197161ed2891429595383c86ce05eba2). The project folder is available in [Google Drive](https://drive.google.com/drive/folders/1tUKMTc3bGs0ABtl6hDfqYWYoXAf6r0z9?usp=sharing). Real authentication and durable multi-instance-safe production storage are outside this demo's current scope.

Next: connect a managed database for durable production storage and replace demo identities with an authenticated setup if the deployment environment supports it.
