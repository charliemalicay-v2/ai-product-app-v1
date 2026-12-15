# Architecture and product choices

## Product slice

Folio focuses on a short path from a blank page to shared work. The interface opens on a document library, then switches into a distraction-light editor. Seeded accounts make the ownership and sharing behavior reviewable without an authentication setup. Alex and Jules have documents shared both ways; Sam is an unshared account for checking access boundaries.

## Implementation

- **Frontend:** semantic HTML in `public/index.html`, responsive rules in `public/styles.css`, and browser logic in `public/app.js` with Markdown conversion in `public/markdown.js`. `contenteditable` keeps the editor lightweight and supports the requested basic formatting without a large editor dependency.
- **Backend:** `src/app.js` provides the local Node HTTP server, JSON API endpoints for users, documents, and share changes, and the shared API handler. `api/handler.js` is the single Vercel function entry point. `vercel.json` rewrites `/api/*` to that function and forwards the original API path in `__folio_route`; the handler restores the pathname while preserving query parameters such as `user`. The current identity is a demo user ID validated against the seed list.
- **Persistence:** a JSON file stores document title, HTML content, owner, shared user IDs, and timestamps. It makes the local demo easy to run with no database install. Vercel writes to instance-local temporary storage to avoid write failures. The unified function keeps API operations on one warm instance during a session, but temporary storage is not durable across cold starts and is not shared across instances; durable deployed persistence requires a managed database.
- **Import:** `.txt` and `.md` files up to 1 MB become new documents. Text and Markdown-derived markup are escaped before insertion.
- **Access:** owners and explicitly shared users can read documents. Shared users can edit body content; only the owner can rename or change sharing. Unshared users receive a 403 response.

## Prioritized and deferred

The implementation prioritizes the end-to-end document lifecycle, visible access distinctions, and enough formatting/import behavior to make the workflow tangible. It defers real authentication, rich paste normalization, live multi-user editing, version history, and production database concurrency. With another 2–4 hours, the highest-value next step would be SQLite persistence plus a proper content sanitizer and API integration tests, followed by deployment and a browser accessibility pass.

## Deployment status

The production app is live at [ai-product-app-v1.vercel.app](https://ai-product-app-v1.vercel.app/). The Vercel project uses the Other framework preset and repository root, serves `public/` as static assets, and rewrites `/api/*` through `vercel.json` to the single `api/handler.js` function. Live browser verification covered Alex, Jules, and Sam, including share grant, selector/button state refresh, and revoke. Deployed JSON data lives only in temporary instance storage until a managed database is configured. See `SUBMISSION.md` for delivery links and scope.
