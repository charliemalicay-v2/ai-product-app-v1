# AI workflow note

## Tools used

OpenAI Codex was used as a coding assistant inside the local repository. It read the assignment, shaped a deliberately small product slice, and drafted the UI, server, documentation, and test.

## Where it helped

AI accelerated the initial scaffold and let the work cover the full document path quickly: seeded demo users, JSON persistence, access checks, formatting controls, responsive layout, and import handling. The assignment itself was treated as the source of truth for feature selection.

## Judgment and verification

The design and scope were kept focused on document creation and shared editing. The implementation was reviewed and adjusted to let shared users edit content while reserving rename and access management for owners. File imports are escaped and limited to plain text and Markdown. A Node test checks the owner/shared/outsider access rule, and `npm test` is the automated verification step. Local browser walkthrough and hosted deployment remain to be completed before external review; no claim of live deployment or recording is made here.

No third-party AI-generated library or service code was added. The product remains intentionally clear about the limits of seeded identities and file-based persistence.
