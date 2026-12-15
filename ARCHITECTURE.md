# Architecture and product choices

## Product slice

Folio focuses on a short path from a blank page to shared work. The interface opens on a document library, then switches into a distraction-light editor. Seeded accounts make the ownership and sharing behavior reviewable without an authentication setup. Alex and Jules have documents shared both ways; Sam is an unshared account for checking access boundaries.

## Implementation

- **Frontend:** semantic HTML, responsive CSS, and plain browser JavaScript. `contenteditable` keeps the editor lightweight and supports the requested basic formatting without a large editor dependency.
- **Backend:** Node's built-in HTTP server provides JSON endpoints for users, documents, and share changes. The current identity is passed as a demo user ID and validated against the seed list.
- **Persistence:** a JSON file stores document title, HTML content, owner, shared user IDs, and timestamps. It makes the local demo easy to run with no database install. Vercel writes to instance-local temporary storage to avoid write failures; durable deployed persistence requires a configured database.
- **Import:** `.txt` and `.md` files up to 1 MB become new documents. Text and Markdown-derived markup are escaped before insertion.
- **Access:** owners and explicitly shared users can read documents. Shared users can edit body content; only the owner can rename or change sharing. Unshared users receive a 403 response.

## Prioritized and deferred

The implementation prioritizes the end-to-end document lifecycle, visible access distinctions, and enough formatting/import behavior to make the workflow tangible. It defers real authentication, rich paste normalization, live multi-user editing, version history, and production database concurrency. With another 2–4 hours, the highest-value next step would be SQLite persistence plus a proper content sanitizer and API integration tests, followed by deployment and a browser accessibility pass.

## Deployment status

Vercel serves `public/` through its static CDN and sends `/api/*` to the Node function in `api/[...path].js`. Deployed JSON data lives only in Vercel temporary storage until a managed database is configured. See `SUBMISSION.md` for the current delivery scope.
