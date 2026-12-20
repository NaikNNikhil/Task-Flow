# E3 — Authentication and Authorization Exploration

## Experiment summary

I used Code0 to trace TaskFlow authentication from registration and login through token storage, protected requests, task ownership checks, and logout. I then verified the explanation against the frontend and backend source.

## Code0 output and verification

The actual response is preserved in the supplied assessment attachment `Pasted text.txt`. It correctly mapped registration/login controllers, bcrypt handling, JWT creation and verification, frontend token storage, protected task routes, and owner-scoped task operations. I corrected or qualified its inaccurate `App.jsx` line-count estimate and its use of “stateless”: no server session or token blacklist is implemented, but the middleware still performs a MongoDB user lookup for each authenticated request. The detailed first-person reflection and verification table are in [`observations/E3.md`](../../observations/E3.md).

## Source map

- `client/src/App.jsx` — `AuthPage`, `finishAuth`, `logout`, authentication restoration effect, `Dashboard`
- `client/src/api.js` — `api` and conditional Bearer header
- `server/src/routes/authRoutes.js` — register, login, and current-user routes
- `server/src/controllers/authController.js` — `register`, `login`, `currentUser`
- `server/src/validators/auth.js` — `validateRegistration`, `validateLogin`
- `server/src/models/User.js` — `hashPassword`, `comparePassword`, hidden password field
- `server/src/utils/token.js` — `createToken`
- `server/src/middleware/auth.js` — `authenticate`
- `server/src/routes/taskRoutes.js` and `server/src/controllers/taskController.js` — protected routes and user-scoped operations
- `server/src/app.js` — Helmet, CORS, JSON size limit, auth rate limit, route mounting

## Screenshots

- [`E3-01-prompt.png`](../../screenshots/E3/E3-01-prompt.png) — authentic prompt submitted to Code0.
- [`E3-02-response.png`](../../screenshots/E3/E3-02-response.png) — authentic Code0 response excerpt.

Both supplied originals were copied unchanged and opened successfully as PNG images.

## Status

The written analysis, source verification, and prompt/response screenshots are complete. Application source code was not modified. E3 is **complete for assessment submission**.
