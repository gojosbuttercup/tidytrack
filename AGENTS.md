# TidyTrack agent notes

## Project shape

- `client/` is the React/Vite frontend.
- `server/` is the Express/Mongoose backend.
- Keep API/database concerns in `server/src/` and presentation/state concerns in `client/src/`.

## Validation commands

- `npm test` runs the backend Vitest/Supertest checks.
- `npm run build` creates the production frontend build.

## Change expectations

- Preserve the existing REST response shape and user-facing error states.
- Do not add authentication or unrelated scope without an explicit request.
- Ask before editing files or running commands when operating as an agent.
