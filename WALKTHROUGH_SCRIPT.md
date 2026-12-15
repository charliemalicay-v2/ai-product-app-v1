# Folio walkthrough video script

**Target length:** about 4 minutes  
**Product:** [Folio production app](https://ai-product-app-v1.vercel.app/)  
**Recording tip:** Keep the cursor still while speaking. Pause briefly after each user switch so the document list finishes loading.

## 0:00–0:25 — Introduce Folio

**On screen:** Open the production app. Start on Alex Morgan’s All documents view.

**Say:**

“Hi, this is Folio, a lightweight shared writing space for team drafts and plans. I’ll walk through the document library, editing, and the access controls using three seeded workspace members: Alex, Jules, and Sam. This is the deployed app, so we’ll look at the actual production behavior.”

## 0:25–0:55 — Show Alex’s workspace

**On screen:** Point out Alex’s owned starter note and the brief shared by Jules. Open *A clearer way to work together*.

**Say:**

“Alex’s library shows two documents: a note Alex owns and a launch brief shared by Jules. The labels make ownership clear. I’ll open Alex’s note to show the editor. The title and document content are visible here, with basic formatting controls above the writing area.”

## 0:55–1:30 — Show editing and autosave

**On screen:** Type a short phrase at the end of the note, then remove it again with Undo. Wait for “All changes saved,” and reopen the note from the Recent list to show the starter copy is intact.

**Say:**

“I can make a content edit and use the toolbar for basic formatting. I’ll undo that temporary typing so the starter document stays unchanged, then wait for the saved indicator and reopen the note. Folio saves automatically. Owners can rename documents, while people with shared access can edit the body without changing the title or access list.”

## 1:30–2:00 — Compare Jules and Sam

**On screen:** Switch to Jules, wait for the library to load, and point out Alex’s note plus Jules’s own launch brief. Then switch to Sam and show the empty workspace.

**Say:**

“Jules has the same note shared by Alex, along with Jules’s own launch brief. Now I’ll switch to Sam. Sam starts with an empty workspace because neither document has been shared with Sam. This gives us a clear baseline for checking the sharing flow.”

## 2:00–2:55 — Grant Sam access

**On screen:** Switch back to Alex. Open the note and its Share dialog. Show Jules already has access and Sam is available in the member selector. Select Sam and click Give access. Pause on the success state showing Everyone already has access and a disabled Give access button.

**Say:**

“Back as Alex, I’ll open the sharing controls. Jules already has access, and Sam is the remaining available member. I’ll grant Sam access. The access list now includes Sam. The member selector updates immediately, and the grant button disables because every other workspace member already has access. That keeps the control state in sync with the people list.”

## 2:55–3:25 — Confirm Sam can open the shared note

**On screen:** Close the dialog, switch to Sam, open *A clearer way to work together*, and show the “Shared with you” label and document content.

**Say:**

“Now Sam can see the note in the library and open it. The editor labels it as shared, and Sam can work on the document content. The owner controls remain with Alex.”

## 3:25–3:55 — Revoke and verify

**On screen:** Switch back to Alex, reopen Share, remove Sam, and show Sam reappearing in the selector with Give access enabled. Switch to Sam and show the empty library again.

**Say:**

“I’ll remove Sam’s access. Sam appears in the selector again, and Give access is enabled, so Alex could invite Sam again later. Switching back to Sam confirms the document is no longer visible. The grant and revoke flow is working end to end.”

## 3:55–4:20 — Close with scope and limits

**On screen:** Return to Alex’s library, then briefly show the README or submission notes if useful.

**Say:**

“Folio demonstrates document creation, editing, autosave, import, and owner-managed sharing in a deliberately small product slice. The user identities are seeded demo accounts rather than real authentication. The deployed JSON store uses temporary instance storage, so it’s intended for review and demonstration, not durable multi-user production data. Thanks for watching.”
