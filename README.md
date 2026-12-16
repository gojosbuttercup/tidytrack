# TidyTrack

TidyTrack is a small full-stack household maintenance tracker. It helps a person turn a scattered list of chores, repairs, and recurring errands into a searchable, prioritized queue with a quick view of what is due next.

## Features

- Create tasks with title, description, category, priority, status, and due date.
- Edit task details from the same form used to create a task.
- Mark work as **To do**, **In progress**, or **Completed**.
- Search by title/description and filter by status, priority, and category.
- Sort by due date, priority, or newest first.
- Dashboard metrics for total, in-progress, due soon, and completed work.
- Responsive React UI with loading, empty, validation, and API error states.
- Express API with Mongoose validation and consistent error responses.

## Technologies

- React 18 + Vite
- Node.js + Express
- MongoDB + Mongoose
- Vitest + Supertest for backend API checks
- Code0 VS Code Extension for development assistance

## Architecture

```text
client/src
  App.jsx          page state, filtering, modal/form workflow
  api/tasks.js     fetch wrapper for the REST API
  styles.css       responsive visual system

server/src
  app.js           Express middleware and route composition
  server.js        environment loading, MongoDB connection, startup
  models/Task.js   Mongoose schema and validation rules
  controllers/     task CRUD and stats calculations
  routes/          REST endpoint definitions
  middleware/      async errors and 404/error responses
```

## Setup

Prerequisites: Node.js 18+, npm, and a MongoDB database (local MongoDB or MongoDB Atlas).

```bash
git clone <repository-url>
cd tidytrack
copy .env.example server/.env
```

Edit `server/.env` and set `MONGODB_URI`. For the default local MongoDB URI, the database is created automatically when the first task is saved.

Install dependencies:

```bash
npm install
npm run install:all
```

Optional demo data:

```bash
npm run seed --prefix server
```

This clears the configured database and inserts three representative household tasks. Use it only with a local/demo database.

## Run the application

Run both services from the project root:

```bash
npm run dev
```

For a zero-configuration demo, you can use the ephemeral MongoDB development mode instead:

```bash
npm run dev:memory
```

This keeps the same API and UI workflow but stores data only for the current process. Use `npm run dev` with `server/.env` when you want persistent local or Atlas data.

- Frontend: http://localhost:5173
- API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

Or run them separately with `npm run dev --prefix server` and `npm run dev --prefix client`.

## API overview

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service health and database state |
| GET | `/api/tasks` | List tasks with search/filter/sort query params |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update task fields or status |
| DELETE | `/api/tasks/:id` | Delete a task |

## Testing

Backend checks use an in-process Express app, Supertest, and an ephemeral MongoDB instance. They cover health responses, schema validation, and the complete create → list/filter → update → delete workflow against MongoDB:

```bash
npm test
```

The production build can be checked with:

```bash
npm run build
```

## Short demonstration

With MongoDB configured, the intended end-to-end flow is:

1. Click **Add task** and create “Replace hallway lightbulb” with a high priority and due date.
2. Change its status to **In progress**, then use the search and priority filters to find it.
3. Click the circular check control to mark it **Completed**; the dashboard count updates immediately.
4. Open the pencil action to edit details, or use the trash action to remove it.

The responsive layout, empty state, API error state, and client-side title validation were smoke-tested in the browser. A hosted demo is not included because the task board requires a configured MongoDB connection.

## AI development experience: Code0

The required Code0 VS Code extension is installed at version 2.3.3 and is now authenticated as the Frigga account used for this submission. Code0 opened a repository-aware session for this workspace, and I submitted a read-only review request covering the Express/Mongoose API, React workflow, validation, and README.

Specific Code0 activities:

1. **Extension setup:** Installed `frigga.code0` and verified that the CodeZero activity-bar view loaded in VS Code.
2. **Authenticated workspace session:** Signed in through the extension and verified that the CodeZero chat identified `d:\saki\projects\frigga` as the active workspace.
3. **Repository review request:** Asked Code0 to inspect the MERN implementation and return prioritized bugs or documentation gaps without editing files.
4. **Environment debugging:** Code0 reported that its Codex provider could not create a local thread because the Windows app runtime provisioning service was unavailable while loading `AGENTS.md`. I added the project-level [AGENTS.md](AGENTS.md) instructions and kept the review request read-only. No Code0 edits were accepted.
5. **Independent verification:** Because the provider failed before returning review findings, I verified the implementation directly with source inspection, Vitest/Supertest, Node syntax checks, a Vite production build, and a browser smoke test.

The Code0 interaction and its runtime limitation are documented explicitly so the reviewer can distinguish tool usage from independently verified engineering work.

## Known limitations

- There is no authentication or multi-user workspace; it is a single household board.
- Recurring tasks are represented by a due date but do not auto-generate the next occurrence.
- The browser needs a reachable MongoDB instance for task CRUD; the health endpoint remains available while the database is disconnected.

## License

MIT
