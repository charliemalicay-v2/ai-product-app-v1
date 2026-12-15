# Folio

Folio is a small shared writing space for team drafts. It demonstrates a complete document loop: create, edit, rename, persist, reopen, import, and share.

## Run locally

Requirements: Node.js 20 or newer. No dependency install is needed.

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). The first run creates `data/documents.json` with two sample documents. Data stays in that file across restarts. Pick an identity from the user menu to review sharing:

- Alex Morgan (`alex`): owns the starter note; has access to Jules's brief.
- Jules Kim (`jules`): owns the launch brief; has access to Alex's note.
- Sam Rivera (`sam`): starts with an empty workspace.

## Use the app

Create a document from the sidebar or welcome screen. The title and rich-text content save automatically. Select a document card or recent item to reopen it. Owners can share with another seeded user; shared users can edit content while only the owner can rename or change access. The search box filters visible documents. Import creates a new document from `.txt` or `.md` files up to 1 MB. Markdown headings and simple lists are converted; other Markdown syntax is kept as readable text.

Formatting includes bold, italic, underline, headings, ordered and unordered lists, and left alignment. Keyboard shortcuts for bold, italic, and underline work while editing. The editor is intentionally a single-user-at-a-time editing surface; it does not sync concurrent keystrokes live.

## Validation

```sh
npm test
```

This runs the built-in Node test runner against document access rules.

## Deployment

Vercel serves files from `public/` as static assets and `vercel.json` rewrites `/api/*` through the single `api/handler.js` function. The handler forwards requests to the shared API in `src/app.js`. The local server still runs with `npm start`. Local documents are stored in `data/documents.json`; on Vercel the demo uses `/tmp/folio-data` so writes do not target the read-only deployment bundle. Vercel temporary storage is instance-local and does not survive an instance restart or span multiple instances, so use a managed database before relying on deployed documents across sessions. No database integration is configured in this repository.

## Scope and known limits

This is a deliberately small product slice. Users are seeded identities, not authenticated accounts. The JSON file is not safe for multiple server instances, document content is capped at 1 MB, and uploads are imports rather than retained attachments. Pasted editor content is reduced to basic safe HTML before storage and display. There is no version history, comments, live collaboration, or export yet.

See [ARCHITECTURE.md](ARCHITECTURE.md), [AI_WORKFLOW.md](AI_WORKFLOW.md), and [SUBMISSION.md](SUBMISSION.md) for implementation notes and delivery status.
