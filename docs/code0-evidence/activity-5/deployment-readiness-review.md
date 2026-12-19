# Activity 5 — Deployment Readiness and Configuration Review

## 1. Activity Overview

**Objective:** Check TaskFlow's run/build configuration, environment variable handling, frontend/API compatibility, MongoDB startup requirements, repository hygiene, and deployment prerequisites.

**Tools:** Code0 provided an initial deployment review. Codex independently checked the available Code0 response against current repository files.

**Technology:** React + Vite, Node.js, Express, MongoDB + Mongoose, JWT, bcryptjs, npm workspaces, Jest, and Supertest.

**Scope:** README, root and workspace package manifests, Vite config, frontend API utility, backend startup/configuration/app, environment templates, `.gitignore`, and the supplied Code0 output. Actual `.env` values were not read. This was a read-only review; application source was not modified. No build, tests, database connection, install, or deployment was run as part of this verification.

## 2. Original Code0 Prompt

> You are reviewing the existing TaskFlow application for Activity 5 of a Frigga Software Developer Intern assessment.
>
> Activity title: Deployment Readiness and Configuration Review
>
> Analyze the actual repository source code and configuration. This is a read-only investigation:
> - Do not modify, create, delete, or format files.
> - Do not deploy the application or publish it.
> - Do not assume external services or cloud configuration exist unless verified.
> - Never print, repeat, or infer values from .env files. You may inspect environment variable names and example files, but redact all assigned values that could be secrets.
> - Distinguish configuration confirmed in the repository from deployment setup that cannot be verified locally.
> - Do not claim tests, builds, database connectivity, or deployment succeeded unless you actually run and verify them.
> - Cite findings with accurate file paths and line references.
>
> Inspect the relevant files, including:
> - README.md
> - .gitignore
> - package.json
> - client/package.json
> - client/vite.config.js
> - client/.env.example
> - server/package.json
> - server/src/server.js
> - server/src/config/loadEnv.js
> - server/src/config/db.js
> - server/src/app.js
> - server/.env.example
> - relevant frontend API configuration and backend CORS configuration
> - Git branch, remotes, and tracked files if available, without exposing credentials embedded in remote URLs
>
> Review these areas:
>
> 1. Build and run commands
>    - Root and workspace scripts.
>    - Frontend production build command.
>    - Backend start and development commands.
>    - Test command and what it actually runs.
>    - Whether installation instructions match package/workspace structure.
>
> 2. Environment configuration
>    - Required and optional environment variable names.
>    - How the backend locates server/.env.
>    - Frontend Vite variable naming and API base URL fallback.
>    - Whether example files use placeholders only.
>    - Avoid reading or displaying actual .env values.
>
> 3. Frontend/backend deployment compatibility
>    - API URL configuration for local and deployed environments.
>    - CORS origin behavior and production configuration requirements.
>    - Any assumptions about same-origin hosting, ports, or HTTPS.
>    - Whether the project config serves the built frontend from Express (verify, do not assume).
>
> 4. MongoDB and backend startup
>    - Whether server startup waits for MongoDB.
>    - Atlas URI and IP allowlist requirements that remain manual.
>    - Health endpoint behavior and whether it checks database readiness.
>    - Port binding and host configuration.
>    - Shutdown behavior and operational limitations.
>
> 5. Repository and release hygiene
>    - Whether .env files, node_modules, build/dist, logs, and temporary files are ignored.
>    - Whether environment examples are safe and complete.
>    - Whether README deployment/setup notes are accurate.
>    - Whether repository remotes are configured; redact any URL credentials or tokens.
>
> 6. Deployment blockers and recommendations
>    - List only blockers supported by repository evidence.
>    - Separate required deployment configuration from optional hardening.
>    - Give a concise deployment checklist suitable for this small assessment project.
>
> Finish with:
> - A deployment-readiness verdict: Ready / Ready with manual configuration / Not ready.
> - A table of confirmed settings, missing settings, and external manual steps.
> - Exact commands and results if you execute any checks.
> - A list of files inspected.
>
> Do not change any files, install dependencies, or deploy the application.

## 3. Code0 Output Reviewed

The supplied output covers setup/build commands, environment variables, frontend/API configuration, and the start of MongoDB and health-check behavior. The attachment ends in the middle of the Atlas network-access discussion. Its later sections (repository hygiene, deployment blockers/checklist, complete files-inspected list, and final readiness verdict) are not present in the supplied text, so this document does not infer what Code0 may have said there.

## 4. Claim-by-Claim Fact Check

| # | Code0 claim | Verdict | Actual repository behavior / correction | Source evidence |
|---:|---|---|---|---|
| 1 | Root `npm install` is correct because the root declares `client` and `server` workspaces. | **Correct with nuance** | Running `npm install` from the root is the documented workspace install. npm may hoist dependencies into the root `node_modules`; it is not accurate to promise that packages are physically installed under each workspace's own `node_modules`. | [root `package.json`](../../../package.json#L4) |
| 2 | Frontend build uses `vite build` and produces `client/dist`; the Vite dev server uses port 5173. | **Correct** | The client manifest defines `build: vite build`; the Vite config sets dev port 5173. The root `.gitignore` excludes `dist/`. These are configured facts, not a report that a build was run. | [client `package.json`](../../../client/package.json#L1), [`vite.config.js`](../../../client/vite.config.js#L1), [`.gitignore`](../../../.gitignore#L1) |
| 3 | Backend `start`/`dev` scripts run `src/server.js`; root `dev` runs both workspaces with concurrently. | **Correct** | The scripts match those descriptions. The assessment output's statement that commands “would” exit with status 0 is not an observed command result. | [root `package.json`](../../../package.json#L6), [server `package.json`](../../../server/package.json#L6) |
| 4 | `npm test -w server` runs Jest with `mongodb-memory-server`; tests were not run. | **Correct** | Root `test` delegates to `npm test -w server`; server runs Jest in-band. The test setup starts `MongoMemoryServer`, connects Mongoose to it, and stops it after the suite. No test result is claimed here. The memory server starts a local `mongod` process; calling it an “in-process replica” would be inaccurate. | [root `package.json`](../../../package.json#L9), [server `package.json`](../../../server/package.json#L6), [`api.test.js`](../../../server/tests/api.test.js#L11) |
| 5 | `PORT` default is 5000 and is configured in `app.js:9`. | **Partially Correct** | The default is indeed 5000, but `port` is read in `server/src/server.js:4`; `server/src/app.js` does not configure the listener port. | [`server.js`](../../../server/src/server.js#L4) |
| 6 | `MONGODB_URI` and `JWT_SECRET` are required; JWT expiry defaults to 7d; `CLIENT_URL` falls back to localhost. | **Correct** | Startup checks for `MONGODB_URI` and a nonempty, non-placeholder `JWT_SECRET`. The token utility defaults `JWT_EXPIRES_IN` to `7d`; CORS uses `CLIENT_URL` or `http://localhost:5173`. | [`server.js`](../../../server/src/server.js#L4), [`createToken()`](../../../server/src/utils/token.js#L2), [`app.js`](../../../server/src/app.js#L10) |
| 7 | `NODE_ENV` is used implicitly by `server.js`. | **Incorrect** | The provided source does not read `NODE_ENV`; it is listed in the environment example but has no observed behavior in the reviewed backend. Do not document it as an active setting unless code is added that uses it. | [`server.js`](../../../server/src/server.js), [server `.env.example`](../../../server/.env.example#L1) |
| 8 | Backend loads `server/.env`; Vite reads client environment variables; examples contain no secrets. | **Correct with qualification** | `loadEnv.js` resolves the `.env` path relative to the config module, so it loads `server/.env` regardless of working directory. Vite exposes client variables using the `VITE_` prefix. The supplied example values are configuration examples/placeholders, not private credentials. | [`loadEnv.js`](../../../server/src/config/loadEnv.js#L1), [client `.env.example`](../../../client/.env.example#L1), [server `.env.example`](../../../server/.env.example#L1) |
| 9 | Frontend API calls use `fetch('/api/...')` and target the frontend origin; production must replace that with the API origin. | **Incorrect** | `client/src/api.js` constructs an absolute base URL from `VITE_API_URL`, defaulting to `http://localhost:5000/api`, then appends the endpoint path. Production needs `VITE_API_URL` set to the deployed API base URL (including `/api`) when it differs from that fallback. | [`api()`](../../../client/src/api.js#L1) |
| 10 | CORS allows the configured frontend origin; deployment requires `CLIENT_URL` to match it. | **Correct with nuance** | Express CORS is configured with one origin value or the localhost default. For a browser-hosted frontend on another origin, configure the correct frontend origin. CORS controls browser access to responses; it is not authentication or a firewall for other HTTP clients. HTTPS is not enforced by this application code and should be provided by the hosting/reverse-proxy setup. | [`app.js`](../../../server/src/app.js#L10) |
| 11 | The frontend and backend are separate; Express does not serve the built client bundle. | **Correct** | `app.js` mounts API middleware and route handlers only; the Vite build is a separate client artifact. No static middleware for `client/dist` is configured. | [`app.js`](../../../server/src/app.js#L1), [Vite config](../../../client/vite.config.js#L1) |
| 12 | Server waits for MongoDB before listening and exits on initial connection failure. | **Correct** | `server.js` awaits `connectDB()` before calling `app.listen()` and exits with status 1 if the connection attempt fails. Mongoose uses a 10-second server-selection timeout. This proves startup sequencing in code, not a successful Atlas connection. | [`server.js`](../../../server/src/server.js#L9), [`connectDB()`](../../../server/src/config/db.js#L2) |
| 13 | `/api/health` does not query MongoDB; startup failure leaves a running but unreachable server. | **Partially Correct** | The health handler does not check MongoDB. But an **initial** connection failure is caught by `server.js` and terminates the process, so in that case the server is not alive. If MongoDB becomes unavailable after the server starts, the health route can still return success because it checks no database state. | [`app.js`](../../../server/src/app.js#L14), [`server.js`](../../../server/src/server.js#L9) |
| 14 | Default `app.listen(port)` binds without an explicit host. | **Correct with runtime qualification** | No host argument is provided. Node binds to the unspecified address; the precise address behavior can vary with platform/IP configuration. Avoid presenting this as a repository-configured public binding guarantee. | [`server.js`](../../../server/src/server.js#L11) |
| 15 | The test database is MongoMemoryServer and production connects to Atlas. | **Partially Correct** | Tests use MongoMemoryServer. The production connection target is whatever `MONGODB_URI` specifies; the code does not force Atlas, even though README setup describes Atlas as an option. No external Atlas cluster, database user, IP allowlist, or live connection was verified in this review. | [`api.test.js`](../../../server/tests/api.test.js#L11), [`connectDB()`](../../../server/src/config/db.js#L2), [README setup](../../../README.md#L63) |
| 16 | Code0's command summary reports checks such as install/build/server start. | **Not Verified** | The attached text lists several hypothetical (“would run”) commands and says there was no captured `npm install` output. It explicitly says tests were not executed. There are no trustworthy build, test, startup, or MongoDB connection results in the supplied response. | Supplied Activity 5 Code0 output; no runtime evidence provided |

## 5. Configuration and Deployment Readiness

| Area | Confirmed in repository | Still required outside the repository |
|---|---|---|
| Backend environment | `PORT`, `MONGODB_URI`, `JWT_SECRET`, optional `JWT_EXPIRES_IN`, `CLIENT_URL`, and `NODE_ENV` are shown in `server/.env.example`. Only the first five affect behavior in the reviewed files; `NODE_ENV` is not currently read. | Set production values securely; use a strong unique JWT secret. |
| Frontend environment | `VITE_API_URL` is read by the client, with a localhost API fallback. | Set it at frontend build time to the deployed API origin plus `/api`. |
| Database | Startup awaits Mongoose connection before listening. README requires MongoDB. | Provide a working MongoDB URI, database user/password, cluster, and Atlas Network Access allowlist if using Atlas. None was verified live. |
| Browser origin | Backend CORS accepts configured `CLIENT_URL`, or local development fallback. | Set the deployed frontend origin exactly; configure HTTPS at the platform/proxy. |
| Serving the UI | Client production build is separate; Express does not serve `client/dist`. | Host the built frontend separately or add deliberate static hosting/proxy configuration outside the current implementation. |
| Readiness checks | `/api/health` is a simple API response and does not test MongoDB. | Use hosting-level readiness or enhance a future health check if database readiness must be monitored. |
| Repository secrets | `.gitignore` excludes `.env` files and re-allows `.env.example`; examples use non-secret local/sample values. | Keep real `.env` files and deployment secrets in the host's secret configuration, not Git. |

**Readiness verdict: Ready with manual configuration.** The repository has local development/build/test scripts and explicit environment templates, but deployment still requires real environment values, an accessible MongoDB deployment, matching frontend/API URLs and CORS origin, HTTPS hosting, and a decision on where the client bundle is served. This verdict describes repository configuration only; no live deployment or database integration was tested.

## 6. Learning Outcomes

- Workspace scripts centralize install, development, test, and build commands, but npm may hoist installed dependencies rather than place a separate copy in every workspace.
- Environment variable names and fallbacks are part of the code contract; a variable present in an example file is not necessarily consumed by the application.
- Vite embeds client configuration at build time, while Express reads server configuration at runtime. A deployed frontend must point at the correct API base URL.
- CORS is a browser-origin policy, not authentication, and separate frontend/API hosting needs coordinated origin configuration.
- A successful health response only proves the behavior implemented by that health route; this endpoint does not test MongoDB availability.
- A local memory database test setup does not prove a production Atlas cluster is configured or reachable.
- Deployment readiness can only be reported for the settings present in the repository; credentials, allowlists, hosting, and HTTPS termination require deployment-specific verification.

## 7. Corrected Local Commands

From the repository root:

```bash
npm install
```

Create `server/.env` from `server/.env.example`, provide a MongoDB URI and a unique `JWT_SECRET`, then run:

```bash
npm run dev
npm run build
npm test
```

The root dev command starts backend and frontend concurrently. The root build script builds the client. The root test script delegates to server Jest tests, which use `mongodb-memory-server`. The commands above are documented instructions; they were not executed in this review.

For production, build the client with the correct `VITE_API_URL`, configure the backend environment (including `CLIENT_URL` and database settings), and host the frontend and API. The current Express app does not serve the Vite output.

## 8. Evidence and Screenshots

Add authentic evidence under `docs/code0-evidence/activity-5/screenshots/`.

| Evidence | Suggested relative path | Status |
|---|---|---|
| Activity 5 prompt submitted to Code0 | `screenshots/code0-prompt.png` | To add |
| Code0 deployment/configuration response | `screenshots/code0-deployment-review.png` | To add; supplied response appears truncated |
| Codex source verification | `screenshots/codex-verification.png` | To add |
| Environment templates and ignore rules | `screenshots/source-environment-config.png` | To add; do not show actual `.env` values |
| Startup, API URL, and CORS configuration | `screenshots/source-startup-api-config.png` | To add |

## 9. Scope and Results

The findings above are supported by source/configuration inspection. No application files were changed. No commands were run to install packages, build the client, start the backend, connect to MongoDB, execute tests, or deploy. The current Git branch/remotes were not part of the supplied Code0 material or this verification; no repository URL is asserted here.
