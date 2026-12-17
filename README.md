# CollabDocs — Collaborative Document Editor

A focused full-stack document editor built for the Ajaia Full Stack Product Engineer assignment.

## Features
- JWT login with two seeded demo users
- Create, rename, edit, reopen, and delete documents
- Rich-text editing with Tiptap (bold, italic, underline, headings, lists)
- Autosave with visible save state
- Import `.txt` and `.md` files into editable documents
- Share documents with another registered user as `viewer` or `editor`
- Separate **My Documents** and **Shared with Me** views
- Server-side access checks on every document operation
- PostgreSQL persistence (local PostgreSQL or Neon)
- API tests for access-control rules

## Demo accounts
After running the database seed:
- Owner: `alex@collabdocs.demo` / `DemoPass123!`
- Collaborator: `sam@collabdocs.demo` / `DemoPass123!`

The demo accounts are intended only for evaluation. Change credentials and configure a proper authentication strategy before production use.

## Requirements
- Node.js 20+
- PostgreSQL 14+ or a Neon PostgreSQL database
- npm

## 1. Configure the backend

```bash
cd backend
cp .env.example .env
```

Set `DATABASE_URL` to your PostgreSQL connection string. For Neon, use the connection string from the Neon dashboard. Keep credentials private and never commit `.env`.

Install dependencies and create the schema:

```bash
npm install
npm run db:setup
npm run db:seed
npm run dev
```

Backend runs at `http://localhost:4000`.

## 2. Configure the frontend

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## 3. Run tests

```bash
cd backend
npm test
```

The tests exercise document access policy, including owner, viewer, and editor behavior.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/documents` | List owned and shared documents |
| POST | `/api/documents` | Create document |
| GET | `/api/documents/:id` | Read document |
| PATCH | `/api/documents/:id` | Update title/content |
| DELETE | `/api/documents/:id` | Delete owned document |
| POST | `/api/documents/:id/share` | Grant access |
| GET | `/api/documents/:id/shares` | List collaborators |
| POST | `/api/uploads/import` | Import TXT/Markdown as document |

All document routes except login require `Authorization: Bearer <token>`. The frontend handles this automatically.

## Design decisions and scope
- Tiptap JSON is stored as JSONB so formatting survives reloads.
- Sharing is document-level and supports `viewer` and `editor`.
- The app uses seeded demo users instead of a full registration and email-verification flow to keep the assignment focused.
- Autosave is debounced and reports saving/saved/error states.
- Uploads are imported as document content rather than stored as arbitrary attachments. Only `.txt` and `.md` are accepted, with a 1 MB limit.
- Real-time simultaneous editing, comments, version history, password reset, and enterprise identity management are intentionally out of scope.

## Deployment
- Backend: deploy `backend` as a Node web service (Render or equivalent), set `DATABASE_URL`, `JWT_SECRET`, `CLIENT_ORIGIN`, and `NODE_ENV=production`.
- Frontend: deploy `frontend` to Vercel or equivalent and set `VITE_API_URL` to the deployed backend URL (for example, `https://your-api.example.com/api`).
- Run `npm run db:setup` and `npm run db:seed` against the production database before testing.
- Configure the backend CORS origin to the exact deployed frontend URL.

Deployment is not performed by this source package because it requires your hosting and database account credentials. Verify the live deployment after configuring those services.
