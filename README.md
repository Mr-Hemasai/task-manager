# Student Task Manager

A production-ready full-stack web application for students to manage tasks with secure JWT authentication, task CRUD, filtering, and sorting. Built with React (Vite) on the frontend and Node.js/Express/MongoDB on the backend.

## Features
- User signup/login with JWT, bcrypt-hashed passwords
- Persisted auth via localStorage and protected routes
- Task CRUD (create, edit, delete)
- Mark complete/incomplete
- Tabs for Active / Completed tasks
- Sort by due date or priority (ascending/descending)
- Overdue highlight for active tasks (badge + red accent)
- Delete confirmation modal + undo delete toast (5s delayed permanent delete)
- Linked tasks (optional) with searchable multi-select on create/edit and a collapsible “Related Tasks” section in task cards
- Responsive UI with modal-based editing and loading/error states

## Tech Stack
**Frontend:** React (Vite), React Router, Axios, Context API, date-fns, plain CSS

**Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, dotenv, cors, morgan

## Folder Structure
```
backend/
  src/
    config/db.js
    models/{User.js, Task.js}
    controllers/{authController.js, taskController.js}
    routes/{authRoutes.js, taskRoutes.js}
    middleware/{authMiddleware.js, errorHandler.js}
    app.js
    server.js
  .env.example
  package.json

frontend/
  src/
    components/{Header.jsx, TaskCard.jsx, TaskList.jsx, FilterBar.jsx, Modal.jsx}
    pages/{Login.jsx, Signup.jsx, Dashboard.jsx, NotFound.jsx}
    context/AuthContext.jsx
    services/{authAPI.js, taskAPI.js}
    App.jsx
    main.jsx
    styles.css
  .env.example
  package.json
```

## Environment Variables
### Backend (`backend/.env`)
```
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

### Frontend (`frontend/.env`)
```
VITE_API_BASE_URL=http://localhost:5000/api
```

## Setup & Run
Prerequisites: Node.js 18+, MongoDB Atlas connection string.

### Backend
1) `cd backend`
2) `npm install`
3) Copy `.env.example` to `.env` and fill values
4) `npm run dev` (nodemon) or `npm start`

### Frontend
1) `cd frontend`
2) `npm install`
3) Copy `.env.example` to `.env` and set `VITE_API_BASE_URL`
4) `npm run dev` (Vite dev server)

## API Endpoints
### Auth
- `POST /api/auth/signup` — register user
- `POST /api/auth/login` — login and receive JWT
- `GET /api/auth/me` — current user profile (protected)

### Tasks (Protected)
- `POST /api/tasks` — create task
- `GET /api/tasks` — list authenticated user's tasks
- `PUT /api/tasks/:id` — update task
- `DELETE /api/tasks/:id` — delete task

### Task Fields
- `title` (string, required)
- `description` (string, optional)
- `priority` (`low` | `medium` | `high`)
- `dueDate` (date, optional)
- `completed` (boolean)
- `linkedTasks` (array of task IDs, optional)

## Deployment
- Backend: `<your_backend_url>`
- Frontend: `<your_frontend_url>`

## Notes
- JWT is stored in `localStorage` and attached to Axios headers for protected requests.
- All task routes are protected and scoped to the authenticated user's `userId`.
