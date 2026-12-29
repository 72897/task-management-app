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

## How to run it

1. Install [Node.js](https://nodejs.org) 22 or newer.

2. Install the free [MongoDB Community Server](https://www.mongodb.com/try/download/community). On Windows it then runs in the background by itself.

3. On this page, click the green **Code** button, then **Download ZIP**. Extract the ZIP file.

4. Open the extracted folder. On Windows, click the address bar, type `cmd` and press Enter. A black window opens in this folder.

5. Start the server.

   Windows:

   ```bat
   cd task-manager-backend
   npm install
   copy .env.example .env
   npm start
   ```

   Linux and Mac:

   ```bash
   cd task-manager-backend
   npm install
   cp .env.example .env
   npm start
   ```

6. Leave this window open. Open a second black window in the extracted folder and start the pages.

   ```bash
   cd task-manager-frontend
   npm install
   npm start
   ```

7. Open http://localhost:3000 in your browser.

To stop the app, press Ctrl + C in both windows. Tests: `npm test` in the front end.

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
