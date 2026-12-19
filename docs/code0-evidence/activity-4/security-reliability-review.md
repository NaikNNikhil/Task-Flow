# Activity 4 — TaskFlow Security and Reliability Review

## 1. Activity Overview

**Objective:** Review authentication, authorization, request validation, browser/API protections, MongoDB lifecycle, error handling, operational behavior, and security-related test coverage in TaskFlow.

**Tools:** Code0 produced the initial review. Codex independently checked its claims against the current repository source and installed middleware documentation where behavior depended on a dependency.

**Technology:** React + Vite, Node.js, Express, MongoDB + Mongoose, JWT, bcryptjs, Helmet, CORS, express-rate-limit, Jest, and Supertest.

**Scope:** Frontend token handling and rendering, backend configuration/routes/controllers/validators/middleware/models, server startup, environment templates, dependency manifests, and the existing API tests. This was a read-only review. No application source files were changed, and the tests were not run.

## 2. Original Code0 Prompt

> You are reviewing the existing TaskFlow application for Activity 4 of a Frigga Software Developer Intern assessment.
>
> Activity title: Security and Reliability Review
>
> Analyze the actual repository source code. This is a read-only investigation:
> - Do not modify, create, delete, or format files.
> - Do not implement recommendations.
> - Do not assume a security feature exists unless you can verify it in the source or package configuration.
> - Distinguish confirmed vulnerabilities, defense-in-depth opportunities, and unverified risks.
> - Never print, repeat, or infer MongoDB credentials, JWT secrets, tokens, or values from .env files.
> - Do not claim tests pass unless you execute them and report the command and actual result.
> - Support findings with file paths, function names, and accurate line references.
>
> Inspect the relevant source files, including:
> - client/src/App.jsx
> - client/src/api.js
> - server/src/server.js
> - server/src/app.js
> - server/src/config/*
> - server/src/routes/*
> - server/src/controllers/*
> - server/src/validators/*
> - server/src/middleware/*
> - server/src/models/*
> - server/src/utils/*
> - server/package.json
> - client/package.json
> - server/tests/api.test.js
> - .gitignore and environment example files, without displaying secret values
>
> Review these areas:
>
> 1. Authentication and sessions
>    - Password hashing and comparison.
>    - JWT signing, verification, expiry, and claims.
>    - Token storage and logout behavior.
>    - Handling of missing, malformed, expired, and invalid tokens.
>    - User lookup failures during authentication.
>
> 2. Authorization and data isolation
>    - Whether every task operation is scoped to the authenticated user.
>    - Whether clients can submit or alter ownership fields.
>    - Whether responses reveal information about other users’ resources.
>
> 3. Input and request handling
>    - Backend validation for authentication and task inputs.
>    - Unknown-field handling and mass assignment.
>    - JSON size limits, malformed JSON, invalid IDs, and empty PATCH behavior.
>    - Search input handling and query construction.
>
> 4. Browser and API protections
>    - Helmet configuration and resulting security headers, if verifiable.
>    - CORS origin configuration.
>    - Authentication rate limiting and which routes it covers.
>    - CSRF relevance based on the current Authorization-header token design.
>    - XSS implications of rendering user-supplied task data and storing tokens in localStorage.
>    - Whether CSP is configured explicitly or supplied by Helmet defaults.
>
> 5. Database and operational reliability
>    - MongoDB connection lifecycle and whether listening waits for connection success.
>    - Index definitions and what guarantees they provide.
>    - Error handling and whether server details or secrets could be exposed.
>    - Logging behavior and secret leakage risk.
>    - Shutdown handling and connection cleanup, if implemented.
>
> 6. Tests and limitations
>    - Identify security-relevant tests that exist.
>    - Identify important missing tests.
>    - Do not describe untested behavior as verified at runtime.
>
> For each finding, provide:
> - Finding and severity (Critical / High / Medium / Low / Informational).
> - Verdict: Confirmed / Partially Confirmed / Not Verified.
> - Evidence: file path, function, and line reference.
> - Practical impact.
> - A proportionate recommendation.
>
> Separate actual vulnerabilities from optional hardening suggestions. Do not recommend adding complex systems without explaining why the current application needs them.
>
> Finish with:
> - A concise security posture summary.
> - The three highest-priority improvements for this small assessment application.
> - A list of source files inspected.
> - The exact commands and results if you run any checks.
>
> Do not make code changes.

## 3. Code0 Review Summary

Code0 identified the major security controls and trade-offs: bcrypt password hashing, expiring JWTs, user-scoped task queries, allowlisted task fields, Helmet defaults, a restricted CORS origin, and authentication-route rate limiting. It also raised concerns about localStorage token exposure, the absence of token revocation and graceful shutdown, error handling, and missing request logging.

The overall flow and most implementation observations match the code. The most important technical correction is that malformed JSON and oversized JSON bodies do **not** become 500 responses: the body parser assigns status 400 or 413, and the centralized handler preserves that status. Other qualifications: CORS is a browser response policy rather than authorization; abrupt process termination does not by itself establish a leaked connection; and the auth middleware currently converts database lookup failures into 401 responses, which can obscure a server/database outage.

Code0 reported no commands or tests run. This independent review also did not execute tests or start the service; conclusions are based on source inspection and dependency documentation, not runtime verification.

## 4. Independent Verification Findings

| # | Code0 claim | Verdict | Verified implementation and correction | Source evidence |
|---:|---|---|---|---|
| 1 | Passwords are hashed with bcryptjs cost 12, and hashes are excluded from ordinary queries and API responses. | **Correct** | `User` has a `pre('save')` hook using `bcrypt.hash(..., 12)`, `comparePassword()` uses `bcrypt.compare()`, and the password path is `select: false`. Registration and login serialize only public user fields. | [`User` model](../../../server/src/models/User.js#L4), [`authController`](../../../server/src/controllers/authController.js#L5) |
| 2 | JWT contains `sub`, expires after 7 days by default, and can be configured with `JWT_EXPIRES_IN`. | **Correct** | `createToken()` signs `{ sub: userId }` with `JWT_SECRET` and the configured expiry or `'7d'`. `authenticate()` verifies it and looks up the user by `payload.sub`. | [`createToken()`](../../../server/src/utils/token.js#L2), [`authenticate`](../../../server/src/middleware/auth.js#L5) |
| 3 | Client stores its token in localStorage; logout clears it but does not revoke the JWT. | **Correct** | `tokenStore` in `App.jsx` gets, sets, and clears `taskflow-token`. There is no server logout/revocation route; a copied token remains usable until expiry unless its signing secret changes or the user lookup fails. | [`tokenStore`](../../../client/src/App.jsx#L7), [`authRoutes`](../../../server/src/routes/authRoutes.js#L5), [`createToken()`](../../../server/src/utils/token.js#L2) |
| 4 | Missing/malformed bearer scheme is 401; invalid, expired, or tampered tokens are 401; deleted user is 401. | **Partially Correct** | Missing scheme/token is rejected before verification. JWT verification failures and user lookup errors are caught and mapped to 401. A deleted user returns 401. However, the broad catch also maps database/network errors from `User.findById()` to a misleading “session expired” 401. | [`authenticate`](../../../server/src/middleware/auth.js#L5) |
| 5 | List, create, update, and delete enforce per-user ownership; supplied `user` fields cannot change ownership. | **Correct** | List filters by `req.user.id`; create writes the authenticated ID after validated fields; update and delete query by both task ID and owner ID. The validator returns only allowed task fields. | [`taskController`](../../../server/src/controllers/taskController.js#L4), [`validateTask()`](../../../server/src/validators/task.js#L4) |
| 6 | Non-owned tasks return the same 404 as missing tasks. | **Correct** | Update/delete use owner-scoped queries and return 404 when there is no matching document. This avoids revealing whether another user’s task ID exists. | [`updateTask()` / `deleteTask()`](../../../server/src/controllers/taskController.js#L19) |
| 7 | Backend validates auth and task fields; unknown task fields are dropped. | **Correct with nuance** | The custom validators check field types, lengths, email shape, enums, and required values independently of the UI. `validateTask()` removes unrecognized keys from its returned object; this is an allowlist against mass assignment, not general injection protection. Date parsing is not strict calendar validation. | [`validateRegistration()` / `validateLogin()`](../../../server/src/validators/auth.js#L2), [`validateTask()`](../../../server/src/validators/task.js#L5) |
| 8 | The 20 KB body limit and malformed JSON currently produce 500 responses. | **Incorrect** | `express.json({ limit: '20kb' })` is enabled. The installed body-parser documentation specifies `status` 400 for `entity.parse.failed` and 413 for `entity.too.large`. `errorHandler()` uses `error.status` before defaulting to 500, so it preserves those statuses and returns the parser message as a 4xx. Dependency documentation was checked locally; it is not a repository file. | [`app.js`](../../../server/src/app.js#L12), [`errorHandler()`](../../../server/src/middleware/errorHandler.js#L2) |
| 9 | Invalid task IDs become 400; empty PATCH is a no-op returning 200 for an owned task. | **Correct, with test gap** | Mongoose `CastError` maps to 400. The partial validator accepts `{}`; in the installed Mongoose version an empty `findOneAndUpdate` performs a read/no-op, so a matching owned task is returned and the controller responds 200. Neither edge case is covered by the existing API tests. | [`updateTask()`](../../../server/src/controllers/taskController.js#L19), [`errorHandler()`](../../../server/src/middleware/errorHandler.js#L12), [`validateTask()`](../../../server/src/validators/task.js#L5) |
| 10 | Search escapes regex metacharacters and truncates input to 100 characters. | **Correct** | `listTasks()` escapes regex syntax before building a case-insensitive title regex, and slices the input to 100 characters. This limits regex injection and input size, though substring matching may not use the title index efficiently. | [`listTasks()` / `escapeRegex()`](../../../server/src/controllers/taskController.js#L4) |
| 11 | Helmet defaults provide CSP; CORS allows one configured origin; rate limiting covers `/api/auth`. | **Partially Correct** | `helmet()` is called without options; installed Helmet 8 documentation confirms its default CSP includes `default-src 'self'`. CORS uses `CLIENT_URL` or localhost. `cors` sets browser-readable CORS headers; it does not authenticate or block non-browser clients. Rate limiting is mounted at `/api/auth`, which includes register, login, and `/me`, but not task routes. Helmet's dependency documentation was checked locally and is not a repository file. | [`app.js`](../../../server/src/app.js#L10), [`authRoutes`](../../../server/src/routes/authRoutes.js#L5) |
| 12 | Classic CSRF is not applicable to the current explicit Bearer-header design; localStorage increases impact if script execution occurs. | **Partially Correct** | The API helper sets `Authorization: Bearer ...` explicitly, rather than relying on ambient cookies, so conventional cookie-based CSRF is not the current primary risk. The token is readable by same-origin JavaScript. React escapes ordinary interpolated text; no `dangerouslySetInnerHTML` usage was found in the inspected app. This does not prove the whole application is free of XSS. | [`api()`](../../../client/src/api.js#L3), [`tokenStore`](../../../client/src/App.jsx#L7) |
| 13 | Server waits for MongoDB before listening and exits on connection failure. | **Correct** | `server.js` awaits `connectDB()` before `app.listen()`, catches connection errors, logs a categorized hint, and exits with status 1. The hint is based on error types/codes and does not print the URI. | [`server.js`](../../../server/src/server.js#L4), [`connectDB()`](../../../server/src/config/db.js#L2) |
| 14 | Task indexes support user/status/date queries and user/title queries. | **Correct with limits** | Schema indexes are `{ user, status, createdAt }` and `{ user, title }`, plus the user field’s own index. They can support matching/sorting patterns but do not enforce ownership or guarantee that case-insensitive substring regex search uses the title index. | [`Task` schema](../../../server/src/models/Task.js#L2), [`listTasks()`](../../../server/src/controllers/taskController.js#L4) |
| 15 | Errors hide 5xx details; logs only include sanitized connection hints; no request logging is configured. | **Mostly Correct** | The centralized handler uses a generic 5xx message and omits details for 5xx errors. Startup logs a categorized hint, not the URI or password. No request logger appears in `app.js`. Code0’s reference to `server.js:38` points to the fallback hint, which includes the error **name** only in addition to general Atlas troubleshooting text. | [`errorHandler()`](../../../server/src/middleware/errorHandler.js#L2), [`getMongoConnectionHint()`](../../../server/src/server.js#L17), [`app.js`](../../../server/src/app.js#L9) |
| 16 | No graceful shutdown handlers are present; connections may leak if killed. | **Partially Correct** | No `SIGINT`/`SIGTERM` handlers or explicit `mongoose.disconnect()` exist in `server.js`. That establishes lack of graceful cleanup, but not a persistent leak after process termination: the operating system releases process resources. Graceful shutdown is a reasonable operational improvement for deployments that need in-flight request draining. | [`server.js`](../../../server/src/server.js#L1), [`connectDB()`](../../../server/src/config/db.js#L1) |
| 17 | Existing tests cover core auth and task flows but miss many security edge cases. | **Correct as source coverage only** | Tests exercise registration/login, invalid credentials/input, missing bearer token, task CRUD, list isolation, and cross-user update. They do not test invalid/expired tokens, parser errors, oversized bodies, empty PATCH, malformed IDs, rate-limit exhaustion, or graceful shutdown. No tests were run for this review. | [`api.test.js`](../../../server/tests/api.test.js#L27) |

## 5. Highest-Value Corrections to Code0’s Assessment

1. **Parser statuses are preserved.** The Code0 claim that malformed JSON and oversized bodies produce 500 is wrong for this implementation. The parser marks them 400 and 413 respectively; the error handler reads the attached status. The response may be less tailored than ideal, but it is not a generic 500.
2. **CORS is not API authorization.** Restricting browser origins is useful, but scripts and other HTTP clients can still call the API. JWT middleware and owner-scoped controller queries enforce access.
3. **Database lookup errors are mislabeled as auth failures.** `authenticate()` catches errors thrown by both JWT verification and `User.findById()` and maps non-`ApiError` failures to 401. If MongoDB is temporarily unavailable during a protected request, the response can falsely tell the user their session expired.
4. **No graceful shutdown is confirmed; a connection leak is not.** The code lacks signal handlers and a controlled close sequence. Process termination normally closes its resources, so describe this as absent graceful shutdown rather than a proven connection leak.
5. **Security conclusions need scope limits.** LocalStorage makes a token accessible to same-origin script; this is an exposure consequence, not proof of an exploitable XSS in the current UI. React escapes normal text interpolation, and the inspected UI does not use `dangerouslySetInnerHTML`.
6. **Indexes are performance structures, not security controls.** Owner predicates in the controller provide task authorization. A compound index neither grants nor denies access.

## 6. Security-Relevant Test Coverage

The test file contains source-level cases for password-safe registration/login responses, rejected invalid credentials, invalid registration values, missing Authorization header, task creation/list/search/status filtering, task update/delete, user list isolation, cross-user update rejection, and invalid task input.

Important missing cases include expired/tampered/malformed JWTs, database failure during authentication, cross-user deletion, invalid task IDs, empty PATCH, malformed JSON, oversized body responses, rate-limit exhaustion, explicit ownership-field submission, and graceful shutdown. These are gaps in the test source, not failures observed at runtime. The tests were not executed for this review.

## 7. Learning Outcomes

- Authentication and authorization are separate: a valid JWT identifies a user, while owner-scoped database queries restrict access to that user's tasks.
- Password hashing, JWT expiry, and token storage solve different security concerns; clearing a browser token does not revoke an already issued JWT.
- Input allowlists reduce mass-assignment risk, while validation and output rendering controls address different classes of input risk.
- Middleware behavior must be checked end-to-end: parser errors carry status codes, CORS is not authentication, and broad catches can turn database failures into misleading authentication responses.
- Indexes can improve selected query patterns but do not grant authorization and do not guarantee fast substring matching.
- Security test coverage is evidence of tested cases only; source inspection and runtime verification should be reported separately.

## 8. Practical Recommendations

For this assessment application, the most proportionate next steps are:

1. Separate token verification errors from database lookup failures so transient MongoDB errors reach centralized 5xx handling rather than becoming 401 responses.
2. Add focused tests for parser status handling, invalid/expired tokens, cross-user deletion, and empty PATCH behavior.
3. Decide whether the current seven-day localStorage JWT is acceptable for a small demo. If improving it, use a shorter-lived access token and a deliberate refresh/session design; cookie storage would also require CSRF considerations.

Graceful shutdown and request logging are useful operational improvements if the app is deployed, but they are not established security vulnerabilities in the current assessment context. CORS, Helmet defaults, and rate limiting should be reviewed again when deployment origins and traffic needs are known.

## 9. Source Files Inspected

`client/src/App.jsx`, `client/src/api.js`, `server/src/server.js`, `server/src/app.js`, `server/src/config/loadEnv.js`, `server/src/config/db.js`, `server/src/routes/authRoutes.js`, `server/src/routes/taskRoutes.js`, `server/src/controllers/authController.js`, `server/src/controllers/taskController.js`, `server/src/validators/auth.js`, `server/src/validators/task.js`, `server/src/middleware/auth.js`, `server/src/middleware/errorHandler.js`, `server/src/models/User.js`, `server/src/models/Task.js`, `server/src/utils/ApiError.js`, `server/src/utils/asyncHandler.js`, `server/src/utils/token.js`, `server/tests/api.test.js`, `server/package.json`, `client/package.json`, `.gitignore`, and environment example files (without reading or reproducing secret values).

## 10. Evidence and Screenshots

Add authentic screenshots under `docs/code0-evidence/activity-4/screenshots/`.

| Evidence | Suggested relative path | Status |
|---|---|---|
| Activity 4 prompt submitted to Code0 | `screenshots/code0-prompt.png` | To add |
| Code0 security and reliability review | `screenshots/code0-security-review.png` | To add |
| Codex source fact-check | `screenshots/codex-verification.png` | To add |
| Authentication and ownership source | `screenshots/source-auth-ownership.png` | To add |
| Middleware and request error handling | `screenshots/source-security-middleware.png` | To add |
| Security-relevant tests | `screenshots/source-security-tests.png` | To add |

Do not use fabricated or reconstructed screenshots as evidence.

## 11. Commands and Test Results

No application commands, test suite, or live server checks were run as part of this source review. The documented behavior comes from repository inspection and the installed Helmet/body-parser documentation. Therefore this review makes no claim that tests passed or that a live deployment was verified.
