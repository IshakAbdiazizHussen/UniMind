# UniMind Backend

NestJS backend for an AI-powered academic platform.

## Stack

- NestJS
- Prisma ORM (v7 with `@prisma/adapter-pg`)
- PostgreSQL + PGVector
- JWT auth + role guard
- Multer file upload (chapter PDFs)

## Prerequisites

- Node.js 22+
- Docker Desktop

## Setup

```bash
cd server
npm install
```

Create `.env`:

```env
DATABASE_URL="postgresql://unimind:unimind@localhost:5439/unimind?schema=public"
JWT_SECRET="change_this_to_a_long_random_secret"
JWT_EXPIRES_IN="7d"
INTERNAL_API_KEY="change_this_internal_key"
```

## Database

From repo root:

```bash
docker compose up -d
```

From `server`:

```bash
npx prisma migrate deploy
npx prisma generate
npm run db:seed
```

## Run

```bash
npm run start:dev
```

## Implemented API (Current)

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Catalog (read-only)

- `GET /faculties`
- `GET /semesters?facultyId=<uuid>`

### Course Templates

- `POST /course-templates` (teacher only, faculty-scoped)
- `GET /course-templates` (faculty-scoped)

### Course Instances

- `POST /course-instances` (teacher only)
- `GET /course-instances`
  - Teacher: own instances
  - Student: own semester instances

### Chapters (storage only)

- `POST /chapters` (teacher only, PDF upload)
- `GET /chapters`
  - Teacher: own course instances
  - Student: semester-scoped via relational chain
- `PATCH /chapters/:id/status` (internal only via `x-internal-api-key`)
  - Allowed transitions: `PROCESSING -> COMPLETED | FAILED`

## AI Contract (Locked)

Contract DTOs live in:

- `src/ai-contract/`
- `docs/ai-contract.md`

Endpoints:

- `POST /ai/process-chapter`
- `POST /ai/generate-summary`
- `POST /ai/generate-quiz`

## Tests

Run e2e security boundary tests:

```bash
npm run test:e2e
```

Covers:

- student semester isolation
- faculty isolation
- role enforcement
- chapter chain enforcement
- internal chapter status endpoint protection
