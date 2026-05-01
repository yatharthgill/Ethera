# Ethera

Project management web application built with the MERN stack and role-based access control.

## Current structure

- `server/`: Express + MongoDB backend scaffold
- `client/`: React + Redux Toolkit + Tailwind frontend

## Frontend features

- JWT-aware auth flow with protected routes
- Dashboard with task metrics and assigned work
- Projects list, search, create/edit flow
- Project board with member management and task lanes
- Personal task view with filters and status updates
- Role-sensitive UI for `Admin` and `Member`

## Local setup

1. Install backend dependencies:
   - `cd server`
   - `npm install`
2. Create backend env:
   - copy `server/.env.example` to `server/.env`
3. Install frontend dependencies:
   - `cd ../client`
   - `npm install`
4. Create frontend env:
   - copy `client/.env.example` to `client/.env`
5. Start the backend:
   - `cd ../server`
   - `npm run dev`
6. Start the frontend:
   - `cd ../client`
   - `npm run dev`

## Frontend API assumptions

The frontend expects these payload patterns from the backend:

- Auth:
  - login/signup -> `{ token, user }`
  - me -> `{ user }` or user object
- Projects:
  - list -> `{ projects: [...] }` or array
  - detail/create/update -> `{ project: {...} }` or object
- Tasks:
  - list -> `{ tasks: [...] }` or array
  - create/update -> `{ task: {...} }` or object
- Dashboard:
  - `{ totalTasks, completedTasks, pendingTasks, overdueTasks, assignedTasks }`

## Next backend work

To fully match the client, the backend still needs the domain models, auth controllers, RBAC middleware, and REST endpoints described in the original scope.
