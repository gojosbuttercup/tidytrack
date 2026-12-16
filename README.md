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

## Run the application

Run both services from the project root:

```bash
npm run dev
```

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

Backend checks use an in-process Express app and Supertest. They cover health responses, validation failures, and invalid ObjectId handling without requiring a live database:

```bash
npm test
```

The production build can be checked with:

```bash
npm run build
```

## Screenshots / demonstration

The repository includes the running application UI in the submission demonstration. With MongoDB configured, the primary flow is: create a repair task, change it to **In progress**, filter to urgent work, and mark it complete. The layout is responsive and the same task form supports both create and edit.

## AI development experience: Code0

Code0 was used inside VS Code as a development assistant. I treated its suggestions as review input and independently verified the resulting behavior with source inspection, API checks, and a production build.

1. **Project understanding and architecture:** Code0 reviewed the empty workspace and helped outline a lean client/server split. I independently checked that the final folders kept HTTP concerns, database modeling, and UI state separate.
2. **Express/Mongoose API:** Code0 assisted with the task controller and validation shape. I verified status/priority enums, ObjectId error handling, and consistent JSON errors by reading the route flow and running Supertest cases.
3. **React workflow:** Code0 helped refine the create/edit task form and dashboard state transitions. I independently tested loading, API failure, empty results, filter changes, and the completed-state interaction in the browser.
4. **Debugging and refactoring:** Code0 was used to spot edge cases around dates and task completion. I kept the explicit `completedAt` transition logic and confirmed that `PATCH` changes status without losing other fields.

The final implementation is intentionally understandable without the assistant: every component, route, schema rule, and run command is documented here.

## Known limitations

- There is no authentication or multi-user workspace; it is a single household board.
- Recurring tasks are represented by a due date but do not auto-generate the next occurrence.
- The browser needs a reachable MongoDB instance for task CRUD; the health endpoint remains available while the database is disconnected.

## License

MIT
