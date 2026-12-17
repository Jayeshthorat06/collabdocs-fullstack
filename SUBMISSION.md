# Ajaia Assignment Submission

## Included
- `frontend/`: React + TypeScript document dashboard and Tiptap editor.
- `backend/`: Express + TypeScript API, PostgreSQL schema, seed script, and tests.
- `README.md`: setup, run, API, demo-account, and deployment instructions.
- `ARCHITECTURE.md`: architecture, data model, authorization, tradeoffs.
- `AI_WORKFLOW.md`: AI usage and verification plan.
- `VIDEO_URL.txt`: walkthrough video URL placeholder.
- `screenshots/`: location for final product screenshots.

## Demo credentials
- `alex@collabdocs.demo` / `DemoPass123!`
- `sam@collabdocs.demo` / `DemoPass123!`

## Live product
Not deployed by this source package. Add the verified frontend URL after deployment.

## Walkthrough video
Add the public Loom/YouTube/Drive URL to `VIDEO_URL.txt` and paste it into the assignment form.

## Known limitations
- Demo seeded accounts; no self-service registration or password reset.
- TXT and Markdown imports only; no DOCX parsing.
- No real-time co-editing, comments, or version history.
- Last-write-wins autosave; no concurrent edit conflict resolution.

## Suggested next 2–4 hours
- Add optimistic concurrency and a conflict UI.
- Add document version history.
- Add invitation email flow and deployment smoke tests.
