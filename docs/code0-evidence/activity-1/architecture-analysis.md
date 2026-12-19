# Activity 1 — TaskFlow Architecture Analysis

## 1. Activity Overview

**Activity title:** TaskFlow Architecture Analysis  
**Objective:** Understand TaskFlow's frontend, backend, authentication, persistence, and task ownership flows; then independently compare the architecture explanation with the implementation.  
**Tools:** Code0 for the initial architecture analysis; Codex for source-code verification.  
**Project stack:** React 19, Vite, JavaScript ES modules, Node.js, Express 5, MongoDB, Mongoose 9, JWT, bcryptjs, and CSS. Jest, Supertest, and `mongodb-memory-server` are used for backend tests.

**Scope:** The review covers the project structure, runtime entry points, client/server API contract, authentication, schemas and indexes, task CRUD, ownership checks, validation, error handling, and Express security middleware. This was an analysis activity; Code0 did not implement code changes. The only file created for this evidence record is this document.

> **Evidence note:** The exact Code0 prompt and its full response were not included in the conversation or found in the repository when this document was prepared. To avoid inventing interactions, the prompt/response section records this limitation and provides a place to add verbatim evidence. The Code0 summary below is limited to the analysis areas identified by the project owner and the scope of the subsequent Codex verification.

## 2. Code0 Interaction

### Original Code0 prompt

The verbatim prompt is not available in the retained project evidence. Add the original prompt from Code0 here when the prompt screenshot or transcript is available:

> **Prompt transcription pending:** Replace this note with the exact prompt used in Code0. Do not reconstruct it from memory as a quotation.

### Code0 response summary

Code0 was the initial analysis tool for Activity 1. The activity was described as an architecture analysis of TaskFlow, and the later Codex review checked these aspects of that analysis:

- Overall MERN architecture and separation of frontend and backend responsibilities.
- Project folders and the main frontend/backend entry points.
- API communication and the frontend's authentication state.
- MongoDB/Mongoose integration, User and Task data models, and indexes.
- Registration, login, and task CRUD routes.
- The task creation request/response path and user-level task isolation.

The exact response text is not retained here, so these bullets identify the reported scope, not verbatim or independently attributable Code0 conclusions. Add a faithful response summary after consulting the Code0 analysis screenshot or transcript.

## 3. Independent Verification Using Codex

Codex inspected the repository source rather than treating an architecture diagram or summary as proof. The verification traced frontend calls into Express routes, middleware, controllers, validators, and Mongoose models. It also checked the actual query filters and schema index declarations.

The Code0 wording was not available for exact quotation. Accordingly, the Code0 column below marks that evidence gap instead of assigning claims that cannot be verified. The Codex verdict and implementation column report the source facts.

| Technical area | Code0 finding | Codex verdict | Actual implementation | Relevant source files |
|---|---|---|---|---|
| 1. Architecture and folders | Exact finding not retained; architecture was in scope. | **Correct** | Root npm workspaces contain a Vite/React client and an Express/Mongoose server. `server/src` is divided into config, models, controllers, routes, middleware, validators, and utils; tests are under `server/tests`. | [`package.json`](../../../package.json), [`client/src`](../../../client/src/main.jsx), [`server/src`](../../../server/src/app.js) |
| 2. Entry points | Exact finding not retained; entry points were in scope. | **Correct with terminology correction** | `client/index.html` loads `client/src/main.jsx`. `server/src/server.js` is the backend process entry point; `server/src/app.js` configures and exports the Express app and is imported by tests. | [`client/index.html`](../../../client/index.html), [`main.jsx`](../../../client/src/main.jsx), [`server.js`](../../../server/src/server.js), [`app.js`](../../../server/src/app.js) |
| 3. React auth state and localStorage | Exact finding not retained; auth state was in scope. | **Correct** | `App` holds token, user, and loading state. `tokenStore` stores only the JWT in `localStorage`; startup calls `/auth/me` to restore the user. Logout clears the token. | [`App.jsx`](../../../client/src/App.jsx) (`tokenStore`, `App`) |
| 4. API URL and Authorization header | Exact finding not retained; API communication was in scope. | **Correct** | `api()` uses `VITE_API_URL` or `http://localhost:5000/api`, JSON-encodes request bodies, and adds `Authorization: Bearer <token>` when given a token. | [`api.js`](../../../client/src/api.js) (`api`) |
| 5. Express middleware and routes | Exact finding not retained; server configuration was in scope. | **Correct with scope details** | `app.js` installs Helmet, configured-origin CORS, a 20 KB JSON parser, and a 100-per-15-minute limiter mounted on `/api/auth`; then health, auth, task, not-found, and error handlers. | [`app.js`](../../../server/src/app.js), [`authRoutes.js`](../../../server/src/routes/authRoutes.js), [`taskRoutes.js`](../../../server/src/routes/taskRoutes.js) |
| 6. Registration, login, bcrypt, and JWT | Exact finding not retained; authentication was in scope. | **Correct** | `register()` validates, creates a User, and returns a public profile and token. A User pre-save hook hashes passwords with bcrypt cost 12. `login()` selects the hidden hash, compares it, and returns a JWT. Tokens contain `sub` and expire according to `JWT_EXPIRES_IN` or the `7d` default. | [`authController.js`](../../../server/src/controllers/authController.js), [`User.js`](../../../server/src/models/User.js), [`token.js`](../../../server/src/utils/token.js) |
| 7. User and Task schemas | Exact finding not retained; schema design was in scope. | **Correct** | User has name, normalized unique email, hidden password hash, and timestamps. Task has owner ObjectId, title, description, priority, status, due date, and timestamps, with schema constraints and defaults. | [`User.js`](../../../server/src/models/User.js), [`Task.js`](../../../server/src/models/Task.js) |
| 8. CRUD endpoints and methods | Exact finding not retained; task routes were in scope. | **Correct if update is described as PATCH** | `GET /api/tasks` lists; `POST /api/tasks` creates; `PATCH /api/tasks/:id` edits; `DELETE /api/tasks/:id` deletes. The task router authenticates all four operations. | [`taskRoutes.js`](../../../server/src/routes/taskRoutes.js), [`app.js`](../../../server/src/app.js) |
| 9. Task creation request/response flow | Exact finding not retained; task creation was in scope. | **Correct** | The form submits to `Dashboard.saveTask()`. The API utility sends the JSON body and bearer token. The protected route authenticates; `createTask()` validates fields, derives the owner from `req.user.id`, persists with `Task.create()`, and responds with HTTP 201 and the created task. The client adds that response to its task state. | [`App.jsx`](../../../client/src/App.jsx) (`TaskModal`, `Dashboard.saveTask`), [`api.js`](../../../client/src/api.js), [`taskRoutes.js`](../../../server/src/routes/taskRoutes.js), [`taskController.js`](../../../server/src/controllers/taskController.js) |
| 10. User-level task isolation | Exact finding not retained; ownership was in scope. | **Correct at the application-query layer** | The list filter includes `user: req.user.id`; update and delete match both task ID and user ID. Create sets the owner from the authenticated request. | [`taskController.js`](../../../server/src/controllers/taskController.js), [`auth.js`](../../../server/src/middleware/auth.js) (`authenticate`) |
| 11. Indexes and guarantees | Exact finding not retained; indexes were in scope. | **Partially correct if described as authorization/uniqueness guarantees** | Task declares owner, owner/status/createdAt, and owner/title indexes. The title index is non-unique and none of these indexes authorizes a user. User email is configured with `unique: true`; uniqueness depends on the corresponding MongoDB index existing. | [`Task.js`](../../../server/src/models/Task.js), [`User.js`](../../../server/src/models/User.js), [`taskController.js`](../../../server/src/controllers/taskController.js) |
| 12. Validation and error handling | Exact finding not retained; request validation was in scope. | **Correct; frontend-only validation would be incorrect** | Browser form constraints improve usability. Server-side `validateRegistration`, `validateLogin`, and `validateTask` independently validate incoming data; Mongoose applies schema validators. `asyncHandler`, `notFound`, and `errorHandler` centralize async failures and JSON errors. | [`validators/auth.js`](../../../server/src/validators/auth.js), [`validators/task.js`](../../../server/src/validators/task.js), [`errorHandler.js`](../../../server/src/middleware/errorHandler.js), [`asyncHandler.js`](../../../server/src/utils/asyncHandler.js) |
| 13. Security middleware, CORS, and rate limiting | Exact finding not retained; security configuration was in scope. | **Correct with scope details** | Helmet is global. CORS allows the configured client origin (localhost:5173 by default). Rate limiting is mounted on `/api/auth`, not `/api/tasks`. The JSON parser has a 20 KB body limit. | [`app.js`](../../../server/src/app.js) |

## 4. Important Technical Corrections

### 4.1 `server.js` is the process entry point; `app.js` is the app module

The `start` and `dev` scripts execute `server/src/server.js`. It loads environment configuration, validates required settings, awaits `connectDB()`, and only then calls `app.listen()`. `server/src/app.js` constructs and exports the Express application. It does not open the listening socket. Tests import `app.js` directly so Supertest can exercise it without starting a server process.

### 4.2 Indexes do not enforce authorization

The Task indexes include `user`, which can help query planning. Authorization comes from the authenticated identity and the controller predicates: `{ user: req.user.id }`, `{ _id: req.params.id, user: req.user.id }`. An index does not determine whether a requester is allowed to read or mutate a document, and it is not a substitute for those predicates.

### 4.3 Task titles are not unique; email is configured as unique

`Task.js` declares `{ user: 1, title: 1 }` without `unique: true`; two tasks can have the same title, including for the same user. `User.js` declares `email` with `unique: true`, which configures a unique MongoDB index. MongoDB enforces that constraint only when the unique index has been created successfully.

### 4.4 Backend validation is independent of frontend validation

The client uses browser constraints such as `required`, `type="email"`, and length limits on some fields. These can be bypassed by direct HTTP requests. The server calls its own validators before creating or updating records, and Mongoose also validates schema constraints. The backend validation—not the browser form—is the trust boundary.

### 4.5 JWT storage in localStorage has XSS implications

`tokenStore` writes the JWT to `localStorage`. This makes the token survive page reloads and allows the API helper to attach it, but any JavaScript executing in the origin can potentially read it. Document this as a tradeoff; the implementation does not use an HttpOnly cookie session.

### 4.6 Authentication rate limiting is scoped to `/api/auth`

The limiter is mounted at `app.use('/api/auth', ...)`, so it covers registration, login, and `/me`. The task endpoints are not covered by this limiter. Do not describe it as a global API rate limit.

### 4.7 `/api/health` does not verify MongoDB

The route returns a static success response. In normal runtime, the server only begins listening after the startup connection succeeds, but the health handler itself does not inspect Mongoose connection state. It should not be described as a live database health check.

### 4.8 The title index does not guarantee fast substring search

`listTasks()` escapes the supplied search text and uses a case-insensitive regex against `title` with the authenticated user's filter. The `{ user, title }` index is non-unique and does not guarantee efficient execution for unanchored, case-insensitive substring matching. Treat it as an index declaration, not a performance guarantee for that exact search operation.

## 5. Actual TaskFlow Architecture

### Frontend architecture

`client/index.html` loads `client/src/main.jsx`, which mounts `<App />` inside `BrowserRouter`. `App` owns the high-level authentication state and routes between login, registration, and the dashboard. `AuthPage`, `Dashboard`, `TaskRow`, and `TaskModal` are components in `App.jsx`. `api.js` is the shared fetch wrapper; `styles.css` supplies the UI styles.

### Backend architecture

`server.js` is the runtime bootstrap. `loadEnv.js` loads `server/.env` using a path relative to the source file, and `db.js` connects through `mongoose.connect()`. After the connection succeeds, `server.js` starts the listener using the Express app exported by `app.js`.

`app.js` configures middleware and mounts the route modules. Routes connect URLs and HTTP methods to authentication middleware and controller functions. Controllers validate requests and use Mongoose models. Shared error utilities and middleware normalize async and HTTP errors.

### Authentication flow

1. The registration or login form calls `/api/auth/register` or `/api/auth/login`.
2. The controller validates the body. Registration creates a User; the model hook hashes the password. Login selects the hash only for comparison.
3. Successful authentication returns a public user profile and JWT.
4. The client stores the token in localStorage and includes it as a bearer token on protected requests.
5. `authenticate` verifies the JWT, loads the user referenced by `sub`, and sets `req.user` before calling the protected route handler.

### Task creation flow

The task form builds its payload in `TaskModal`. `Dashboard.saveTask()` calls the API helper with `POST /tasks`, the payload, and the current token. Express parses JSON, `taskRoutes` runs `authenticate`, and `createTask()` validates the accepted task fields. It supplies the owner from `req.user.id`, calls `Task.create()`, and returns HTTP 201 with the saved task. The client inserts the returned document into React state; later list requests load saved tasks from MongoDB.

### Database interaction and ownership

Mongoose models describe User and Task documents and their schema-level constraints. `connectDB()` uses the `MONGODB_URI` setting; the code can connect to MongoDB Atlas when this value is an Atlas-provided URI, but the URI alone is not evidence of a verified Atlas deployment. Ownership is enforced in application queries using the authenticated user ID. The indexes can support selected lookups; they do not replace the ownership checks.

### Architecture diagram

```mermaid
flowchart LR
  Browser[React Frontend] --> APIUtil[API Utility]
  APIUtil -->|HTTP JSON + Bearer JWT| ExpressRoutes[Express Routes]
  ExpressRoutes --> Auth[Authentication Middleware]
  Auth --> Controllers[Controllers]
  Controllers --> Models[Mongoose Models]
  Models --> Mongo[(MongoDB Atlas<br/>when MONGODB_URI targets Atlas)]
```

### Task creation sequence

```mermaid
sequenceDiagram
  actor User
  participant Form as TaskModal
  participant Dashboard
  participant API as API utility
  participant Route as Express POST /api/tasks
  participant Auth as authenticate
  participant Controller as createTask
  participant Model as Mongoose Task
  participant DB as MongoDB

  User->>Form: Enter task fields and submit
  Form->>Dashboard: onSave(payload)
  Dashboard->>API: POST /tasks + payload + token
  API->>Route: JSON request with Bearer token
  Route->>Auth: Authenticate request
  Auth-->>Route: Set req.user after JWT verification
  Route->>Controller: Call createTask(req, res)
  Controller->>Controller: Validate fields; set owner to req.user.id
  Controller->>Model: Task.create(task data)
  Model->>DB: Insert Task document
  DB-->>Model: Persisted document
  Model-->>Controller: Created task
  Controller-->>API: 201 + { data: { task } }
  API-->>Dashboard: Parsed response
  Dashboard-->>Form: Close modal; update task state
```

## 6. Code0 Contribution and Independent Verification

Code0 was the initial analysis tool for Activity 1 and was used to explore the architecture. The precise Code0 prompt and output are not available in the retained evidence, so this record does not attribute detailed quotations or unsupported claims to Code0.

Codex independently inspected the checked-in source across the 13 areas listed above. That check distinguished declarations from guarantees: for example, it traced authorization to the controller query filters, checked whether the title index had `unique: true`, and confirmed that validation functions run on the server. Source inspection also separated the runtime bootstrap (`server.js`) from the exported Express application (`app.js`).

This verification increases confidence in the architecture description because each implementation statement is tied to a file and function. It does not prove that a particular Atlas deployment is reachable or that an index exists in a production database. The activity did not modify application code; this file is the documentation record.

## 7. Learning Outcomes

- **MERN architecture:** A React/Vite client and an Express/Mongoose API are separate applications connected through HTTP and JSON.
- **REST API design:** Routes map resource operations to HTTP methods, while controllers implement request handling and response status codes.
- **JWT authentication:** The API signs an identity claim, and protected middleware verifies the token before populating `req.user`.
- **bcrypt password security:** Passwords are hashed at persistence time and compared during login; the hash is excluded from ordinary User queries.
- **MongoDB schema design:** Mongoose schemas declare field types, constraints, defaults, references, and timestamps.
- **Query optimization versus authorization:** Indexes can help data access and enforce a declared unique constraint, but they do not decide who is authorized. The query itself must include ownership scope.
- **Backend validation:** Browser validation helps users, while server validation protects the API from direct or modified requests.
- **Security middleware:** Helmet, an origin-restricted CORS policy, request-size limits, route-scoped rate limiting, and bearer-token authentication serve different purposes and have different scopes.

## 8. Evidence and References

Add screenshots to `docs/code0-evidence/activity-1/screenshots/`. The paths below are placeholders until the evidence files are captured and added.

| Evidence | Relative path | Status |
|---|---|---|
| Original Code0 prompt | `screenshots/code0-prompt.png` | Missing; add an authentic screenshot or transcribe the original prompt verbatim. |
| Code0 architecture analysis | `screenshots/code0-architecture-analysis.png` | Missing; add the actual Code0 response screenshot. |
| Codex verification | `screenshots/codex-verification.png` | Missing; add the conversation/report screenshot showing the independent source check. |
| Frontend and entry points | `screenshots/source-entry-points.png` | Missing; capture `client/src/main.jsx`, `server/src/server.js`, and `server/src/app.js`. |
| Auth, validation, and API request | `screenshots/source-auth-and-api.png` | Missing; capture the relevant client and backend functions. |
| Task ownership and indexes | `screenshots/source-ownership-and-indexes.png` | Missing; capture task query predicates and schema index declarations. |

### Source references

- Frontend: `client/index.html`, `client/src/main.jsx`, `client/src/App.jsx`, `client/src/api.js`.
- Backend bootstrap/configuration: `server/src/server.js`, `server/src/app.js`, `server/src/config/loadEnv.js`, `server/src/config/db.js`.
- Authentication and task behavior: `server/src/routes/`, `server/src/controllers/`, `server/src/middleware/auth.js`, `server/src/validators/`.
- Persistence: `server/src/models/User.js`, `server/src/models/Task.js`.
- Existing API tests: `server/tests/api.test.js`.
