# Ethera Server

## Setup

1. Install dependencies:
   - `npm install`
2. Create an env file:
   - copy `server/.env.example` to `server/.env` and update values
3. Run in dev:
   - `npm run dev`

## Health Check

- `GET /api/health`

## Implemented API

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/projects`
- `GET /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `POST /api/projects/:id/members`
- `POST /api/tasks`
- `GET /api/tasks`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/dashboard`
- `GET /api/users`
