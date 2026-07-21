# Team Task Board

A full-stack task management application built with Node.js + PostgreSQL (backend) and React (frontend). Supports multi-tenant workspaces, JWT authentication, task CRUD with sub-tasks, and a clean dashboard with filters and overdue indicators.

---

## Tech Stack

| Layer     | Technology                                              |
|-----------|---------------------------------------------------------|
| Backend   | Node.js 18+, Express 4, Sequelize 6, PostgreSQL 14+     |
| Auth      | JWT (jsonwebtoken), bcryptjs                            |
| Frontend  | React 19, Vite 8, React Router v7, Axios, Lucide React  |
| Logging   | Winston + Morgan                                        |
| Security  | Helmet, CORS, express-rate-limit, express-validator     |

---

## Project Structure

```
task management eg/
├── backend/
│   ├── src/
│   │   ├── app.js                  # Express app setup
│   │   ├── index.js                # Server entry point
│   │   ├── config/
│   │   │   └── database.js         # Sequelize instance
│   │   ├── controllers/            # Route handlers (thin layer)
│   │   │   ├── auth.controller.js
│   │   │   ├── task.controller.js
│   │   │   ├── assignee.controller.js
│   │   │   └── workspace.controller.js
│   │   ├── db/
│   │   │   ├── schema.sql          # PostgreSQL schema (run once)
│   │   │   ├── migrate.js          # Schema migration runner
│   │   │   └── index.js            # Raw pg pool (scripts/migrate)
│   │   ├── middleware/
│   │   │   ├── auth.js             # JWT Bearer verification
│   │   │   ├── errorHandler.js     # Global error handler
│   │   │   ├── notFound.js         # 404 handler
│   │   │   ├── rateLimiter.js      # Rate limiting
│   │   │   ├── requestLogger.js    # Morgan request logging
│   │   │   └── validate.js         # express-validator result check
│   │   ├── models/                 # Sequelize models
│   │   │   ├── index.js            # Associations + exports
│   │   │   ├── User.js
│   │   │   ├── Workspace.js
│   │   │   ├── Task.js
│   │   │   └── Assignee.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── task.routes.js
│   │   │   ├── assignee.routes.js
│   │   │   └── workspace.routes.js
│   │   ├── services/               # Business logic
│   │   │   ├── auth.service.js
│   │   │   ├── task.service.js
│   │   │   ├── assignee.service.js
│   │   │   └── workspace.service.js
│   │   ├── utils/
│   │   │   ├── AppError.js         # Operational error class
│   │   │   ├── jwt.js              # signToken / verifyToken
│   │   │   └── logger.js           # Winston logger
│   │   └── __tests__/
│   │       ├── auth.test.js
│   │       └── tasks.test.js
│   ├── logs/                       # Winston log output (auto-created)
│   ├── .env                        # Local env vars (not committed)
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api.js                  # Axios instance + interceptors
    │   ├── App.jsx                 # Router + route guards
    │   ├── index.css               # Global styles
    │   ├── context/
    │   │   └── AuthContext.jsx     # Auth state (login/register/logout)
    │   ├── components/
    │   │   ├── Sidebar.jsx
    │   │   ├── StatusBadge.jsx
    │   │   ├── TaskCard.jsx
    │   │   └── TaskForm.jsx
    │   └── pages/
    │       ├── LoginPage.jsx
    │       ├── RegisterPage.jsx
    │       ├── DashboardPage.jsx
    │       ├── TaskDetailPage.jsx
    │       └── AssigneesPage.jsx
    ├── vite.config.js
    └── package.json
```

---

## Prerequisites

- **Node.js** v18 or higher
- **PostgreSQL** v14 or higher (local install or a hosted instance like Render, Supabase, Neon)
- **npm** v9 or higher

---

## Setup & Local Run

### 1. Backend setup

```bash
cd backend
npm install
```

Copy the example env file and fill in your values:

```bash
copy .env.example .env
```

Edit `.env`:

```env
PORT=4001
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/taskboard
JWT_SECRET=change_me_to_a_long_random_string_min_32_chars
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

### 3. Create the PostgreSQL database

```sql
-- Run in psql or pgAdmin
CREATE DATABASE taskboard;
```

### 4. Apply the schema

```bash
node src/db/migrate.js
```

This runs `schema.sql` which creates all tables, indexes, and triggers. It uses `CREATE TABLE IF NOT EXISTS` so it is safe to re-run.

### 5. Start the backend

```bash
npm run dev       # development (nodemon, auto-restart)
# or
npm start         # production
```

The API will be available at `http://localhost:4001`.  
Health check: `GET http://localhost:4001/health`

---

### 6. Frontend setup

Open a new terminal:

```bash
cd frontend
npm install
```

No `.env` file is needed for local development — the Vite dev server proxies `/api` to `http://localhost:4001` automatically (configured in `vite.config.js`).

If you want to point the frontend at a different backend URL, create `frontend/.env`:

```env
VITE_API_URL=http://localhost:4001/api
```

### 7. Start the frontend

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## First-Time Workflow

1. **Register** — go to `/register`, enter a workspace name, your name, email, and password. This creates a new isolated workspace and logs you in.
2. **Add team members** — go to **Assignees** in the sidebar. Add the people who can be assigned to tasks (name + email). They don't need to log in; they are just assignable entities within your workspace.
3. **Create tasks** — click **New Task** on the dashboard. Fill in the title, description, status, assignee, and due date.
4. **Add sub-tasks** — click on any task to open its detail view, then click **Add sub-task**.
5. **Mark tasks Done** — a task cannot be marked as Done if it has open (non-Done) sub-tasks. The API returns a `409` with a clear message if you try.
6. **Filter & sort** — use the toolbar on the dashboard to filter by status or assignee and sort by creation date or due date.

---

## API Reference

All endpoints except `/api/auth/*` require a `Authorization: Bearer <token>` header.

### Auth

| Method | Endpoint            | Body                                          | Description                         |
|--------|---------------------|-----------------------------------------------|-------------------------------------|
| POST   | `/api/auth/register`| `workspaceName, name, email, password`        | Create workspace + owner account    |
| POST   | `/api/auth/login`   | `email, password, workspaceName?`             | Login; returns JWT + user object    |
| GET    | `/api/auth/me`      | —                                             | Get current user profile            |

> `workspaceName` in login is optional. It is only needed when the same email exists in multiple workspaces.

### Tasks

| Method | Endpoint                  | Description                                      |
|--------|---------------------------|--------------------------------------------------|
| GET    | `/api/tasks`              | List tasks (paginated, filterable, sortable)     |
| POST   | `/api/tasks`              | Create a task                                    |
| GET    | `/api/tasks/:id`          | Get a single task with its sub-tasks             |
| PATCH  | `/api/tasks/:id`          | Update a task                                    |
| DELETE | `/api/tasks/:id`          | Delete a task (cascades to sub-tasks)            |
| GET    | `/api/tasks/:id/subtasks` | List direct sub-tasks of a task                  |

**`GET /api/tasks` query params:**

| Param       | Type   | Default      | Description                              |
|-------------|--------|--------------|------------------------------------------|
| `page`      | int    | `1`          | Page number                              |
| `limit`     | int    | `15`         | Items per page                           |
| `status`    | string | —            | Filter: `Todo`, `In Progress`, `Done`    |
| `assigneeId`| UUID   | —            | Filter by assignee ID                    |
| `sortBy`    | string | `created_at` | `created_at`, `due_date`, `updated_at`   |
| `sortOrder` | string | `desc`       | `asc` or `desc`                          |

**`POST / PATCH /api/tasks` body:**

```json
{
  "title":       "Fix login bug",
  "description": "Optional longer text",
  "status":      "Todo | In Progress | Done",
  "assigneeId":  "<uuid or null>",
  "dueDate":     "2025-08-01",
  "parentId":    "<uuid or null>"
}
```

### Assignees

| Method | Endpoint            | Description                          |
|--------|---------------------|--------------------------------------|
| GET    | `/api/assignees`    | List all workspace assignees         |
| POST   | `/api/assignees`    | Create an assignee                   |
| PATCH  | `/api/assignees/:id`| Update an assignee                   |
| DELETE | `/api/assignees/:id`| Delete an assignee                   |

### Workspace

| Method | Endpoint                   | Description                 |
|--------|----------------------------|-----------------------------|
| GET    | `/api/workspace`           | Get current workspace info  |
| GET    | `/api/workspace/members`   | List workspace members      |

---

## Key Business Rules

- **Multi-tenancy** — every row in the DB carries a `workspace_id`. All queries are scoped to `req.user.workspaceId` (extracted from the JWT). Data never leaks across workspaces.
- **Sub-task constraint** — `PATCH /api/tasks/:id` with `status: "Done"` will return `409 OPEN_SUBTASKS` if any direct child tasks have a status other than `Done`.
- **Assignee scope** — assignees belong to a workspace; you cannot assign a task to an assignee from another workspace.
- **Cascade deletes** — deleting a task deletes all its sub-tasks (PostgreSQL `ON DELETE CASCADE`).

---

## Database Schema

```
workspaces  ──< users       (workspace_id FK)
workspaces  ──< assignees   (workspace_id FK)
workspaces  ──< tasks       (workspace_id FK)
tasks       ──< tasks       (parent_id self-ref, for sub-tasks)
assignees   ──< tasks       (assignee_id FK, SET NULL on delete)
```

---

## Rate Limiting

| Scope             | Limit              |
|-------------------|--------------------|
| All `/api` routes | 200 req / 15 min   |
| `/api/auth/*`     | 20 req / 15 min    |

---

## What's Included vs. Out of Scope

### Included
- [x] JWT auth with email/password registration and login
- [x] Multi-tenant workspaces (full data isolation)
- [x] Task CRUD — title, description, status, assignee, due date
- [x] Sub-tasks with parent/child relationship
- [x] Business rule: cannot mark task Done with open sub-tasks (enforced in API)
- [x] Paginated task list with status + assignee filters and sort by created/due date
- [x] React dashboard with filter toolbar and pagination
- [x] Create / edit task modal
- [x] Task detail page with sub-task management
- [x] Visual overdue indicators (red row highlight, red due-date chip, Overdue badge)
- [x] Assignee management UI (bonus, not in spec but needed for full workflow)
- [x] Request logging, structured error responses, global error handler
- [x] Rate limiting and security headers (Helmet)

### Not implemented (out of scope for the time-box)
- Dashboard stat cards (In Progress, Completed, Overdue) reflect counts from the current page only, not the full dataset. A dedicated `/api/tasks/stats` aggregate endpoint would fix this with more time.
- No refresh token / token rotation. The JWT lives in localStorage for simplicity; httpOnly cookies + a refresh endpoint would be the production approach.
- No Docker / CI / deployment config (per spec requirements).
- Tests exist as files (`__tests__/`) but no test runner is wired up in `package.json`. Jest or Vitest + Supertest would be the next step.
- No password reset / forgot-password flow.
- No role-based access (all workspace members share equal access).

---

## Assumptions

1. **One workspace per registration** — each `POST /auth/register` call creates a brand new workspace. There is no "join existing workspace" flow; that would require an invite system.
2. **Assignees ≠ users** — the spec says "assignee" as a task field. This is implemented as a separate `assignees` table (team members who can be assigned tasks) distinct from `users` (accounts that can log in). This maps to how most task tools (Linear, Jira) model it.
3. **Flat sub-tasks only** — sub-tasks cannot themselves have sub-tasks (one level deep). The schema supports deeper nesting via `parent_id`, but the UI and service layer only expose one level.
4. **Pagination defaults** — default page size is 15 items, which felt right for a board view.
5. **Port** — backend runs on `4001` (not `4000` as in `.env.example`) to avoid conflicts with common local services. Update `PORT` in `.env` to change it.
