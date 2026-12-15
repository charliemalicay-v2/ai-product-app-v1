# AI workflow note

## Tools used

OpenAI Codex was used as a coding assistant in the repository. It helped implement the Folio UI, JSON API, access checks, import handling, tests, deployment wiring, and project documentation.

## Where it helped

AI accelerated the document lifecycle: seeded demo identities, create/edit/rename, autosave, Markdown and text import, and owner-managed sharing. The assignment remained the source of truth for scope. The final Vercel routing setup sends all `/api/*` paths through one serverless function so the in-memory demo store is consistent within a warm instance.

## Judgment and verification

The implementation was reviewed to allow shared users to edit content while reserving rename and access management for owners. Import handling escapes source text and groups consecutive Markdown list items. The access tests cover owner/shared/outsider reads, rename restrictions, revoke behavior, and Markdown lists. `npm test` passes.

The live production walkthrough at [ai-product-app-v1.vercel.app](https://ai-product-app-v1.vercel.app/) verified the seeded Alex and Jules documents, Sam's empty workspace, grant/revoke behavior, the refreshed share selector and disabled state, and Sam's access disappearing after revoke. The user is recording the 3–5 minute walkthrough. The project folder is in [Google Drive](https://drive.google.com/drive/folders/1tUKMTc3bGs0ABtl6hDfqYWYoXAf6r0z9?usp=sharing); the video link remains pending in `SUBMISSION.md` and `walkthrough-video.txt`.

## Limits

The identities are seeded demo users rather than authenticated accounts. Deployed data is held in instance-local temporary storage; it is not durable or safe across cold starts or multiple instances. No third-party AI-generated library or service code was added.
