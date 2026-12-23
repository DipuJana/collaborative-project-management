# ProjectFlow — Collaborative Project Management Platform

A full-stack project management platform built with **React**, **TypeScript**, **Node.js**, **Express**, **Prisma ORM**, and **PostgreSQL**.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router 7, Lucide React
- **Backend:** Node.js, Express 5, TypeScript, Prisma ORM, Zod, JWT, bcrypt
- **Database:** PostgreSQL (via Docker Compose)
- **Testing:** Vitest & Supertest (backend integration test suites)

## Project Structure

```text
collaborative-project-management/
├── backend/              # Express API, Prisma schema & Vitest suites
├── frontend/             # React + Vite SPA
├── docker-compose.yml    # Local PostgreSQL service
└── README.md
```

## Local Development Setup

### 1. Start PostgreSQL

From the repository root:

```bash
docker compose up -d
```

### 2. Configure & Run the Backend

```bash
cd backend
npm install
npm run dev
```

The API server listens on **`http://localhost:5000`**. Make sure `backend/.env` contains `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `PORT`.

To build for production or run tests:

```bash
npm run build   # Compile TypeScript to dist/
npm test        # Run Vitest suites (requires PostgreSQL test database)
```

### 3. Run the Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`**. Vite proxies `/api` requests to `http://localhost:5000` (configured in `frontend/vite.config.ts`).

To build or lint the frontend:

```bash
npm run build   # Type-check with tsc -b and bundle with Vite
npm run lint    # Run ESLint across the frontend
```

## Frontend Routes

### Public Routes
| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Product overview and sign-in/register entry points |
| `/login` | Login | Split-screen sign-in form (redirects to `/dashboard` when authenticated) |
| `/register` | Register | Account creation with client & server validation |

### Authenticated Routes (`AppLayout`)
| Route | Page | Description |
|-------|------|-------------|
| `/dashboard` | Dashboard | KPI cards, My Projects, Joined Projects, My Tasks, Create/Join modals |
| `/notifications` | Notifications | Grouped feed (`TODAY` / `YESTERDAY` / `OLDER`) with inline Accept/Decline/Approve/Reject actions |
| `/profile` | Profile & Account | Account details, security overview, and logout |
| `/projects/:projectId` | Project Overview | Stats, completion progress, priorities, roster preview, and recent tasks |
| `/projects/:projectId/tasks` | Kanban Board | 3-column board (`TODO`, `IN PROGRESS`, `DONE`), drag-and-drop, filters, create/edit/delete modals |
| `/projects/:projectId/members` | Project Members | Member roster, search/filter, invite modal, and pending join request review |
| `/projects/:projectId/settings` | Project Settings | Permission-aware project editing, project code copy, and owner-only delete |

### Error States
| Route / Condition | Component | Description |
|-------------------|-----------|-------------|
| `*` | `NotFoundPage` | 404 page with Go Back and Dashboard/Home navigation |
| `403` / `404` on project | `AccessDenied` | Reusable access-denied state inside `ProjectLayout` |

## Current Status

Core frontend and backend milestones are complete and build/lint cleanly.

> Note: Backend endpoints for **profile editing**, **password changes**, **member role updates**, and **member removal** are not yet implemented, so those controls are intentionally omitted or marked as coming soon in the UI.
