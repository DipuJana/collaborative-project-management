# ProjectFlow — Collaborative Project Management Platform

A full-stack collaborative project management platform that helps teams organize projects, manage members, assign tasks, track progress, and coordinate work through a centralized workspace.

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Available Routes](#available-routes)
- [Development Commands](#development-commands)
- [Testing and Verification](#testing-and-verification)
- [Security and Authorization](#security-and-authorization)
- [Current Limitations](#current-limitations)
- [Future Improvements](#future-improvements)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

---

## Overview

ProjectFlow is a collaborative project management application designed to simplify how teams plan, organize, and track their work.

Users can create projects, invite other registered users, request access to existing projects using a unique project code, and collaborate through a Kanban-based task management system. Each project has its own workspace with member management, role-based permissions, task tracking, and notifications.

The application follows a modular monolithic architecture, separating the frontend, backend, and database responsibilities.

### Core Objectives

- Provide a centralized workspace for project collaboration.
- Simplify project and team member management.
- Support task creation, assignment, and progress tracking.
- Enforce project-level role-based access control.
- Provide notifications for important project activities.
- Maintain a structured and maintainable codebase.

---

## Screenshots

> **Note:** Replace the placeholder paths below with captured screenshots saved in a `docs/screenshots/` folder (for example: `docs/screenshots/dashboard.png`).

| Screen | Preview |
| --- | --- |
| **Landing Page** | ![Landing Page](docs/screenshots/landing-page.png) |
| **Login & Register** | ![Login Page](docs/screenshots/login-page.png) |
| **Dashboard** | ![Dashboard](docs/screenshots/dashboard.png) |
| **Project Overview** | ![Project Overview](docs/screenshots/project-overview.png) |
| **Kanban Task Board** | ![Kanban Board](docs/screenshots/kanban-board.png) |
| **Project Members & Join Requests** | ![Project Members](docs/screenshots/project-members.png) |
| **Notifications** | ![Notifications](docs/screenshots/notifications.png) |
| **Profile & Account** | ![Profile Page](docs/screenshots/profile-page.png) |

<details>
<summary>Additional Error State Screenshots</summary>

- **404 Not Found:** `![404 Page](docs/screenshots/not-found.png)`
- **403 Access Denied:** `![Access Denied](docs/screenshots/access-denied.png)`

</details>

---

## Features

### Authentication and Account Management

- User registration and login.
- JWT-based authentication.
- Protected and public-only application routes.
- Session restoration from `sessionStorage`.
- Logout functionality.
- Profile and account overview page.

### Dashboard

- Personalized greeting with quick actions (**Join Project** and **Create Project**).
- KPI summary cards (**My Projects**, **Joined Projects**, **My Open Tasks**, **Completed Tasks**).
- Separate **My Projects** (owned) and **Joined Projects** (member) sections.
- Cross-project **My Tasks** summary table.

### Project Management

- Create new projects.
- View project overview with progress, status, and priority breakdowns.
- Update project name and description (`OWNER` / `ADMIN`).
- Delete projects (`OWNER` only).
- Unique project codes with one-click copy.

### Project Membership

- View project member roster with search and role filtering.
- Project-level roles:
  - `OWNER`
  - `ADMIN`
  - `MEMBER`
- Invite registered users by email (`OWNER` / `ADMIN`).
- Accept or decline invitations.
- Request to join using a project code.
- Approve or reject join requests (`OWNER` / `ADMIN`).

### Task Management

- Create, view, update, and delete tasks via modals.
- Kanban board with three status columns:
  - `TODO`
  - `IN_PROGRESS`
  - `DONE`
- Assign tasks to project members.
- Set task priorities:
  - `LOW`
  - `MEDIUM`
  - `HIGH`
- Set due dates with overdue highlighting.
- Search tasks by title or description.
- Filter by priority and assignee (including unassigned).
- Drag and drop tasks between status columns plus inline status switcher.
- Optimistic status updates with rollback on failure.

### Notifications

- Grouped notification feed (`TODAY`, `YESTERDAY`, `OLDER`).
- `All Notifications` and `Unread` filter tabs.
- Live unread notification badge in the sidebar (with polling and instant refresh after actions).
- Mark individual notifications as read.
- Mark all notifications as read.
- Inline **Accept / Decline** actions for pending project invitations.
- Inline **Approve / Reject** actions for pending join requests.
- Pagination (`Load older notifications`).

### User Interface

- Responsive layout with fixed desktop sidebar and mobile slide-out drawer.
- Reusable UI primitive library (`Button`, `Input`, `Textarea`, `Select`, `Badge`, `Avatar`, `Card`, `Modal`, `ConfirmDialog`, `ProgressBar`, `Spinner`, `Skeleton`, `EmptyState`).
- Loading, empty, and inline error states.
- Dedicated `NotFoundPage` (404) and reusable `AccessDenied` (403/404) component.
- Global `ErrorBoundary`.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19 |
| **Language (Frontend & Backend)** | TypeScript |
| **Build Tool** | Vite 8 |
| **Routing** | React Router 7 |
| **Styling** | Tailwind CSS 4 |
| **Icons** | Lucide React |
| **Backend Runtime** | Node.js |
| **Backend Framework** | Express 5 |
| **Database** | PostgreSQL |
| **ORM** | Prisma 7 (`@prisma/adapter-pg`) |
| **Authentication** | JSON Web Token (`jsonwebtoken`) & `bcrypt` |
| **Validation** | Zod 4 |
| **Testing** | Vitest & Supertest |
| **Containerization** | Docker & Docker Compose |
| **Version Control** | Git & GitHub |

---

## System Architecture

ProjectFlow uses a client-server architecture. The React frontend communicates with the Express backend through REST APIs. The backend handles authentication, authorization, validation, business logic, and database access via Prisma ORM.

### High-Level Architecture

```mermaid
flowchart TD
    U[User] --> FE[React Frontend]
    FE --> API[REST API Requests]
    API --> BE[Node.js + Express Backend]
    BE --> AUTH[Authentication Middleware]
    AUTH --> RBAC[Authorization and Validation]
    RBAC --> SERVICE[Service Layer]
    SERVICE --> ORM[Prisma ORM]
    ORM --> DB[(PostgreSQL Database)]
    DB --> ORM
    ORM --> SERVICE
    SERVICE --> BE
    BE --> FE
```

### Architecture Responsibilities

| Component | Responsibility |
| --- | --- |
| **React Frontend** | User interface, navigation, forms, and client state |
| **REST API** | JSON communication between frontend and backend under `/api` |
| **Express Backend** | Routing, middleware pipeline, and HTTP error handling |
| **Authentication** | Verifies JWT tokens via `auth.middleware.ts` |
| **Authorization** | Enforces project membership and role permissions in services |
| **Validation** | Validates request payloads with Zod schemas |
| **Service Layer** | Implements project, membership, task, and notification logic |
| **Prisma ORM** | Typed database access and transactions |
| **PostgreSQL** | Persistent relational data storage |

### Request Lifecycle

```mermaid
flowchart TD
    A[Client Request] --> B[Express Router]
    B --> C[Authentication Middleware]
    C --> D[Zod Request Validation]
    D --> E[Controller]
    E --> F[Service Layer]
    F --> G[Prisma ORM]
    G --> H[(PostgreSQL)]
    H --> I[Service Response]
    I --> J[Controller Response]
    J --> K[Client]
```

---

## Application Workflow

### Main Project Workflow

```mermaid
flowchart TD
    A[User Registration] --> B[User Login]
    B --> C[Dashboard]
    C --> D[Create Project]
    D --> E[Become Project Owner]
    E --> F[Invite Team Members]
    F --> G[Invitation Accepted]
    G --> H[Project Membership Created]
    H --> I[Create Tasks]
    I --> J[Assign Tasks]
    J --> K[Members Update Task Status]
    K --> L[Task Completed]
    L --> M[Project Progress Updated]
```

### Join Request Workflow

```mermaid
flowchart TD
    A[User Enters Project Code] --> B[Submit Join Request]
    B --> C[Owner or Admin Reviews Request]
    C --> D{Decision}
    D -->|Approve| E[Membership Created]
    D -->|Reject| F[Request Rejected]
    E --> G[User Gets Project Access]
```

### Invitation Workflow

```mermaid
sequenceDiagram
    actor Owner
    participant Backend
    participant Database
    actor Invitee
    Owner->>Backend: Invite registered user by email
    Backend->>Backend: Validate permissions
    Backend->>Database: Create invitation & notification
    Database-->>Backend: Saved
    Backend-->>Owner: Invitation created
    Invitee->>Backend: View pending invitation
    Backend-->>Invitee: Invitation details
    Invitee->>Backend: Accept invitation
    Backend->>Backend: Validate invitation
    Backend->>Database: Update status & create membership
    Database-->>Backend: Saved
    Backend-->>Invitee: Membership confirmed
```

---

## Database Design

ProjectFlow uses PostgreSQL with Prisma ORM. The schema is defined in [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma).

### Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ projects : owns
    users ||--o{ project_members : joins
    projects ||--o{ project_members : contains
    projects ||--o{ tasks : contains
    users ||--o{ tasks : creates
    users o|--o{ tasks : assigned_to
    projects ||--o{ project_invitations : has
    users ||--o{ project_invitations : receives
    users ||--o{ project_invitations : sends
    projects ||--o{ project_join_requests : receives
    users ||--o{ project_join_requests : submits
    users o|--o{ project_join_requests : responds_to
    users ||--o{ notifications : receives
    projects o|--o{ notifications : related_to

    users {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash
        timestamptz created_at
        timestamptz updated_at
    }

    projects {
        bigint id PK
        varchar name
        varchar code UK
        text description
        bigint owner_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    project_members {
        bigint project_id PK,FK
        bigint user_id PK,FK
        enum role "OWNER | ADMIN | MEMBER"
        timestamptz joined_at
    }

    project_invitations {
        bigint id PK
        bigint project_id FK
        bigint invited_user_id FK
        bigint invited_by FK
        enum status "PENDING | ACCEPTED | REJECTED"
        timestamptz created_at
        timestamptz responded_at
    }

    project_join_requests {
        bigint id PK
        bigint project_id FK
        bigint user_id FK
        enum status "PENDING | APPROVED | REJECTED"
        timestamptz created_at
        timestamptz responded_at
        bigint responded_by FK
    }

    tasks {
        bigint id PK
        bigint project_id FK
        varchar title
        text description
        enum status "TODO | IN_PROGRESS | DONE"
        enum priority "LOW | MEDIUM | HIGH"
        bigint assigned_to FK
        bigint created_by FK
        date due_date
        timestamptz created_at
        timestamptz updated_at
    }

    notifications {
        bigint id PK
        bigint user_id FK
        varchar type
        text message
        bigint related_project_id FK
        bigint related_entity_id
        boolean is_read
        timestamptz created_at
    }
```

### Key Schema Details

- `project_members` uses a composite primary key `(project_id, user_id)` to prevent duplicate memberships.
- `projects.code` and `users.email` enforce uniqueness constraints.
- Deleting a project cascades to its members, invitations, join requests, tasks, and related notifications.
- Deleting an assigned user sets `tasks.assigned_to` to `NULL` (`onDelete: SetNull`).
- Indexes support fast lookups on member rosters, pending invitations, task status/priority/assignee filtering, and unread notifications.

---

## Project Structure

```text
collaborative-project-management/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── prisma.config.ts
│   ├── src/
│   │   ├── config/          # jwt.ts, prisma.ts
│   │   ├── controllers/     # auth, project, member, invitation, joinRequest, task, notification
│   │   ├── errors/          # app.error.ts
│   │   ├── middleware/      # auth, error, validate
│   │   ├── routes/          # Express route definitions + index.ts
│   │   ├── services/        # Business logic & Prisma queries
│   │   ├── tests/           # Vitest integration test suites
│   │   ├── types/           # express.d.ts
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.ts
│   │   └── server.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
├── frontend/
│   ├── src/
│   │   ├── app/             # router.tsx, ProtectedRoute.tsx, PublicOnlyRoute.tsx
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── logo/        # ProjectFlowLogo
│   │   │   ├── ui/          # Reusable UI primitives
│   │   │   ├── AccessDenied.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── features/
│   │   │   ├── auth/        # AuthContext, useAuth, auth.service, auth.types
│   │   │   ├── members/     # InviteMemberModal, member.service, member.types
│   │   │   ├── notifications/ # notification.service, notification.types
│   │   │   ├── projects/    # Create/Join modals, project.service, project.types
│   │   │   └── tasks/       # Create/Detail modals, task.constants, task.service, task.types
│   │   ├── layouts/         # AppLayout.tsx, ProjectLayout.tsx
│   │   ├── pages/           # Landing, Login, Register, Dashboard, Notifications, Profile,
│   │   │                    # ProjectOverview, ProjectTasks, ProjectMembers, ProjectSettings, NotFound
│   │   ├── services/        # apiClient.ts
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
├── README.md
└── .gitignore
```

---

## Getting Started

### Prerequisites

| Requirement | Purpose |
| --- | --- |
| **Node.js** | Run frontend and backend |
| **npm** | Install dependencies and run scripts |
| **Docker** | Run PostgreSQL container |
| **Docker Compose** | Manage the local database service |
| **Git** | Clone and manage the repository |

### Clone the Repository

```bash
git clone https://github.com/DipuJana/collaborative-project-management.git
cd collaborative-project-management
```

### Install Dependencies

Backend:

```bash
cd backend
npm install
```

Frontend (in a separate terminal):

```bash
cd frontend
npm install
```

---

## Environment Configuration

### Backend Environment

Create `backend/.env` with the variables expected by the backend:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=project_management
DB_USER=pm_user
DB_PASSWORD=pm_password

DATABASE_URL=postgres://pm_user:pm_password@localhost:5432/project_management

JWT_SECRET=replace-with-a-strong-secret
JWT_EXPIRES_IN=1d
```

For running automated backend tests, configure `backend/.env.test` with your test database URL and test `JWT_SECRET`:

```env
DATABASE_URL=postgres://pm_user:pm_password@localhost:5432/project_management_test
JWT_SECRET=test-only-secret-key
```

### Frontend Environment

No separate `.env` file is required for local development. Vite proxies `/api` requests to `http://localhost:5000` via `frontend/vite.config.ts`.

> **Security Notes:**
> - Never commit `.env` files containing secrets.
> - Use a strong `JWT_SECRET` in non-local environments.
> - Keep development, test, and production databases separate.

---

## Running the Application

ProjectFlow runs as three separate local processes:

1. **PostgreSQL** via Docker Compose
2. **Backend API** via `npm run dev`
3. **Frontend SPA** via `npm run dev`

### Step 1: Start the Database

From the repository root:

```bash
docker compose up -d
```

Check running containers:

```bash
docker compose ps
```

### Step 2: Start the Backend

```bash
cd backend
npm run dev
```

The backend API runs at **`http://localhost:5000`**.

### Step 3: Start the Frontend

```bash
cd frontend
npm run dev
```

Open **`http://localhost:5173`** in your browser.

### Development Startup Architecture

```mermaid
flowchart TD
    ROOT[Project Root] --> DB[Docker Compose]
    ROOT --> BE[Backend Terminal]
    ROOT --> FE[Frontend Terminal]
    DB --> PG[(PostgreSQL :5432)]
    BE --> API[Express API :5000]
    FE --> UI[Vite Frontend :5173]
    UI -->|/api proxy| API
    API --> PG
```

### Daily Development Workflow

| Terminal | Command | Responsibility |
| --- | --- | --- |
| **Terminal 1** | `docker compose up -d` | Start PostgreSQL |
| **Terminal 2** | `cd backend && npm run dev` | Start Express backend |
| **Terminal 3** | `cd frontend && npm run dev` | Start React frontend |

### Stopping the Application

Stop the frontend and backend with `Ctrl + C` in their terminals.

Stop PostgreSQL from the repository root:

```bash
docker compose down
```

To also remove persisted database data:

```bash
docker compose down -v
```

> **Warning:** `docker compose down -v` permanently deletes the local PostgreSQL volume.

---

## Available Routes

### Frontend Routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Landing Page | Public |
| `/login` | User Login | Public-only (redirects when logged in) |
| `/register` | User Registration | Public-only (redirects when logged in) |
| `/dashboard` | Main Dashboard | Protected |
| `/notifications` | Notifications & Membership Actions | Protected |
| `/profile` | User Profile & Account | Protected |
| `/projects/:projectId` | Project Overview | Protected |
| `/projects/:projectId/tasks` | Kanban Task Board | Protected |
| `/projects/:projectId/members` | Project Members & Join Requests | Protected |
| `/projects/:projectId/settings` | Project Settings | Protected |
| `*` | 404 Not Found | Public |

### Backend API

All API endpoints are mounted under `/api`:

| API Prefix | Responsibility |
| --- | --- |
| `/api/health` | Health check |
| `/api/auth` | Registration, login, and current user (`/me`) |
| `/api/projects` | Project CRUD, project members, and creating invitations |
| `/api/invitations` | Listing, accepting, and rejecting invitations |
| `/api/projects/join-requests` | Submitting a join request by project code |
| `/api/projects/:projectId/join-requests` | Listing, approving, and rejecting join requests |
| `/api/projects/:projectId/tasks` | Task CRUD, filtering, and pagination |
| `/api/notifications` | Listing notifications, unread count, mark read / mark all read |

---

## Development Commands

### Backend (`cd backend`)

```bash
npm install      # Install dependencies
npm run dev      # Start dev server with tsx watch
npm run build    # Compile TypeScript to dist/
npm start        # Run compiled production server
npm test         # Run Vitest test suites
npm run test:watch # Run Vitest in watch mode
```

### Frontend (`cd frontend`)

```bash
npm install      # Install dependencies
npm run dev      # Start Vite dev server
npm run build    # Type-check (tsc -b) and build production bundle
npm run lint     # Run ESLint across the frontend
npm run preview  # Preview the production build locally
```

---

## Testing and Verification

### Backend Automated Tests

The backend includes 8 Vitest integration test suites under `backend/src/tests/`:

- `health.test.ts`
- `database.test.ts`
- `auth.test.ts`
- `authorization.test.ts`
- `project.test.ts`
- `membership.test.ts`
- `task.test.ts`
- `notification.test.ts`

Ensure PostgreSQL and `backend/.env.test` are running/configured before executing `npm test --prefix backend`.

### Frontend Manual Verification

Verify:

- Registration, login, session restoration, and logout.
- Protected and public-only route redirects.
- Dashboard loading, KPI cards, and project creation/join modals.
- Project overview, member roster, invitations, and join requests.
- Task creation, editing, deletion, filtering, search, and Kanban drag-and-drop.
- Notification grouping, unread counter sync, and inline membership actions.
- Loading, empty, error boundary, 403 access-denied, and 404 pages.

### Verification Checklist

- [x] Backend TypeScript build (`npm run build --prefix backend`)
- [x] Frontend production build (`npm run build --prefix frontend`)
- [x] Frontend ESLint checks (`npm run lint --prefix frontend`)
- [x] Core frontend pages and workflows implemented
- [ ] Backend automated integration tests verified against live PostgreSQL test DB
- [ ] Clean-database migration verification
- [ ] End-to-end live workflow verification
- [ ] Production deployment

---

## Security and Authorization

### Authentication

- Users authenticate via `/api/auth/login`.
- The backend verifies credentials using `bcrypt` and issues a signed JWT.
- Protected requests send the token in the `Authorization: Bearer <token>` header.
- `auth.middleware.ts` verifies the JWT before allowing protected operations.

### Authorization

ProjectFlow enforces project-level roles on the backend:

| Role | Description |
| --- | --- |
| `OWNER` | Full project permissions, including deleting the project |
| `ADMIN` | Can edit project details, invite members, and manage join requests |
| `MEMBER` | Can view the project, collaborate on tasks, and view the member roster |

> Frontend route guards improve UX only; all authorization checks are enforced server-side.

### Security Considerations

- Passwords are stored as `bcrypt` hashes, never plaintext.
- JWT secrets are loaded from environment variables.
- Request inputs are validated with Zod before reaching business logic.
- Non-members receive `404` on project lookups to avoid exposing project existence.

---

## Current Limitations

The current application focuses on the core project management MVP. The following are not yet implemented:

- Real-time notifications (Socket.IO / WebSockets).
- Live collaborative board updates.
- Email delivery for invitations and notifications.
- Member role change and member removal endpoints/UI.
- Profile editing and password change/reset endpoints (buttons shown as disabled/coming soon).
- Task comments and file attachments.
- Activity/audit history and advanced analytics.
- Automated frontend/end-to-end test suites.
- Production deployment configuration.

---

## Future Improvements

### Application Features

- Real-time notifications using Socket.IO.
- Email notifications.
- Member role updates and member removal.
- Profile editing, password change, and password reset.
- Task comments and file attachments.
- Activity and audit history.
- Advanced analytics and reporting.

### Engineering Improvements

- Frontend component and end-to-end tests.
- GitHub Actions CI pipeline.
- OpenAPI / Swagger API documentation.
- Production Dockerfiles and deployment setup.
- Structured logging and monitoring.

---

## Contributing

1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feat/task-comments
   ```
3. Implement your changes.
4. Run build and lint checks.
5. Test affected workflows.
6. Commit with a clear message:
   ```bash
   git commit -m "feat: add task comments"
   ```
7. Open a pull request.

---

## License

Add the project's chosen license here before distributing or reusing the code.

---

## Author

**Dipanjan Jana**

- GitHub: [@DipuJana](https://github.com/DipuJana)
- Repository: [Collaborative Project Management Platform](https://github.com/DipuJana/collaborative-project-management)

*ProjectFlow — Plan, collaborate, and get work done.*
