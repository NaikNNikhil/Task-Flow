# Activity 3 — TaskFlow API and Validation Review

## 1. Activity Overview

**Objective:** Review TaskFlow's REST endpoints, request/response contracts, backend validation, HTTP status handling, authentication/ownership rules, edge cases, and existing API test coverage.

**Tools:** Code0 provided the initial API and validation analysis. Codex independently checked the claims against the source.

**Technology:** React + Vite, Node.js, Express, MongoDB + Mongoose, JWT, bcryptjs, Jest, Supertest, and `mongodb-memory-server`.

**Scope:** Authentication and task routes, their controllers and validators, API middleware/error mapping, the shared frontend fetch helper, and `server/tests/api.test.js`. This was a read-only review. No application source code was modified.

## 2. Original Code0 Prompt

> You are reviewing the existing TaskFlow application for Activity 3 of a Frigga Software Developer Intern assessment.
>
> Activity title: API and Validation Review
>
> Analyze the actual repository source code. This is a read-only investigation:
> - Do not modify, create, delete, or format application files.
> - Do not implement recommendations.
> - Do not assume the UI is the only client of the API.
> - Distinguish frontend form constraints from server-side validation.
> - Never print, repeat, or infer MongoDB credentials, JWT secrets, tokens, or values from .env files.
> - Do not claim tests pass unless you actually execute them and report the command and result.
> - Distinguish confirmed behavior, potential edge cases, and recommendations.
>
> TaskFlow uses React + Vite, Node.js, Express, MongoDB + Mongoose, JWT authentication, bcryptjs, Jest, and Supertest.
>
> Inspect the relevant source files, including:
> - client/src/App.jsx
> - client/src/api.js
> - server/src/app.js
> - server/src/routes/authRoutes.js
> - server/src/routes/taskRoutes.js
> - server/src/controllers/authController.js
> - server/src/controllers/taskController.js
> - server/src/validators/auth.js
> - server/src/validators/task.js
> - server/src/middleware/auth.js
> - server/src/middleware/errorHandler.js
> - server/src/utils/ApiError.js
> - server/src/utils/asyncHandler.js
> - server/src/models/User.js
> - server/src/models/Task.js
> - server/tests/api.test.js
> - package.json, server/package.json, and client/package.json
>
> Independently trace and assess:
>
> 1. REST API structure:
>    - Every registered endpoint, HTTP method, access requirement, and controller.
>    - Whether updates use PATCH or PUT.
>    - Any endpoints or behaviors described in documentation that are absent from the implementation.
>
> 2. Request and response contracts:
>    - Expected request fields and query parameters.
>    - Success response envelope and status codes.
>    - Error response envelope and status codes.
>    - Differences between authentication responses and task responses.
>    - How the frontend API helper constructs requests and handles errors.
>
> 3. Backend validation:
>    - Registration and login input rules.
>    - Task create and partial-update rules.
>    - Field types, allowed values, length limits, date handling, normalization, and unknown fields.
>    - Whether validation is performed on the server independently of browser constraints.
>    - Any payload shapes that may be accepted, rejected, or silently ignored.
>
> 4. Edge cases:
>    - Missing body, null body, empty object, missing fields, wrong types, and extra fields.
>    - Invalid status, priority, due date, and search/status query values.
>    - Invalid MongoDB ObjectIds in update/delete routes.
>    - Empty PATCH requests and whether they make a change.
>    - Duplicate registration email and how duplicate-key errors are returned.
>    - Malformed JSON and oversized JSON bodies, if behavior can be confirmed from source.
>
> 5. Authentication and authorization:
>    - Which routes require authentication.
>    - Whether task queries scope access to the authenticated user.
>    - Behavior for missing, invalid, or expired bearer tokens.
>    - Whether errors distinguish an inaccessible task from a nonexistent task.
>
> 6. Centralized error handling:
>    - How `ApiError`, async errors, Mongoose validation errors, duplicate-key errors, cast errors, and unknown errors are converted to responses.
>    - Whether stack traces or sensitive server details are returned.
>    - Any mismatch between the apparent error category and the actual response status/message.
>
> 7. Test coverage:
>    - Map existing tests in server/tests/api.test.js to the behaviors they verify.
>    - Identify important untested API and validation cases.
>    - If you run tests, state the exact command and actual result. If not, say tests were not run.
>
> Return the review in this structure:
>
> A. Scope and files inspected.
>
> B. Endpoint table:
>    - Method and path.
>    - Authentication requirement.
>    - Handler.
>    - Expected request/query.
>    - Success status and response shape.
>
> C. Validation and error-handling findings table:
>    - Claim or behavior.
>    - Verdict: Confirmed, Partially Confirmed, Incorrect, or Potential Edge Case.
>    - Source evidence with exact path, function, and line numbers when available.
>    - Actual behavior.
>    - Impact or consequence.
>    - Recommendation, if warranted.
>
> D. Request-to-response walkthrough for task creation, task update, and task deletion.
>
> E. Test coverage:
>    - Covered cases.
>    - Important gaps.
>    - Whether tests were run and the actual result.
>
> F. Overall assessment:
>    - What is implemented correctly.
>    - Most important discrepancies or edge cases.
>    - Recommended next steps ordered by priority.
>
> Be precise and neutral. Base every implementation claim on the repository. Do not invent test results, incidents, or API behavior.

## 3. Summary of Actual Code0 Output

Code0 returned an endpoint table, validation/error-handling findings, request-flow walkthroughs for create/update/delete, test-coverage notes, and an overall assessment. It correctly identified the seven API routes, their main methods and success responses, server-side auth/task validators, owner-scoped task reads/writes, and the broad existing test coverage.

Several edge-case conclusions need correction. The report said malformed JSON and oversized JSON produce 500 responses; the parser errors carry HTTP statuses 400 and 413, and the central handler preserves those statuses. It correctly reasoned that an empty PATCH passes the partial validator, but did not account for Mongoose's empty-update behavior: Mongoose performs a read/no-op and returns the existing matching document. The report also described the search limit as a validation limit, overstated title-length validation as XSS protection, and attributed localStorage access to `api.js`.

Code0 reported that tests were not run. Codex did not run tests during this verification either.

## 4. Technical Findings from Code0

The API inventory and the main data-flow descriptions match the source. The most consequential corrections are:

- Malformed JSON is returned as **400**, not 500. Oversized JSON is returned as **413**, not 500.
- `errorHandler()` preserves those parser statuses using `error.status`; for 4xx it passes through the parser's `error.message`.
- An empty PATCH body passes `validateTask(..., { partial: true })`. In the installed Mongoose version, an empty `findOneAndUpdate` update runs a find and returns the matched document; it does not write a change. The endpoint therefore returns 200 for an existing owned task and 404 if no owned task matches.
- The search query is sliced to 100 characters. Longer input is truncated, not rejected by validation.
- A title length limit bounds input size; it does not itself prevent XSS. React escapes text in the UI, while the API validator does not perform HTML sanitization.
- The token is read by `App.jsx` and passed to `api()`. `client/src/api.js` does not access localStorage.
- The app uses Helmet defaults, which include a default CSP in the installed Helmet version; it does not define a custom CSP.
- The Code0 coverage section says missing authorization headers are untested, but the suite explicitly tests a GET without a token and expects 401. Invalid/malformed token formats remain untested.

## 5. Independent Codex Verification

Codex followed each endpoint and edge case through Express configuration, route modules, middleware, controllers, validators, Mongoose, and the client helper. It also checked test assertions directly. For empty PATCH behavior, the validator and controller establish that `{}` reaches `findOneAndUpdate`; installed Mongoose 9 source shows that an empty update executes `_findOne()` and returns the existing match. The runtime check also confirmed that, in this Node.js environment, `Date.parse('2025-02-31')` normalizes the date rather than returning `NaN`.

No API tests or test suite were run as part of this review. These findings are source/runtime inspection, not a test pass claim.

## 6. Claim-by-Claim Verification

| # | Code0 claim | Verdict | Actual behavior and correction | Source evidence |
|---:|---|---|---|---|
| 1 | Registration validates name length 2–60. | **Confirmed** | Server trims name and enforces 2–60 characters. | [`validateRegistration()`](../../../server/src/validators/auth.js), [`register()`](../../../server/src/controllers/authController.js) |
| 2 | Registration validates email shape with a regex; no MX check. | **Confirmed** | The regex rejects obviously malformed forms; it does not verify mailbox existence or domain MX. | [`validateRegistration()`](../../../server/src/validators/auth.js) |
| 3 | Registration password length is 8–72. | **Confirmed** | The backend checks the value length; frontend min length is only a client-side convenience. | [`validateRegistration()`](../../../server/src/validators/auth.js), [`AuthPage`](../../../client/src/App.jsx) |
| 4 | Task title must be a string of 1–120 characters; this prevents XSS via long strings. | **Partially Correct** | Type and length checks are present. A length limit is not XSS sanitization or a general XSS defense. | [`validateTask()`](../../../server/src/validators/task.js) |
| 5 | Description max is 2,000 characters and limits abuse. | **Partially Correct** | The field length is capped. That bounds this value but does not alone prevent abuse; the JSON parser also caps whole bodies at 20 KB. | [`validateTask()`](../../../server/src/validators/task.js), [`app.js`](../../../server/src/app.js) |
| 6 | Priority must be Low, Medium, or High. | **Confirmed** | Custom validation checks the allowed values; the Mongoose schema also declares an enum. | [`validateTask()`](../../../server/src/validators/task.js), [`Task.js`](../../../server/src/models/Task.js) |
| 7 | Status must be Pending, In Progress, or Completed. | **Confirmed** | The task validator and Mongoose schema both use these allowed values. | [`validateTask()`](../../../server/src/validators/task.js), [`Task.js`](../../../server/src/models/Task.js) |
| 8 | Due date regex ensures ISO-compatible dates. | **Partially Correct** | It requires `YYYY-MM-DD` with optional `T...` suffix and then calls `Date.parse()`. This is not strict ISO/calendar validation. In this Node runtime, `2025-02-31` is normalized and accepted by `Date.parse()`. | [`validateTask()`](../../../server/src/validators/task.js); runtime check of Node `Date.parse` |
| 9 | Partial updates validate only provided fields. | **Confirmed** | With `partial: true`, title is checked only if present; all supplied recognized fields are validated. | [`validateTask()`](../../../server/src/validators/task.js), [`updateTask()`](../../../server/src/controllers/taskController.js) |
| 10 | Unknown task fields are silently ignored, preventing injection. | **Partially Correct** | The validator filters the result to `title`, `description`, `priority`, `status`, and `dueDate`; unknown keys are dropped. This is useful allowlisting/mass-assignment protection, not a general injection defense. The owner is separately assigned from `req.user.id`. | [`validateTask()`](../../../server/src/validators/task.js), [`createTask()`](../../../server/src/controllers/taskController.js) |
| 11 | Validation errors return 400 with field-specific messages. | **Confirmed with nuance** | Custom validators return `ApiError(400)` with an errors map; Mongoose validation errors map to 400 with their messages. Custom `ApiError` responses use a general message plus `errors` where supplied. | [`validators`](../../../server/src/validators/task.js), [`errorHandler()`](../../../server/src/middleware/errorHandler.js) |
| 12 | Duplicate email returns 409. | **Confirmed with qualification** | Duplicate-key error code 11000 maps to 409. This depends on the User email unique index existing in MongoDB; there is no explicit duplicate-email API test. The response can reveal account existence. | [`User.js`](../../../server/src/models/User.js), [`errorHandler()`](../../../server/src/middleware/errorHandler.js) |
| 13 | Malformed JSON results in 500. | **Incorrect** | Express/body-parser marks parse errors with `status: 400`. `errorHandler()` uses `error.status` and returns 400 with the parser message, not a generic 500. | [`app.js`](../../../server/src/app.js), [`errorHandler()`](../../../server/src/middleware/errorHandler.js) |
| 14 | Oversized JSON (>20 KB) results in 500. | **Incorrect** | The JSON parser’s body-size error carries status 413; `errorHandler()` preserves it and returns the parser message. | [`app.js`](../../../server/src/app.js), [`errorHandler()`](../../../server/src/middleware/errorHandler.js) |
| 15 | Empty PATCH passes validation and returns 200 unchanged. | **Confirmed** | The validator returns `{}`. Mongoose 9 treats an empty `findOneAndUpdate` update as a read/no-op and returns the existing matching document; the controller then responds 200. Missing/non-owned task still returns 404. No route test covers this. | [`validateTask()`](../../../server/src/validators/task.js), [`updateTask()`](../../../server/src/controllers/taskController.js), installed Mongoose `Query._findOneAndUpdate` behavior |
| 16 | Invalid ObjectId returns 400. | **Confirmed** | Mongoose cast errors are mapped to 400 with “The requested resource ID is invalid.” No invalid-ID test is present. | [`updateTask()`/`deleteTask()`](../../../server/src/controllers/taskController.js), [`errorHandler()`](../../../server/src/middleware/errorHandler.js) |
| 17 | Inaccessible and nonexistent tasks both return 404. | **Confirmed; current behavior is reasonable** | Update/delete filter by both `_id` and user ID, then return 404 if no match. This intentionally does not disclose whether another user owns the ID; returning 403 would reveal existence. | [`updateTask()` and `deleteTask()`](../../../server/src/controllers/taskController.js) |
| 18 | Token is stored in localStorage; `api.js` reads it; XSS could expose it. | **Partially Correct** | `App.jsx` reads/writes `taskflow-token` and passes it to the API helper. `api.js` only uses its `token` argument. Script execution in the same origin could read localStorage, but the report does not demonstrate an XSS injection in this app. | [`App.jsx`](../../../client/src/App.jsx), [`api()`](../../../client/src/api.js) |
| 19 | Logout clears localStorage but does not revoke JWT; auth limiter only covers `/api/auth`. | **Confirmed with scope detail** | Logout clears client token/state; there is no server logout endpoint. The limiter applies to requests under `/api/auth` (including `/me`), not just login attempts, and does not cover tasks. | [`App.jsx`](../../../client/src/App.jsx), [`authRoutes.js`](../../../server/src/routes/authRoutes.js), [`app.js`](../../../server/src/app.js) |
| 20 | Helmet and CORS are configured with defaults. | **Partially Correct** | `helmet()` uses package defaults. CORS is configured with a single `CLIENT_URL` origin or localhost fallback; this is not simply the same as “default CORS.” The Code0 line numbers are stale. | [`app.js`](../../../server/src/app.js) |

## 7. Endpoint and Response Reference

| Method and path | Authentication | Handler | Request/query | Success response |
|---|---|---|---|---|
| `POST /api/auth/register` | Public | `register` | `{ name, email, password }` | 201; `{ success, message, data: { user, token } }` |
| `POST /api/auth/login` | Public | `login` | `{ email, password }` | 200; `{ success, message, data: { user, token } }` |
| `GET /api/auth/me` | Bearer JWT | `currentUser` | No body | 200; `{ success, data: { user } }` |
| `GET /api/tasks` | Bearer JWT | `listTasks` | Optional `status`, `search` | 200; `{ success, data: { tasks } }` |
| `POST /api/tasks` | Bearer JWT | `createTask` | Task body; title required | 201; `{ success, message, data: { task } }` |
| `PATCH /api/tasks/:id` | Bearer JWT | `updateTask` | Partial task body | 200; `{ success, message, data: { task } }` |
| `DELETE /api/tasks/:id` | Bearer JWT | `deleteTask` | No body | 200; `{ success, message, data: { task: { id } } }` |

Routes are mounted by `app.js`; task routes apply `router.use(authenticate)`. There is no `PUT /api/tasks/:id` or `GET /api/tasks/:id` route. The task query accepts `All` as a status sentinel; an unsupported status returns 400. Search text is escaped for regex use and silently truncated to 100 characters.

## 8. Validation and Error-Handling Details

### Authentication input

`validateRegistration()` accepts only a valid object, trims/normalizes name and email, checks name length 2–60, applies an email-shape regex, and checks password length 8–72. `validateLogin()` requires nonempty email and password strings and normalizes email. Neither validation function performs email verification or password character-class checks.

### Task input

`validateTask()` treats null/non-object input as `{}`. On create it requires a title of 1–120 characters. Description may be up to 2,000 characters. Priority and status must match their enums. Due date must match a date-shaped regex and pass `Date.parse()`. Unknown keys are removed from the returned payload. On update, only provided allowed fields are validated; an empty object returns an empty update.

The date check is not a strict calendar validator: its regex allows any suffix after `T`, and `Date.parse()` can normalize impossible dates. A strict parser or round-trip validation would be needed if rejecting such dates is a requirement.

### Error status behavior

`errorHandler()` uses `error.statusCode || error.status || 500`. It returns a generic message for 5xx errors, but passes through the message for 4xx errors. It specifically maps duplicate key to 409, Mongoose `ValidationError` to 400, and Mongoose `CastError` to 400. Express JSON-parser errors carry status 400 for parse failure and 413 for oversized bodies, so they are not converted to 500 by this handler.

## 9. Request-to-Response Walkthroughs

### Task creation

1. `TaskModal` submits the form to `Dashboard.saveTask()`.
2. `saveTask()` calls `api('/tasks', { method: 'POST', body, token })`.
3. The API utility sends JSON and a bearer Authorization header when the token argument exists.
4. `express.json()` parses the body; `/api/tasks` is protected by `authenticate`.
5. `createTask()` validates fields, sets `user` from `req.user.id`, and calls `Task.create()`.
6. The controller returns 201 with the saved task; the client adds the returned task to React state.

### Task update

1. Status controls call `Dashboard.changeStatus()` with `{ status }`; the edit modal passes its form to `Dashboard.saveTask()`.
2. The client sends `PATCH /api/tasks/:id` with the bearer token.
3. `updateTask()` validates the supplied fields with `partial: true`, then updates only a document matching both `_id` and `req.user.id`.
4. An invalid ID maps to 400; no owned match maps to 404; a valid update returns 200 and the updated task.
5. The client replaces the updated task in local React state.

### Task deletion

1. `TaskRow` calls the dashboard delete handler after the user confirms.
2. The client sends `DELETE /api/tasks/:id` with the bearer token.
3. `deleteTask()` deletes only a row matching both task ID and authenticated user ID.
4. No matching owned task returns 404; a successful delete returns 200 with the task ID.
5. The client removes the deleted task from React state.

## 10. Test Coverage

| Behavior | Existing coverage |
|---|---|
| Registration returns 201, token, public profile | Yes, `server/tests/api.test.js:28–34` |
| Login with valid credentials returns 200/token | Yes, lines 35–40 |
| Invalid login credentials return 401 | Yes, lines 41–44 |
| Invalid registration fields and null body return 400 | Yes, lines 45–50 |
| Missing Authorization header returns 401 | Yes, lines 54–56; Code0 incorrectly listed no header as untested |
| Create/list/search/status filter | Yes, lines 57–63 |
| Owner update and delete | Yes, lines 64–72 |
| Cross-user list and update | Yes, lines 60–62 and 73–76 |
| Invalid title and null task body | Yes, lines 77–79 |

Important gaps include invalid/expired token cases, malformed JSON and oversized-body status behavior, invalid ObjectIds, empty PATCH, duplicate registration, invalid status and due dates, cross-user delete, and rate-limit exhaustion. Code0 said missing/invalid bearer behavior was untested; missing-header behavior is tested, while invalid/malformed tokens are not.

**Tests were not run** during this review. The statements above describe test source only, not runtime results.

## 11. Code0 Contribution and Independent Verification

Code0 supplied the initial endpoint inventory, validation summary, and create/update/delete walkthroughs. It identified several useful edge-case areas. Codex independently checked the route declarations, validator behavior, status propagation, owner predicates, and test assertions. That comparison corrected the parser-status claims and the localStorage attribution, and added details about empty PATCH, search truncation, date parsing, and title-length/XSS claims.

Code0 did not implement application changes. Codex did not modify application source or execute the test suite during this review.

## 12. Learning Outcomes

- A REST endpoint’s actual contract is defined by the mounted route, middleware, controller, validator, and response—not just by its UI form.
- Client-side constraints are useful but do not replace server-side validation.
- HTTP parser errors can carry their own 400/413 status; centralized middleware must preserve or intentionally remap those statuses.
- PATCH semantics need an explicit policy for empty updates. Here, an empty allowed update becomes a read/no-op for a matching document.
- Regex shape plus `Date.parse()` is weaker than strict calendar-date validation.
- Allowlisting task fields limits mass assignment but is not a general injection defense.
- Owner-scoped queries are the authorization control; returning 404 for both missing and non-owned records avoids disclosing resource existence.
- Tests should cover edge behavior that source inspection can reveal, including parser errors, invalid IDs, empty PATCH, and invalid/expired tokens.

## 13. Evidence and Screenshots

Add authentic screenshots under `docs/code0-evidence/activity-3/screenshots/`.

| Evidence | Relative path | Status |
|---|---|---|
| Activity 3 Code0 prompt | `screenshots/code0-prompt.png` | Missing; capture the prompt actually submitted. |
| Code0 API/validation review | `screenshots/code0-api-validation-output.png` | Missing; capture the response reviewed here. |
| Codex independent verification | `screenshots/codex-verification.png` | Missing; capture the source-based fact-check. |
| Routes and response contracts | `screenshots/source-api-routes.png` | Missing; capture route modules and controller responses. |
| Validators and parser errors | `screenshots/source-validation-errors.png` | Missing; capture task validator, app JSON parser, and error handler. |
| API tests | `screenshots/source-api-tests.png` | Missing; capture test cases and assertions. |
