# Chilika EcoWatch — Backend API (`server/`)

Node.js + Express + Prisma (PostgreSQL) REST API designed from `01-backend-database-lead.md` and aligned with the live React frontend in `../client/`.

## Features

- **Base path:** `/api/v1` (camelCase JSON responses)
- **Database:** PostgreSQL via Prisma 6 (`prisma/schema.prisma`) with full idempotent seeding (`prisma/seed.js`)
- **Auth & RBAC:** bcrypt (10 rounds), JWT Bearer tokens, `requireAuth`, `requireRole('admin' | 'verifier')`
- **Public Citizen Reporting:** `POST /reports` with Zod validation, Chilika bounding-box check (`19.35–20.00°N, 84.95–85.70°E`), 0–3 image uploads (JPEG/PNG/WebP, 5 MB max), honeypot anti-spam (`website` field), rate limiting (5/hour/IP), atomic `CHK-YYYY-NNNN` reference code generation
- **Privacy Guarantee:** Public endpoints never expose `reporterName`, `reporterContact`, `adminNote`, `handledBy`, or `statusLog`
- **Workflow Enforcement:** Strict report status transitions with `ReportStatusLog` audit trail
- **Image Storage:** Cloudinary when `CLOUDINARY_*` env vars are set; automatic local disk fallback at `/uploads/` when blank
- **Frontend Extensions Included:** `/gallery`, `/stats/public`, public `status` filter (whitelisted to public statuses only), `categoryNameOr`/`locationName` on tracking, CDA/WRTC water sector & lab fields, `readings[]` on stations, `guideline.icon`, `species.imagePosition`
- **Security:** `helmet`, strict CORS allowlist (ports `3000` and `5173` allowed in dev), `express.json({ limit: '1mb' })`, rate limits (global, login, report, gallery), CSV formula-injection neutralization
- **Phase 2 Ready:** `POST /api/v1/water/readings/ingest` reserved (returns `501 Not implemented in Phase 1`)

## Quick Start (Local)

1. **Install dependencies**
   ```bash
   cd server
   npm install
   ```

2. **Create `.env`**
   ```bash
   copy .env.example .env
   ```
   Update `DATABASE_URL` with a PostgreSQL connection string (from [Neon](https://neon.tech), [Supabase](https://supabase.com), or local PostgreSQL), and set a strong `JWT_SECRET`.

   Leave `CLOUDINARY_*` blank if you want automatic local `/uploads/` disk storage during development.

3. **Run migration & generate Prisma client**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. **Seed the database (idempotent)**
   ```bash
   npm run prisma:seed
   ```
   Seeds: 2 staff users (admin + verifier), 7 categories, 8 locations, 10 species + 22 links, 12 listings, 6 guidelines, 64 gallery photos (with repaired UTF-8 Odia text), 8 CDA/WRTC water stations + 54 readings, and 8 demo reports.

5. **Start the server**
   ```bash
   npm run dev
   ```
   - API Health: `http://localhost:5000/api/v1/health`

## Connecting the Frontend (Optional)

The frontend in `../client/` currently stays at `VITE_USE_MOCKS=true` so your mock workflow is untouched. To switch to this live API:

1. Open `../client/.env` and set:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   VITE_USE_MOCKS=false
   ```
2. Restart the Vite dev server (`npm run dev`).

## API Endpoints Overview

| Group | Method & Path | Access |
|---|---|---|
| Health | `GET /api/v1/health` | Public |
| Stats | `GET /api/v1/stats/public` | Public |
| Categories | `GET /api/v1/report-categories` | Public |
| Auth | `POST /api/v1/auth/login`, `GET /api/v1/auth/me`, `POST /api/v1/auth/logout` | Public / Auth |
| Users | `GET /api/v1/users`, `POST /api/v1/users`, `PATCH /api/v1/users/:id` | Admin |
| Reports | `POST /api/v1/reports`, `GET /api/v1/reports/public`, `GET /api/v1/reports/track/:code` | Public |
| Reports (Admin) | `GET /api/v1/reports`, `GET /api/v1/reports/stats`, `GET /api/v1/reports/:id`, `PATCH /api/v1/reports/:id/status` | Verifier / Admin |
| Reports (Delete/CSV) | `DELETE /api/v1/reports/:id`, `GET /api/v1/reports/export` | Admin |
| Locations | `GET /api/v1/locations`, `GET /api/v1/locations/:id`, `POST/PATCH/DELETE` | Public / Admin |
| Species | `GET /api/v1/species`, `GET /api/v1/species/:id`, `POST/PATCH/DELETE` | Public / Admin |
| Listings | `GET /api/v1/listings`, `GET /api/v1/listings/:id`, `POST/PATCH/DELETE` | Public / Admin |
| Guidelines | `GET /api/v1/guidelines`, `POST/PATCH/DELETE` | Public / Admin |
| Gallery | `GET /api/v1/gallery`, `POST /api/v1/gallery` (rate-limited), `DELETE /api/v1/gallery/:id` | Public / Admin |
| Uploads | `POST /api/v1/uploads` (`multipart/form-data`, field `image`) | Admin |
| Water | `GET /api/v1/water/stations`, `GET /api/v1/water/stations/:id`, `GET /api/v1/water/stations/:id/readings` | Public |
| Water (Admin) | `POST /api/v1/water/stations`, `PATCH /api/v1/water/stations/:id`, `POST /api/v1/water/readings` | Admin |
| Water (Future IoT) | `POST /api/v1/water/readings/ingest` | Returns `501` |

## Postman Collection

Import `../docs/postman/chilika-ecowatch.postman_collection.json` into Postman or Thunder Client.

## Deployment (Render + Neon/Supabase)

- **Build command:** `npm install && npx prisma generate && npx prisma migrate deploy`
- **Start command:** `node src/server.js`
- **Env vars:** Set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), and `CLOUDINARY_*` keys.
