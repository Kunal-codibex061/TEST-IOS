# Roamana Full-Stack (React + Node + Mongo + Docker)

Roamana includes:
- Secure API with OTP auth, JWT access/refresh, trip management, and trip chat sockets.
- React frontend for login, trips feed, create trip flow, join trip, and realtime chat.
- MongoDB persistence.
- Nginx reverse proxy with `/api` and websocket routing.

## Quick Start

1. Copy env file:

```bash
cp .env.example .env
```

2. Install dependencies (for local dev/tests):

```bash
npm install
```

3. Start entire stack with Docker:

```bash
docker compose up -d --build
```

4. Open app:
- Web: `http://localhost`
- API docs: `http://localhost/api/docs`
- Health: `http://localhost/api/health`

## Local Development

Run backend:

```bash
npm run dev:api
```

Run frontend:

```bash
npm run dev:web
```

## Test

```bash
npm run test
```
