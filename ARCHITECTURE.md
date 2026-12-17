# Architecture Notes

## Product slice
CollabDocs focuses on the core document lifecycle: create → edit → autosave → reopen → share. The intent is to make the main workflow testable end to end without spending the timebox on real-time collaboration infrastructure.

## Components
- **React + TypeScript + Vite:** dashboard, editor, sharing dialog, upload flow.
- **Tiptap:** structured rich-text editor; content is represented as JSON rather than lossy HTML.
- **Express + TypeScript:** REST API, authentication middleware, validation, access control.
- **PostgreSQL:** users, documents, and document shares. Document content uses JSONB.
- **JWT:** lightweight demo authentication for the two seeded users.

## Data model
- `users`: identity and password hash.
- `documents`: title, Tiptap JSON, owner, timestamps.
- `document_shares`: recipient, role (`viewer` or `editor`), unique per document/user.

## Authorization
The API derives the current user from a signed JWT. Owners can read, edit, share, and delete their documents. Shared users can read; users with `editor` permission can update content and title. Only owners can manage shares and delete documents. Authorization is enforced on the server, not merely hidden in the UI.

## Persistence and autosave
The frontend debounces edits and sends a PATCH request after 700 ms of inactivity. The backend updates the JSONB content and timestamp. A production evolution would add optimistic concurrency using a document version or `updated_at` precondition to avoid last-write-wins conflicts.

## File import
The upload endpoint accepts plain text and Markdown only, checks extension and size, decodes UTF-8, and converts content into a basic Tiptap document. It intentionally does not claim DOCX support.

## Tradeoffs / next steps
1. Add optimistic concurrency and conflict resolution.
2. Add real-time collaboration using Yjs/WebSockets.
3. Add invitation links and email notifications.
4. Add document history, comments, and export.
5. Add rate limiting, refresh-token rotation, audit logs, and stronger production auth.
