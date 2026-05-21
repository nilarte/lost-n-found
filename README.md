# Lost & Found

A community-based, free and open-source lost and found application for organisations and companies. Members can post lost or found items, search and filter the board, submit claims, and get notified by email when their claim is updated.

---

## Features

- Post **lost** or **found** items with up to 5 photos
- Search by keyword and filter by type, category, or status
- **Claim flow** — submit a claim, owner approves or rejects, item status updates automatically
- **Email notifications** on claim submission and status change
- JWT-based email + password authentication
- Self-hostable with Docker Compose

---

## Quick Start (Docker)

The fastest way to run the full stack locally.

**Prerequisites:** [Docker](https://docs.docker.com/get-docker/) and Docker Compose

```bash
# 1. Clone the repo
git clone https://github.com/nilarte/lost-n-found.git
cd lost-n-found

# 2. Create the backend environment file
cp backend/.env.example backend/.env

# 3. Edit backend/.env — at minimum set a strong JWT_SECRET
#    SMTP settings are optional; emails are skipped if SMTP_HOST is blank
nano backend/.env   # or any editor you prefer

# 4. Start everything
docker compose up --build
```

The app will be available at **http://localhost**.

> First run takes a few minutes while Docker pulls images and builds the frontend.

---

## Local Development (without Docker)

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [PostgreSQL 14+](https://www.postgresql.org/) running locally

### 1. Database

Create a database and user:

```sql
CREATE DATABASE lostnfound;
CREATE USER lostnfound_user WITH PASSWORD 'yourpassword';
GRANT ALL PRIVILEGES ON DATABASE lostnfound TO lostnfound_user;
```

### 2. Backend

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env — set DATABASE_URL to match your Postgres credentials

# Run database migrations
npm run db:migrate:dev

# Start the dev server (auto-restarts on file changes)
npm run dev
```

The API will be available at **http://localhost:3001**.

### 3. Frontend

Open a second terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

The app will be available at **http://localhost:5173**.

> The Vite dev server proxies `/api` and `/uploads` to the backend automatically — no CORS config needed during development.

---

## Environment Variables

All backend configuration lives in `backend/.env`. Copy `backend/.env.example` as a starting point.

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret key for signing tokens — use a long random string in production |
| `JWT_EXPIRES_IN` | No | Token lifetime (default `7d`) |
| `PORT` | No | API port (default `3001`) |
| `FRONTEND_URL` | No | Used in email links (default `http://localhost:5173`) |
| `SMTP_HOST` | No | SMTP server hostname — emails are disabled if blank |
| `SMTP_PORT` | No | SMTP port (default `587`) |
| `SMTP_USER` | No | SMTP username |
| `SMTP_PASS` | No | SMTP password |
| `EMAIL_FROM` | No | Sender name and address |
| `UPLOAD_DIR` | No | Directory for uploaded images, relative to `backend/` (default `uploads`) |

---

## Project Structure

```
lost-n-found/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Database schema
│   │   └── migrations/            # SQL migrations
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js            # Register, login, /me
│   │   │   ├── items.js           # CRUD + search for items
│   │   │   └── claims.js          # Submit, approve, reject claims
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verification
│   │   │   └── upload.js          # Multer file upload config
│   │   └── services/
│   │       ├── prisma.js          # Prisma client singleton
│   │       └── email.js           # Nodemailer helpers
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/                 # Home, ItemDetail, CreateItem, MyItems, MyClaims, Login, Register
│   │   ├── components/            # Layout, ItemCard
│   │   ├── context/               # AuthContext (JWT + user state)
│   │   └── services/api.js        # Axios instance with auth interceptor
│   ├── Dockerfile
│   └── nginx.conf                 # Production reverse proxy config
└── docker-compose.yml
```

---

## API Overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | — | Create account |
| `POST` | `/api/auth/login` | — | Sign in, returns JWT |
| `GET` | `/api/auth/me` | Yes | Current user info |
| `GET` | `/api/items` | — | List items (search + filters) |
| `POST` | `/api/items` | Yes | Create item (multipart, up to 5 images) |
| `GET` | `/api/items/:id` | — | Item detail + claims (owner sees all) |
| `PUT` | `/api/items/:id` | Yes | Update item / change status |
| `DELETE` | `/api/items/:id` | Yes | Delete item + images |
| `GET` | `/api/items/my` | Yes | Current user's items |
| `POST` | `/api/claims/items/:itemId` | Yes | Submit a claim |
| `PUT` | `/api/claims/:id` | Yes | Approve or reject a claim (owner only) |
| `GET` | `/api/claims/my` | Yes | Current user's claims |

Query parameters for `GET /api/items`: `q`, `type` (LOST/FOUND), `category`, `status`, `page`, `limit`.

---

## Item Lifecycle

```
POST item → OPEN
              │
              ├─ claim submitted → owner reviews
              │        │
              │        ├─ APPROVED → item moves to CLAIMED
              │        │             other pending claims auto-rejected
              │        │
              │        └─ REJECTED → stays OPEN for other claims
              │
              └─ owner marks resolved → RESOLVED
```

---

## Production Checklist

- [ ] Set a strong random `JWT_SECRET` (e.g. `openssl rand -hex 32`)
- [ ] Configure a real SMTP server for email notifications
- [ ] Set `FRONTEND_URL` to your public domain
- [ ] Put the app behind HTTPS (Nginx, Caddy, or a cloud load balancer)
- [ ] Mount a persistent volume for `backend/uploads` (already done in `docker-compose.yml`)
- [ ] Back up the PostgreSQL `pgdata` volume regularly

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express, Prisma ORM |
| Database | PostgreSQL |
| Auth | JWT (jsonwebtoken) + bcrypt |
| File uploads | Multer (local disk storage) |
| Email | Nodemailer (SMTP) |
| Deployment | Docker Compose, Nginx |

---

## License

See [LICENSE](LICENSE).
