# Activity 2 — TaskFlow Authentication and Security Audit

## 1. Activity Overview

**Objective:** Trace TaskFlow authentication from the React forms through Express, JWT verification, bcrypt password handling, and protected task operations. Identify confirmed security behavior, conditional risks, and relevant test gaps.

**Tools:** Code0 produced the initial source analysis. Codex independently checked its claims against the checked-in implementation.

**Technology:** React + Vite, Node.js, Express, MongoDB + Mongoose, JWT, `bcryptjs`, Jest, Supertest, and `mongodb-memory-server`.

**Scope:** Registration, login, password storage, token creation and validation, localStorage, bearer headers, logout, protected API routes, task ownership, Express security middleware, error handling, and authentication test coverage.

This was an investigation-only activity. No application source files were modified as part of the audit or this document.

## 2. Original Code0 Prompt

The following is the prompt provided for Activity 2:

> You are reviewing the existing TaskFlow application for Activity 2 of a Frigga Software Developer Intern assessment.
>
> Activity title: Authentication and Security Audit
>
> Analyze the actual repository source code. This is a read-only investigation:
> - Do not modify, create, delete, or format any files.
> - Do not implement recommendations.
> - Do not claim that a security issue is exploitable unless the source supports that conclusion.
> - Do not assume MongoDB Atlas is reachable or that any credentials/configuration are valid.
> - Never print, repeat, or infer values from .env files, database URIs, JWT secrets, tokens, or credentials.
> - Distinguish confirmed implementation behavior, potential risks, and recommendations.
>
> TaskFlow uses React + Vite, Node.js, Express, MongoDB + Mongoose, JWT authentication, bcryptjs, Jest, and Supertest.
>
> Inspect the relevant source files, including:
> - client/src/App.jsx
> - client/src/api.js
> - server/src/app.js
> - server/src/server.js
> - server/src/config/loadEnv.js
> - server/src/controllers/authController.js
> - server/src/middleware/auth.js
> - server/src/models/User.js
> - server/src/utils/token.js
> - server/src/validators/auth.js
> - server/src/routes/authRoutes.js
> - server/src/routes/taskRoutes.js
> - server/src/controllers/taskController.js
> - server/src/middleware/errorHandler.js
> - server/tests/api.test.js
> - package.json, server/package.json, and client/package.json
>
> Independently trace and assess these areas:
> 1. Registration and login from the React form through the API helper, Express routes, controller, validator, model, and response.
> 2. Password storage and verification:
>    - Where hashing occurs.
>    - Hash algorithm and configured cost/work factor, if determinable from source.
>    - How login obtains and compares the stored hash.
>    - Whether password hashes are exposed by ordinary queries or API responses.
>    - Any relevant password-length or input-handling limits.
> 3. JWT creation and verification:
>    - Claims included in the token.
>    - Expiration behavior and configuration.
>    - Where verification occurs.
>    - Handling of missing, malformed, invalid, or expired bearer tokens.
>    - Whether tokens can be revoked or invalidated server-side.
> 4. Frontend token handling:
>    - Whether and where the token is persisted.
>    - How the current user is restored on page load.
>    - How Authorization headers are constructed.
>    - What logout does and does not do.
>    - Security implications of the actual storage choice.
> 5. Protected route behavior:
>    - React route guards versus API route protection.
>    - Which routes use authentication middleware.
>    - Whether task authorization scopes queries to the authenticated user.
> 6. Authentication and related security controls:
>    - Rate-limiter scope and limits.
>    - CORS configuration.
>    - Helmet and JSON body-size configuration.
>    - Error messages and whether they reveal sensitive implementation details.
>    - Any other directly relevant controls visible in the source.
> 7. Security risks and missing controls:
>    - Identify the preconditions and likely impact for each risk.
>    - Distinguish confirmed behavior from a theoretical concern.
>    - Do not label a control absent unless you checked the relevant source.
>    - Do not recommend disabling authentication, weakening validation, or exposing secrets.
> 8. Existing test coverage:
>    - Summarize which authentication/security behaviors are tested in server/tests/api.test.js.
>    - Identify important untested cases, such as missing/invalid/expired tokens or logout/revocation behavior, only if those cases are in fact absent.
>    - Do not claim tests pass unless you execute them; this request is a source review, not permission to change code.
>
> Return the analysis in this structure:
>
> A. Scope and files inspected.
>
> B. Authentication flow
> - Registration.
> - Login.
> - Protected request.
> - Logout.
>
> C. Findings table with columns:
> - Finding / claim.
> - Verdict: Confirmed, Partially Confirmed, Incorrect, or Potential Risk.
> - Source evidence: exact file path, function, and line numbers when available.
> - Explanation and security impact.
> - Severity with brief rationale (or “Informational”).
> - Recommendation, if warranted.
>
> D. Test coverage
> - Behaviors covered by existing tests.
> - Important gaps.
> - Clearly state whether tests were run.
>
> E. Overall assessment
> - What is implemented correctly.
> - Highest-priority risks or limitations.
> - Recommended next steps, ordered by priority.
>
> Be precise and balanced. Base every implementation claim on the repository. Do not invent Code0 interactions, test results, incidents, or vulnerabilities.

## 3. Summary of Actual Code0 Output

Code0 returned an authentication/security review organized as an authentication-flow walkthrough, a 20-item findings table, test-coverage notes, and an overall assessment. It reported that:

- Registration validates name, email, and password, hashes passwords with `bcryptjs`, and returns a JWT with a public user profile.
- Login explicitly selects the normally hidden password hash, compares it, and returns a JWT.
- JWTs use a `sub` claim and have a seven-day default expiry; the middleware verifies the token and loads the user.
- The frontend stores the JWT in localStorage and clears it on logout; there is no server-side logout or token revocation endpoint.
- Task APIs require authentication and controller queries scope task data to the current user.
- Helmet, configured-origin CORS, an auth-route limiter, and a 20 KB JSON limit are present.
- Existing tests cover registration/login, invalid credentials, missing task authorization, task CRUD, and some cross-user behavior. Code0 did not run the tests.

That summary reflects the response supplied for review. The table below separates confirmed source facts from qualifications, inaccuracies, and risk judgments that Code0 overstated or did not identify.

## 4. Technical Findings from Code0

Code0’s main source-based findings were substantially accurate: bcrypt hashing and comparison, hidden password selection, JWT subject and expiry, bearer authentication, task ownership predicates, security middleware, and the broad test inventory are present in the code.

The audit also made several statements that need qualification:

- The seven-day expiry is a **default**, not a fixed duration; `JWT_EXPIRES_IN` can override it.
- Logout removes the current client’s stored token but does not revoke a copy already issued. That copy is valid only until its expiry, not indefinitely.
- The `api.js` helper does not read localStorage; `App.jsx` reads the token and passes it into `api()`.
- The test suite does test a request with no Authorization header, so that specific “missing header” gap is not present. It does not test malformed schemes or expired/invalid JWTs.
- Some source line references in the Code0 response do not match the current checked-in files. Correct references are given below.
- Code0 did not identify that `authenticate` converts errors from the database user lookup into a 401 session-expired response.
- Code0 recommends adding a CSP, but the app uses Helmet’s default middleware; the installed Helmet default includes a Content-Security-Policy header. The app does not configure a custom policy.

## 5. Independent Codex Verification

Codex traced each behavior through the current source, checked the tests, and compared Code0’s citations with the actual line positions. No tests were run during this verification; the test coverage statements below were checked by reading `server/tests/api.test.js`.

| # | Code0 finding | Codex verdict | Actual implementation and discrepancy | Source references |
|---:|---|---|---|---|
| 1 | Registration validates name length 2–60. | **Confirmed** | `validateRegistration()` trims the name and enforces 2–60 characters. | [`validateRegistration()`](../../../server/src/validators/auth.js), [`register()`](../../../server/src/controllers/authController.js) |
| 2 | Registration validates email with a regex; no MX validation. | **Confirmed** | A basic address-shape regex is used; no DNS/MX or email-verification check exists. “No MX check” is a source observation, not a defect by itself. | [`validateRegistration()`](../../../server/src/validators/auth.js) |
| 3 | Password length must be 8–72. | **Confirmed** | The backend checks JavaScript string length in that range. The form enforces a minimum on registration; the backend also enforces the maximum. | [`validateRegistration()`](../../../server/src/validators/auth.js), [`AuthPage`](../../../client/src/App.jsx) |
| 4 | Passwords use bcrypt cost 12; this is a “standard modern recommendation.” | **Partially Correct** | The code uses `bcryptjs` and passes cost 12 to `bcrypt.hash`. The normative “standard recommendation” claim is not established by this repository and should not be stated as a source fact. | [`hashPassword()`](../../../server/src/models/User.js) |
| 5 | Login compares the submitted password to the bcrypt hash. | **Confirmed** | `login()` selects `+password`, then calls `comparePassword()`, which uses `bcrypt.compare`. | [`login()`](../../../server/src/controllers/authController.js), [`comparePassword()`](../../../server/src/models/User.js) |
| 6 | Hashes are hidden from ordinary queries and API responses. | **Partially Correct** | `select: false` excludes the hash by default, and the login response manually returns only public fields. Login deliberately selects the hash for comparison, so `select: false` is not an absolute prohibition on selecting it. The registration test checks that the response has no `password` property. | [`User` schema](../../../server/src/models/User.js), [`authController.js`](../../../server/src/controllers/authController.js), [`api.test.js`](../../../server/tests/api.test.js) |
| 7 | JWT uses `sub: userId`. | **Confirmed** | `createToken()` signs a `sub` claim, and `authenticate()` uses `payload.sub` to find the user. | [`createToken()`](../../../server/src/utils/token.js), [`authenticate()`](../../../server/src/middleware/auth.js) |
| 8 | JWT expires in seven days. | **Partially Correct** | Seven days is the fallback. `JWT_EXPIRES_IN` can change it, so the effective runtime duration depends on configuration. | [`createToken()`](../../../server/src/utils/token.js) |
| 9 | Missing/non-Bearer authorization returns 401. | **Confirmed** | Missing header, wrong scheme, and an empty second field produce 401. The tests cover the missing-header case. | [`authenticate()`](../../../server/src/middleware/auth.js), [`requires a valid bearer token`](../../../server/tests/api.test.js) |
| 10 | Invalid, tampered, or expired JWTs return 401. | **Partially Correct** | `jwt.verify()` failures are converted to 401. However, the same `try` block also wraps `User.findById()`, so database/network errors during that lookup are incorrectly reported as an expired session. The parser also ignores extra space-separated header fields after the second token field. | [`authenticate()`](../../../server/src/middleware/auth.js) |
| 11 | There is no server-side token revocation; logout leaves the JWT valid. | **Confirmed, with severity correction** | There is no logout API, token blacklist, or revocation check. Clearing localStorage affects the current client state; an already copied, unexpired JWT remains acceptable to `jwt.verify()`. The default lifetime is seven days but is configurable. “Indefinitely” and “High” are overstated without a threat model; the concrete risk is use of a stolen/copied token until expiry. | [`tokenStore` and `logout`](../../../client/src/App.jsx), [`createToken()`](../../../server/src/utils/token.js), [`authenticate()`](../../../server/src/middleware/auth.js), [`authRoutes.js`](../../../server/src/routes/authRoutes.js) |
| 12 | Task controllers scope data to the authenticated user. | **Confirmed** | List includes the owner ID; update and delete match both task ID and owner ID. Tests cover cross-user listing and a cross-user update returning 404; they do not separately test cross-user deletion. | [`listTasks()`, `updateTask()`, `deleteTask()`](../../../server/src/controllers/taskController.js), [`api.test.js`](../../../server/tests/api.test.js) |
| 13 | CORS uses `CLIENT_URL` or localhost. | **Confirmed** | The origin is `process.env.CLIENT_URL || 'http://localhost:5173'`. The Code0 line citation is stale: the current CORS declaration is line 11 of `app.js`. | [`app.js`](../../../server/src/app.js) |
| 14 | Helmet is enabled with defaults. | **Confirmed** | `app.use(helmet())` uses the package defaults. The installed Helmet README documents a default CSP; Code0’s suggestion to add CSP should instead say to review/customize the existing policy if needed. | [`app.js`](../../../server/src/app.js), installed Helmet package documentation |
| 15 | A 100-per-15-minute limiter protects `/api/auth`; task routes are not limited by it. | **Confirmed with wording correction** | The limiter is mounted before all `/api/auth` routes, including `/me`; it limits requests in that namespace, not only login attempts. No equivalent limiter is mounted on `/api/tasks`. | [`app.js`](../../../server/src/app.js), [`authRoutes.js`](../../../server/src/routes/authRoutes.js) |
| 16 | JSON bodies are limited to 20 KB. | **Confirmed** | Express JSON parsing is configured with `limit: '20kb'`. The Code0 line number is stale; the current declaration is line 12 of `app.js`. | [`app.js`](../../../server/src/app.js) |
| 17 | Error responses do not expose hashes, database internals, or stack traces. | **Partially Correct** | The handler does not serialize stack traces and returns a generic message for 5xx errors. It does return intentional 4xx messages and validation details. This is not proof that every possible client error is fully sanitized, and `authenticate()` currently masks database lookup failures as 401. | [`errorHandler()`](../../../server/src/middleware/errorHandler.js), [`authenticate()`](../../../server/src/middleware/auth.js) |
| 18 | Duplicate registration email returns 409. | **Confirmed with qualification** | Duplicate-key error code 11000 maps to 409 with an email-specific message. This depends on the User email unique index existing in MongoDB. The response also reveals whether an address is registered (account enumeration); whether to change that is a product/privacy decision. | [`User` schema](../../../server/src/models/User.js), [`errorHandler()`](../../../server/src/middleware/errorHandler.js) |
| 19 | The JWT is stored in localStorage and has XSS exposure. | **Partially Correct** | `App.jsx` reads/writes localStorage and passes the token to `api()`. `api.js` does **not** read localStorage itself; it only adds a token supplied by its caller. Script execution in the app origin could read the stored token, but this audit did not identify a demonstrated XSS injection sink. | [`tokenStore`](../../../client/src/App.jsx), [`api()`](../../../client/src/api.js) |
| 20 | Logout clears localStorage but does not revoke the server-side JWT. | **Confirmed with severity correction** | The current tab clears the token and React auth state. There is no server logout/revocation endpoint. Other open tabs can retain the token in in-memory React state because the app does not listen for the `storage` event; other devices have independent localStorage. A copied token remains usable only until configured expiry. “Medium” is a contextual risk rating, not a code fact. | [`logout()`](../../../client/src/App.jsx), [`authenticate()`](../../../server/src/middleware/auth.js), [`authRoutes.js`](../../../server/src/routes/authRoutes.js) |

## 6. Important Corrections and Additional Findings

### Source citations in the Code0 response

Several line references in the pasted output do not match the current source. For example, CORS is `server/src/app.js:11`, Helmet is line 10, JSON parsing is line 12, and rate limiting is line 13. The auth controller’s registration handler is lines 5–8 and login is lines 10–14. The logout function is `client/src/App.jsx:16`; the shared API helper’s Authorization header is `client/src/api.js:6`. Prefer the function/file links in this document over the pasted line numbers.

### Database lookup errors are mislabeled as expired tokens

In `authenticate()`, both `jwt.verify()` and `await User.findById(payload.sub)` are inside the same `try`. The `catch` converts every non-`ApiError` into a 401 “session has expired” error. If MongoDB is unavailable during the user lookup, the client receives an authentication failure instead of an operational/server error. This is a confirmed error-classification/reliability issue, not a token bypass. It merits a separate fix review and test; no source change was made here.

### Authorization header parsing is permissive about trailing fields

The middleware destructures only the first two values from `.split(' ')`. A header such as `Bearer <valid-token> extra-text` still supplies the valid second field and the extra field is ignored. The signature is still verified, so this does not by itself bypass authentication, but strict parsing would make malformed-header behavior explicit. Tests currently cover no header, not this case.

### Logout risk is bounded by token expiry

Logout is client-side only: it clears the current tab’s stored token and React state. It does not invalidate a token already copied elsewhere. Such a token remains verifiable until `exp`; seven days is the default and `JWT_EXPIRES_IN` can override it. Therefore, avoid saying that a session persists “indefinitely” after logout. Server-side revocation or shorter-lived access tokens are optional design choices if the deployment requires immediate invalidation, not proof that the current basic assessment implementation is broken.

### CSP and CSRF recommendations need context

The app calls `helmet()` without options. The installed Helmet package includes a default CSP, although TaskFlow does not define a custom policy. A precise recommendation is to review that default against the deployed frontend and any external resources, then configure a tailored policy if needed—not to claim CSP is entirely absent.

TaskFlow uses a bearer token explicitly attached in an Authorization header; the browser does not automatically attach this localStorage token to cross-site form submissions. Classic cookie-based CSRF protection is therefore not directly applicable to the current auth mechanism. If authentication moves to cookies, CSRF and cookie attributes such as `SameSite`, `Secure`, and `HttpOnly` need a fresh design review.

### CORS and rate-limit wording

CORS is set to one configured origin string, with localhost as fallback. If misconfigured to `*`, it can allow cross-origin reads for responses, but CORS is not an authorization control and does not itself supply a bearer token. The rate limiter is a request limiter on all `/api/auth` endpoints, not a login-attempt-only counter. The application does not configure a proxy trust policy; deployments behind a reverse proxy should validate that the limiter sees the intended client IP.

### Duplicate-email response and account enumeration

The generic-looking duplicate-key response says an account with the email already exists. This is operationally helpful but allows a caller to test whether an email is registered. Document the tradeoff; do not describe the message as fully non-sensitive without considering account-enumeration risk.

## 7. Test Coverage Review

Code0 correctly stated that it did not run tests. Codex also did not run tests for this source review.

| Behavior | Present in `server/tests/api.test.js`? | Actual coverage |
|---|---|---|
| Registration returns token/public user without password | Yes | `registers a new user...`, lines 28–34 |
| Login with valid credentials | Yes | Lines 35–40 |
| Invalid credentials return 401 | Yes | Lines 41–44 |
| Invalid registration input | Yes | Lines 45–50 |
| Missing Authorization header | **Yes** | `GET /api/tasks` without a token returns 401, lines 54–56. Code0 incorrectly listed “no header” as untested. |
| Invalid scheme, malformed bearer header, tampered token, expired token | No | No test covers these token/header variants. |
| Protected route cross-user listing | Yes | Search/list result for the second user is empty, line 62. |
| Cross-user update | Yes | Returns 404, lines 73–76. |
| Cross-user deletion | No | The delete test only uses the owner’s token, lines 64–72. |
| Logout and server-side revocation | No | Logout exists only in the client; there is no logout API or revocation feature to exercise. |
| Rate-limit exhaustion | No | No test sends enough requests to hit the configured limit. |

Code0’s note that tests use “controlled time” for expired-token testing is incorrect: the suite uses `mongodb-memory-server` but does not mock time or issue an expired token. The suite does already test one token-based cross-user isolation path, so a general “wrong user” test gap should be stated more precisely (for example, cross-user deletion is not separately tested).

## 8. Relevant Source References

- Client auth state and logout: [`client/src/App.jsx`](../../../client/src/App.jsx) (`tokenStore`, `App`, `AuthPage`, `logout`).
- API URL, JSON body, bearer header: [`client/src/api.js`](../../../client/src/api.js) (`api`).
- Auth endpoints and controller: [`authRoutes.js`](../../../server/src/routes/authRoutes.js), [`authController.js`](../../../server/src/controllers/authController.js) (`register`, `login`, `currentUser`).
- Input rules: [`validators/auth.js`](../../../server/src/validators/auth.js) (`validateRegistration`, `validateLogin`).
- Password schema/hashing/comparison: [`models/User.js`](../../../server/src/models/User.js) (`hashPassword`, `comparePassword`).
- JWT signing and verification: [`utils/token.js`](../../../server/src/utils/token.js) (`createToken`), [`middleware/auth.js`](../../../server/src/middleware/auth.js) (`authenticate`).
- Task protection and ownership: [`routes/taskRoutes.js`](../../../server/src/routes/taskRoutes.js), [`controllers/taskController.js`](../../../server/src/controllers/taskController.js).
- Middleware configuration and error mapping: [`app.js`](../../../server/src/app.js), [`middleware/errorHandler.js`](../../../server/src/middleware/errorHandler.js).
- Tests: [`server/tests/api.test.js`](../../../server/tests/api.test.js).

## 9. Code0 Contribution

Code0 provided the initial broad walkthrough of registration, login, token handling, task ownership, middleware, and test coverage. Its response also surfaced token revocation and localStorage as security topics worth discussing. Code0 did not implement code changes; this was an analysis-only activity.

## 10. Independent Verification Process

Codex inspected the current implementation and checked each Code0 claim against its function and data flow. The review compared the report’s source line references with current file lines, traced the bearer token through the client and middleware, read the test cases directly, and distinguished source-confirmed behavior from threat-model-dependent severity and recommendations. No tests were executed and no source files were changed during this verification.

## 11. Learning Outcomes

- Password security has two separate steps: storing a slow hash and selecting/comparing it only during login.
- A JWT signature and expiry protect token integrity and lifetime, but a stateless token is not automatically revoked when a browser deletes its copy.
- localStorage makes SPA bearer-token handling simple, but script execution in the origin can access the token; that risk should be stated conditionally rather than as proof of an existing XSS bug.
- UI route guards improve navigation; API middleware is the actual server boundary.
- Authentication identifies a user, while owner-scoped database predicates enforce task-level authorization.
- Middleware scope matters: the auth limiter does not throttle task routes, and CORS is not an authorization system.
- Error handling should distinguish token failures from database outages; otherwise clients and operators receive misleading diagnostics.
- Tests should cover both expected auth failures and their exact boundary cases. Here, missing authorization is covered, while malformed and expired tokens are not.

## 12. Evidence and Screenshots

Place authentic screenshots under `docs/code0-evidence/activity-2/screenshots/`.

| Evidence | Relative path | Status |
|---|---|---|
| Activity 2 prompt in Code0 | `screenshots/code0-prompt.png` | Missing; capture the actual prompt submitted. |
| Code0 authentication/security response | `screenshots/code0-auth-security-output.png` | Missing; capture the response reviewed in this document. |
| Codex source verification | `screenshots/codex-verification.png` | Missing; capture the independent verification conversation. |
| Password/JWT implementation | `screenshots/source-password-jwt.png` | Missing; capture User hashing, token creation, and auth middleware. |
| Token storage and logout | `screenshots/source-client-token-logout.png` | Missing; capture the relevant App.jsx and api.js source. |
| Test coverage | `screenshots/source-auth-tests.png` | Missing; capture the authentication and protected-route tests. |
