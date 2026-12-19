# TaskFlow

TaskFlow is a small personal task manager built for the Frigga Software Developer assessment. Create an account, capture tasks with priorities and due dates, and move them through a simple workflow. Each signed-in user sees and changes only their own tasks.

## Problem statement

Personal work can become hard to track when due dates, priorities, and progress live in different places. TaskFlow provides one private workspace to capture tasks, find them quickly, and see the state of the workload at a glance.

## Features

- Register and sign in with bcrypt-hashed passwords and JWT sessions.
- Create, edit, and delete tasks with descriptions, priority, due date, and status.
- Search by task title and filter by Pending, In Progress, or Completed.
- Dashboard counts and task list update from saved API data.
- API validates inputs, protects routes, scopes task reads and writes by owner, and uses consistent JSON errors.
- Responsive React UI with a small CSS design system and no component framework.

## Stack

- **MongoDB + Mongoose** for persistence and schema validation.
- **Express + Node.js** for a modular REST API.
- **React + Vite** for the client.
- JavaScript (ES modules), JWT, bcryptjs, CSS, Jest, and Supertest.

## Architecture

```mermaid
flowchart LR
  Browser[React + Vite client] -->|JSON + Bearer JWT| API[Express REST API]
  API --> Auth[Auth middleware]
  API --> Controllers[Auth and task controllers]
  Controllers --> Validators[Input validators]
  Controllers --> Models[Mongoose models]
  Models --> DB[(MongoDB)]
  Auth --> Users[(User records)]
```

The server separates `config`, `models`, `controllers`, `routes`, `middleware`, `validators`, and `utils` under `server/src`. Task lookups always include the authenticated user's ID, so a valid task ID alone never grants access.

## Database schema

**User**: `name` (2–60 chars), unique normalized `email`, and bcrypt `password` hash (excluded from normal query results), plus timestamps.

**Task**: `user` (User ObjectId), `title` (1–120 chars), `description` (up to 2,000 chars), `priority` (`Low`, `Medium`, `High`), `status` (`Pending`, `In Progress`, `Completed`), optional `dueDate`, plus timestamps. Compound owner/status/date and owner/title indexes support common task views and owner-scoped title lookups.

## API

All responses use `{ "success": boolean, "message"?: string, "data"?: object, "errors"?: object }`. Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Create account; returns user and token |
| `POST` | `/api/auth/login` | Public | Verify credentials; returns user and token |
| `GET` | `/api/auth/me` | Signed in | Return current user profile |
| `GET` | `/api/tasks?search=&status=` | Signed in | List owned tasks; status can be `Pending`, `In Progress`, `Completed`, or `All` |
| `POST` | `/api/tasks` | Signed in | Create task |
| `PATCH` | `/api/tasks/:id` | Owner | Update task fields |
| `DELETE` | `/api/tasks/:id` | Owner | Delete task |
| `GET` | `/api/health` | Public | API health response (does not verify MongoDB availability) |

Typical task JSON: `{ "title": "Prepare launch notes", "description": "...", "priority": "High", "status": "Pending", "dueDate": "2026-12-25" }`. Omit `dueDate` or pass `null` for no due date.

## Setup

Requirements: Node.js 20.19+ (or 22.12+) and npm, plus a MongoDB instance (local or hosted). MongoDB is required; there is no mock or alternate database mode.

1. Install dependencies from the repository root:

   ```bash
   npm install
   ```

2. Create the server environment file by copying `server/.env.example` to `server/.env`. Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long random value. Keep the database URI and secret private.

3. (Optional) Copy `client/.env.example` to `client/.env` and set `VITE_API_URL` if the API is not at `http://localhost:5000/api`.

4. Start MongoDB, then run both app processes from the root:

   ```bash
   npm run dev
   ```

   Client: <http://localhost:5173> · API: <http://localhost:5000/api>

Alternatively run `npm run dev -w server` and `npm run dev -w client` in separate terminals. For a production client build, run `npm run build`. Start the API with `npm start` after setting server environment variables.

## Environment variables

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | Express listening port |
| `MONGODB_URI` | Copy the driver URI from your Atlas cluster | MongoDB connection |
| `JWT_SECRET` | generated random secret | Signs session tokens |
| `JWT_EXPIRES_IN` | `7d` | JWT lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed browser origin |
| `NODE_ENV` | `development` | Runtime environment |
| `VITE_API_URL` | `http://localhost:5000/api` | Client API base URL |

The server explicitly reads `server/.env` regardless of the launch directory and fails at startup when `JWT_SECRET` is missing/example-only or the MongoDB connection is missing. `server/.env.example` contains no MongoDB URI or credentials; supply the URI copied from your Atlas cluster. Keep real values private.

## Tests

Run `npm test` from the root. Jest and Supertest exercise registration/login, invalid credentials, invalid input, protected routes, task create/list/filter/search, edits and deletion, plus cross-user isolation. The test suite uses `mongodb-memory-server` and does not need a separately running MongoDB service (it may download a MongoDB binary on first run).

## Screenshots and demonstration

No application screenshots or demonstration video are included in this repository yet. Before submission, capture the registration/login screen, dashboard, task creation/edit form, and task search/filter view. Activity evidence screenshots are also listed in each Code0 activity document under `docs/code0-evidence/activity-*/screenshots/`. Do not treat the Markdown placeholders as captured evidence.

## Code0 usage and assessment activities

Code0 was used for initial read-only analysis activities. Codex independently checked the reported behavior against the TaskFlow source and documented corrections where needed. The activity documents distinguish Code0's initial analysis from independent verification; they do not claim Code0 implemented application changes.

1. [TaskFlow architecture analysis](docs/code0-evidence/activity-1/architecture-analysis.md)
2. [Authentication and security audit](docs/code0-evidence/activity-2/authentication-security-audit.md)
3. [API and validation review](docs/code0-evidence/activity-3/api-validation-review.md)
4. [Security and reliability review](docs/code0-evidence/activity-4/security-reliability-review.md)
5. [Deployment readiness and configuration review](docs/code0-evidence/activity-5/deployment-readiness-review.md)

**Evidence limitation:** The Activity 1 document explicitly records that its verbatim Code0 prompt was not retained. Add the authentic prompt transcript/screenshot and the listed screenshots before treating the activity evidence as complete. Activity 5's supplied Code0 response was truncated; its review documents only the received content.

## Known limitations

- JWT is stored in browser local storage; a production deployment should assess an HttpOnly secure-cookie session design and its CSRF protections.
- There is no password reset, email verification, pagination, recurring task support, or shared/team workspace.
- A MongoDB service and valid environment configuration are required to run the API.
- The API currently returns the full matching task list; pagination would be appropriate for larger accounts.

## Future improvements

- Add password reset and verified email flows.
- Add pagination and richer due-date views.
- Add deployment configuration and browser-level end-to-end coverage.
- Add screenshots and accessibility review after a deployed or local visual pass.
