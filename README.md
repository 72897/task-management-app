# Task manager

A task manager with priorities and due dates. React front end, Express API and MongoDB.

## The problem it solves

Short lists live in notes, chats and on paper. Tasks are forgotten because nothing shows which one is urgent and which one is already late.

**What users run into**

- A flat list hides the one task that is due today
- Finished tasks pile up and have to be deleted one by one
- Lists kept in one browser are missing on the next computer

## Features

- Add, edit, finish and delete tasks
- Priority and due date, with overdue tasks marked
- Type `Pay rent tomorrow !high` to set the day and the priority while writing
- Search, filters and sorting
- Tags: write `#home` in a task and filter by it
- Move a task to the next day with one button
- Copy the shown tasks as a Markdown checklist
- Clear all finished tasks at once
- Dark mode that is remembered

## Built with

- React 19, Vite and Tailwind CSS 4
- Node.js, Express 5 and Mongoose 9
- MongoDB
- Vitest

## Run it locally

You need Node.js 22 or newer and MongoDB.

```bash
git clone https://github.com/72897/task-management-app.git
cd task-management-app/task-manager-backend
npm install
npm start
```

In a second terminal:

```bash
cd task-management-app/task-manager-frontend
npm install
npm start
```

Open http://localhost:3000. Tests: `npm test` in the front end.

Create `task-manager-backend/.env` before the first start.

## Settings

| Name | Meaning |
| --- | --- |
| `MONGODB_URI` | MongoDB address, for example `mongodb://localhost:27017/tasks` |
| `PORT` | Port of the API, 5000 by default |
| `CLIENT_URL` | Address of the front end, `http://localhost:3000` by default |
| `REACT_APP_API_URL` | Front end only: address of the API, `http://localhost:5000/api` by default |

## API

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/tasks` | All tasks |
| POST | `/api/tasks` | Add a task (`title`, `priority`, `dueDate`) |
| PUT | `/api/tasks/:id` | Change a task |
| PUT | `/api/tasks/:id/toggle` | Finish or reopen a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| DELETE | `/api/tasks/completed` | Delete all finished tasks |

## Good to know

There are no user accounts. Everyone who can reach the API sees the same tasks.

## Author

Kunal Singh, [github.com/72897](https://github.com/72897)
