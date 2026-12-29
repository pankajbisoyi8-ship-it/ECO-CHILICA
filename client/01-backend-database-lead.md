# Person 1: Backend and Database Lead

> **Project:** Chilika EcoWatch (Phase 1, website only)
> **Your area:** `server/`, database, API, authentication, image upload, deployment
> **You are the technical lead.** Everyone else depends on your API contract, so publish it early (end of Week 1) and keep it stable.

---

# PART B: YOUR WORK

## B1. Your goals

1. Set up the repo, backend, database and deployment so the team can start on Day 2.
2. Implement every endpoint in the API list below exactly as specified (names, fields, status codes).
3. Keep the API documented (Postman collection or Swagger) so frontend people never have to guess.
4. Make the backend safe: validation, auth, rate limits, no personal data leaks.
5. Design the system so IoT sensors can be added later without changing the schema.

## B2. Week-by-week plan

| Week | Deliverables |
|---|---|
| 1 | Create GitHub repo, folder structure, README. Initialize Express and Prisma. Write full schema, run first migration, seed categories and one admin. Deploy empty API with `/api/v1/health`. Publish API contract (Postman collection) to the team. Build `POST /auth/login`, `GET /auth/me`. |
| 2 | `POST /reports` with photo upload to Cloudinary, `GET /report-categories`, `GET /reports/public`, `GET /reports/track/:code`. Zod validation. Rate limiting. |
| 3 | Admin report endpoints: list with filters and pagination, detail, status change with log, delete, stats. Users endpoints. Role middleware. |
| 4 | Locations, species, listings, guidelines (public GET plus admin CRUD). `POST /uploads` for admin images. Seed script that loads Person 4's content files. |
| 5 | Water stations, readings, quality label logic, `GET /water/stations`, history endpoint. Reserve `/water/readings/ingest` (returns 501 for now). |
| 6 | Integration help for all frontend people, bug fixes, performance (indexes, pagination), CORS and production env, optional CSV export and email notification. |
| 7 | Final deployment, database backup, seed production data, API documentation final, support testing and demo. |

## B3. Setup steps (Week 1)

```bash
mkdir chilika-ecowatch && cd chilika-ecowatch
git init
mkdir server client docs
cd server
npm init -y
npm i express cors helmet morgan dotenv bcrypt jsonwebtoken zod multer cloudinary express-rate-limit @prisma/client
npm i -D nodemon prisma
npx prisma init
```

Suggested `server/src` layout:

```
server/src/
  app.js                 express app, middleware, routes mounting
  server.js              starts the server
  config/env.js          reads and checks environment variables
  routes/                auth.routes.js, reports.routes.js, explore.routes.js, water.routes.js, users.routes.js, uploads.routes.js
  controllers/           one file per resource
  services/              business logic (report service, water quality service, cloudinary service)
  middleware/            auth.js, requireRole.js, validate.js, upload.js, rateLimit.js, errorHandler.js
  utils/                 referenceCode.js, waterQuality.js, pagination.js
  prisma/                schema.prisma, seed.js, seed-data/
```

**`.env.example`** (commit this, never commit `.env`):

```
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/chilika
JWT_SECRET=change_me_to_a_long_random_string
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=ChangeMe123!
```

## B4. Database schema (Prisma)

Use this as `schema.prisma`. Table names can be mapped to snake_case with `@@map` if you prefer. Note the small additions compared with the first plan: `imageCredit` on content tables (photo licensing), and `isActive` flags.

```prisma
generator client { provider = "prisma-client-js" }
datasource db { provider = "postgresql"; url = env("DATABASE_URL") }

enum Role { admin verifier }
enum ReportStatus { pending verified rejected in_progress resolved }
enum Severity { low medium high }
enum LocationType { dolphin_spot bird_spot island viewpoint village other }
enum SpeciesCategory { dolphin bird fish other }
enum ListingType { homestay boat guide restaurant }
enum ReadingSource { manual sensor }

model User {
  id           Int      @id @default(autoincrement())
  name         String
  email        String   @unique
  passwordHash String
  role         Role
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  reportsHandled Report[]
  statusChanges  ReportStatusLog[]
  readingsEntered WaterReading[]
}

model ReportCategory {
  id      Int      @id @default(autoincrement())
  nameEn  String
  nameOr  String   @default("")
  icon    String   @default("")
  reports Report[]
}

model Report {
  id              Int          @id @default(autoincrement())
  referenceCode   String       @unique
  categoryId      Int
  category        ReportCategory @relation(fields: [categoryId], references: [id])
  description     String
  latitude        Decimal      @db.Decimal(9, 6)
  longitude       Decimal      @db.Decimal(9, 6)
  locationName    String?
  reporterName    String?
  reporterContact String?
  status          ReportStatus @default(pending)
  severity        Severity?
  adminNote       String?
  handledById     Int?
  handledBy       User?        @relation(fields: [handledById], references: [id])
  photos          ReportPhoto[]
  statusLog       ReportStatusLog[]
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt
  @@index([status])
  @@index([categoryId])
  @@index([createdAt])
}

model ReportPhoto {
  id       Int    @id @default(autoincrement())
  reportId Int
  report   Report @relation(fields: [reportId], references: [id], onDelete: Cascade)
  url      String
  publicId String?   // Cloudinary id, needed to delete the image later
}

model ReportStatusLog {
  id         Int          @id @default(autoincrement())
  reportId   Int
  report     Report       @relation(fields: [reportId], references: [id], onDelete: Cascade)
  oldStatus  ReportStatus?
  newStatus  ReportStatus
  changedById Int?
  changedBy  User?        @relation(fields: [changedById], references: [id])
  note       String?
  changedAt  DateTime     @default(now())
}

model Location {
  id            Int          @id @default(autoincrement())
  nameEn        String
  nameOr        String       @default("")
  type          LocationType
  descriptionEn String
  descriptionOr String       @default("")
  latitude      Decimal      @db.Decimal(9, 6)
  longitude     Decimal      @db.Decimal(9, 6)
  bestSeason    String?
  imageUrl      String?
  imageCredit   String?
  isActive      Boolean      @default(true)
  species       SpeciesLocation[]
  listings      Listing[]
  stations      WaterStation[]
}

model Species {
  id                 Int             @id @default(autoincrement())
  category           SpeciesCategory
  nameEn             String
  nameOr             String          @default("")
  scientificName     String?
  descriptionEn      String
  descriptionOr      String          @default("")
  season             String?
  conservationStatus String?
  imageUrl           String?
  imageCredit        String?
  isActive           Boolean         @default(true)
  locations          SpeciesLocation[]
}

model SpeciesLocation {
  speciesId  Int
  locationId Int
  species    Species  @relation(fields: [speciesId], references: [id], onDelete: Cascade)
  location   Location @relation(fields: [locationId], references: [id], onDelete: Cascade)
  @@id([speciesId, locationId])
}

model Listing {
  id          Int         @id @default(autoincrement())
  type        ListingType
  name        String
  description String
  locationId  Int?
  location    Location?   @relation(fields: [locationId], references: [id])
  address     String?
  phone       String?
  priceInfo   String?
  latitude    Decimal?    @db.Decimal(9, 6)
  longitude   Decimal?    @db.Decimal(9, 6)
  imageUrl    String?
  imageCredit String?
  isVerified  Boolean     @default(false)
  isActive    Boolean     @default(true)
  @@index([type])
}

model Guideline {
  id        Int    @id @default(autoincrement())
  titleEn   String
  titleOr   String @default("")
  contentEn String
  contentOr String @default("")
  sortOrder Int    @default(0)
}

model WaterStation {
  id         Int       @id @default(autoincrement())
  name       String
  locationId Int?
  location   Location? @relation(fields: [locationId], references: [id])
  latitude   Decimal   @db.Decimal(9, 6)
  longitude  Decimal   @db.Decimal(9, 6)
  isActive   Boolean   @default(true)
  readings   WaterReading[]
}

model WaterReading {
  id                 Int           @id @default(autoincrement())
  stationId          Int
  station            WaterStation  @relation(fields: [stationId], references: [id], onDelete: Cascade)
  ph                 Decimal?      @db.Decimal(4, 2)
  temperatureC       Decimal?      @db.Decimal(5, 2)
  salinityPpt        Decimal?      @db.Decimal(5, 2)
  turbidityNtu       Decimal?      @db.Decimal(7, 2)
  dissolvedOxygenMgl Decimal?      @db.Decimal(5, 2)
  source             ReadingSource @default(manual)
  enteredById        Int?
  enteredBy          User?         @relation(fields: [enteredById], references: [id])
  recordedAt         DateTime
  @@index([stationId, recordedAt])
}
```

Latitude and longitude come back from Prisma as Decimal. Convert to numbers (`Number(x)`) before sending JSON.

## B5. Business rules you must implement

**Reference code.** After inserting a report, set `referenceCode = "CHK-" + year + "-" + String(id).padStart(4, "0")`, for example `CHK-2026-0014`. Do this inside a transaction.

**Visibility.**
- Public endpoints return only reports with status `verified`, `in_progress` or `resolved`.
- Public endpoints must never return `reporterName`, `reporterContact`, `adminNote`, `handledBy`, `statusLog`.
- `GET /reports/track/:code` works for any status (including pending and rejected) but returns only code, status, category name, dates.

**Status changes (allowed transitions).**

| From | To |
|---|---|
| pending | verified, rejected |
| verified | in_progress, resolved |
| in_progress | resolved |
| rejected | pending (admin only, to reopen) |

Every change writes a `ReportStatusLog` row and sets `handledById` to the current user. Invalid transition returns 400.

**Report submission rules.**
- `categoryId` must exist. `description` 10 to 1000 characters. `latitude` and `longitude` required and inside the Chilika bounding box in A8 (else 400 with a clear message).
- `reporterName` max 80, `reporterContact` max 80, `locationName` max 120.
- Up to 3 photos, JPEG/PNG/WebP, 5 MB max each. Upload to Cloudinary folder `chilika/reports`, save `url` and `publicId`.
- **Spam protection:** rate limit `POST /reports` to 5 per IP per hour (429 after that). Accept a hidden field `website`; if it is not empty, pretend success (return 201) but save nothing (honeypot).
- If photo upload fails, return 500 and do not leave a half-saved report.

**Authentication.**
- Passwords hashed with bcrypt (10 rounds). Login error message is always the generic "Invalid email or password" (do not reveal which part is wrong). Inactive users cannot log in.
- JWT payload: `{ sub: userId, role }`, expires in `JWT_EXPIRES_IN`.
- `requireAuth` middleware reads the Bearer token, loads the user, rejects if inactive. `requireRole("admin")` and `requireRole("admin","verifier")` check the role.
- Never return `passwordHash`.

**Water-quality label (computed on the backend).** Grade only pH, dissolved oxygen (DO) and turbidity. Salinity is shown but not graded (Chilika salinity varies naturally by season and zone). For each available parameter:

| Parameter | good | moderate | poor |
|---|---|---|---|
| pH | 6.5 to 8.5 | 6.0 to 6.49 or 8.51 to 9.0 | below 6.0 or above 9.0 |
| DO (mg/L) | above 5 | 3 to 5 | below 3 |
| Turbidity (NTU) | below 25 | 25 to 100 | above 100 |

The overall label is the **worst** of the available parameters. If none of the three exist, label is `null`. **Person 4 will confirm these thresholds from a reliable source; keep them in one config file (`utils/waterQuality.js`) so they are easy to change.**

**Location water status.** For a location, `waterStatus` is the label of the latest reading of the most recently updated active station at that location, or `null`.

**Security checklist.** `helmet`, CORS only for `CLIENT_URL` (plus localhost in development), `express.json({ limit: "1mb" })`, Zod validation on every body and query, a central error handler that hides stack traces in production, global rate limit (for example 200 requests per 15 minutes per IP), and stricter limit on `/auth/login` (10 per 15 minutes).

## B6. Full API specification

### Health
| Method | Path | Access | Response |
|---|---|---|---|
| GET | `/health` | Public | `{ "status": "ok", "time": "..." }` |

### Auth
| Method | Path | Access | Body / Notes |
|---|---|---|---|
| POST | `/auth/login` | Public | Body `{ "email", "password" }`. Response: login shape in A9. 401 on failure. |
| GET | `/auth/me` | Logged in | Returns `{ "data": user }`. |
| POST | `/auth/logout` | Logged in | Returns 204. Client deletes the token (server blacklist not needed). |

### Users (admin only)
| Method | Path | Notes |
|---|---|---|
| GET | `/users` | List with `page`, `limit`. |
| POST | `/users` | Body `{ "name", "email", "password", "role" }`. Password min 8 characters. 409 if email exists. |
| PATCH | `/users/:id` | Body may contain `name`, `role`, `isActive`, `password`. An admin cannot deactivate or demote themselves. |

### Reports
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/report-categories` | Public | Returns all categories. |
| POST | `/reports` | Public | `multipart/form-data`: `categoryId`, `description`, `latitude`, `longitude`, `locationName?`, `reporterName?`, `reporterContact?`, `photos[]` (0 to 3), `website` (honeypot, must be empty). Returns **201** `{ "data": { "id", "referenceCode" } }`. |
| GET | `/reports/public` | Public | Query: `categoryId`, `from`, `to` (ISO dates), `bbox=minLng,minLat,maxLng,maxLat` (optional), `page`, `limit` (default 100 for map use, max 500). Public report shape. |
| GET | `/reports/track/:referenceCode` | Public | Tracking shape in A9. 404 if not found. |
| GET | `/reports` | Verifier, Admin | Query: `status`, `categoryId`, `severity`, `search` (matches reference code, description, location name), `from`, `to`, `sort` (`createdAt:desc` default), `page`, `limit`. |
| GET | `/reports/:id` | Verifier, Admin | Admin detail shape in A9. |
| PATCH | `/reports/:id/status` | Verifier, Admin | Body `{ "status", "severity?", "note?", "adminNote?" }`. Applies transition rules. Returns updated report. |
| DELETE | `/reports/:id` | Admin | Deletes report and its Cloudinary photos. Returns 204. |
| GET | `/reports/stats` | Verifier, Admin | See below. |
| GET | `/reports/export` | Admin | Optional: CSV of filtered reports. |

**`GET /reports/stats` response:**
```json
{ "data": {
  "total": 120,
  "byStatus": { "pending": 14, "verified": 40, "rejected": 6, "in_progress": 9, "resolved": 51 },
  "byCategory": [ { "categoryId": 2, "nameEn": "Plastic waste", "count": 35 } ],
  "byMonth": [ { "month": "2026-09", "count": 22 }, { "month": "2026-10", "count": 31 } ],
  "bySeverity": { "low": 20, "medium": 30, "high": 10 }
} }
```
`byMonth` covers the last 12 months.

### Explore content
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/locations` | Public | Query `type`. Includes `waterStatus`. Only `isActive`. |
| GET | `/locations/:id` | Public | Location plus `species` list and `listings` list. |
| POST | `/locations` | Admin | Create. |
| PATCH | `/locations/:id` | Admin | Update (also `isActive`). |
| DELETE | `/locations/:id` | Admin | Delete (or soft delete via `isActive=false`). |
| GET | `/species` | Public | Query `category`, `season` (contains), `search`, `locationId`. |
| GET | `/species/:id` | Public | Species shape with `locations`. |
| POST / PATCH / DELETE | `/species`, `/species/:id` | Admin | Body includes `locationIds: number[]` to set the links. |
| GET | `/listings` | Public | Query `type`, `locationId`, `search`. Only `isActive`. |
| GET | `/listings/:id` | Public | Listing shape. |
| POST / PATCH / DELETE | `/listings`, `/listings/:id` | Admin | Create, update, delete. |
| GET | `/guidelines` | Public | Ordered by `sortOrder`. |
| POST / PATCH / DELETE | `/guidelines`, `/guidelines/:id` | Admin | Manage. |
| POST | `/uploads` | Admin | `multipart/form-data` field `image` (one file, 5 MB). Uploads to Cloudinary folder `chilika/content`. Returns `{ "data": { "url", "publicId" } }`. Used by admin content forms. |

### Water quality
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/water/stations` | Public | Station shape with `latestReading` including `quality`. |
| GET | `/water/stations/:id/readings` | Public | Query `from`, `to`, `limit` (default 100). Sorted by `recordedAt` ascending for charts. Each reading includes `quality`. |
| POST | `/water/stations` | Admin | Body `{ name, locationId?, latitude, longitude }`. |
| PATCH | `/water/stations/:id` | Admin | Update, including `isActive`. |
| POST | `/water/readings` | Admin | Body `{ stationId, ph?, temperatureC?, salinityPpt?, turbidityNtu?, dissolvedOxygenMgl?, recordedAt }`. At least one value required. Validate ranges below. `source` set to `manual`. |
| POST | `/water/readings/ingest` | API key (future) | Reserved for IoT devices. Return 501 "Not implemented in Phase 1". Document the planned body: `{ stationId, readings: [...] }` with header `x-api-key`. |

**Allowed ranges for readings (reject outside):** pH 0 to 14, temperature 0 to 50, salinity 0 to 45, turbidity 0 to 3000, DO 0 to 20.

## B7. Seed script (`prisma/seed.js`)

1. Insert the 7 report categories (Odia names empty until Person 4 or 5 supplies them).
2. Create the admin user from `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`, plus one verifier for testing.
3. Read JSON files from `prisma/seed-data/` (locations, species, species-locations, listings, guidelines, stations, readings). Person 4 delivers these files. Make the script **idempotent** (running twice does not duplicate rows, use `upsert` or check existing).
4. Add 15 to 20 fake sample reports with random positions around Chilika (clearly marked as test data in the description) so the dashboard and map look alive during development. Remove them before final submission or keep them labelled as demo data.

## B8. Deployment

1. Create PostgreSQL on Neon or Supabase, copy the connection string.
2. Deploy `server/` to Render as a web service. Build command: `npm install && npx prisma generate && npx prisma migrate deploy`. Start command: `node src/server.js`. Add all environment variables.
3. Set `CLIENT_URL` to the Vercel URL (comma-separated if more than one) and allow it in CORS.
4. Render free tier sleeps after inactivity. Warn the team and, before the demo, open the API a few minutes early (or use a free uptime pinger).
5. Keep a database backup (`pg_dump`) before the final demo.

## B9. Testing you must do

- Postman collection with a folder per resource, saved in `docs/postman/`.
- Test cases: submit report with and without photos; with 4 photos (should fail); with a coordinate outside Chilika (should fail); with the honeypot filled (silently ignored); 6th report from the same IP in an hour (429); login with wrong password; verifier tries admin-only route (403); invalid status transition (400); public list never contains pending reports or personal data; water quality label for sample values in each band.

## B10. What you give to others and what you need

| You give | To | When |
|---|---|---|
| API contract (Postman collection + this spec) | Persons 2, 3, 4 | End of Week 1 |
| Running dev API on Render with seed data | Persons 2, 3, 4 | End of Week 2 |
| Seed data format notes | Person 4 | Week 1 |
| API docs and ER diagram data | Person 5 | Week 6 |

| You need | From | When |
|---|---|---|
| Seed content files (JSON or CSV) | Person 4 | Week 3 to 4 |
| Water thresholds confirmation | Person 4 | Week 2 |
| Odia names for categories | Person 4 or 5 | Week 2 |
| Bug reports in GitHub Issues | Person 5 | Weeks 5 to 7 |

## B11. Definition of done (backend)

- [ ] Every endpoint in B6 works and returns the shapes in A9
- [ ] Validation and error codes match A7
- [ ] No personal data in public responses (checked)
- [ ] Rate limits and honeypot working
- [ ] Seed script runs cleanly on an empty database
- [ ] Deployed, health check passes, CORS works from the deployed frontend
- [ ] Postman collection committed
- [ ] No secrets in the repo

## B12. Checklist for Week 1

- [ ] Repo, folders, README created and everyone invited
- [ ] Express and Prisma running locally
- [ ] Schema migrated, categories and admin seeded
- [ ] `/health` and `/auth/login` deployed
- [ ] Postman collection shared
- [ ] Frontend team confirmed field names with you

---

# PART A: PROJECT CONTEXT (identical in all five files)

## A1. What we are building

**Chilika EcoWatch** is a website where visitors, fishers and villagers report environmental problems at Chilika Lake (pollution, plastic waste, fish mortality, illegal activity, invasive weeds, wildlife sightings). Authorities verify and track those reports on a map. Tourists explore wildlife and find local homestays, boatmen and seafood restaurants. Water-quality data is entered manually in Phase 1 and the system is designed so IoT sensors can send data to the same place later.

## A2. Phase 1 scope (what we submit as the minor project)

**In scope**
1. Home page with intro, stats, latest verified reports, water status
2. Report submission (category, description, up to 3 photos, location by map pin or GPS, optional name and contact)
3. Report tracking by reference code
4. Public map of verified reports with filters
5. Admin and verifier login
6. Admin dashboard: report list, filters, detail, status change, notes, charts
7. User management (admin only)
8. Explore Chilika: species (dolphin, birds, fish), places and spotting locations
9. Directory: homestays, boats and guides, seafood restaurants (information and phone only)
10. Water-quality page with manual data entry by admin
11. Responsible-tourism guidelines
12. English and Odia language switch
13. Responsive design, mobile first

**Out of scope (Future Scope chapter only)**: IoT sensors, native mobile app and offline sync, booking and payments, AI image classification, SMS or WhatsApp alerts.

**Should-have if time allows**: email notification to admin on new report, CSV export, dark mode, saved report draft.

## A3. Team and ownership

| # | Role | Owns |
|---|---|---|
| 1 | Backend and database lead | `server/`, database, API, auth, uploads, deployment |
| 2 | Frontend: public site and reporting | Layout, shared UI components, i18n, Home, Report, Track, About |
| 3 | Frontend: admin dashboard and maps | Map components, public Map page, admin login, dashboard, reports management, users |
| 4 | Explore, content and water | All real content, Explore pages, Water page, admin content and water screens |
| 5 | UI/UX, QA and documentation | Figma design, design tokens, test plan, bug tracking, report, PPT, demo |

Everyone may ask anyone for help. Ownership means "you make sure it gets done and works", not "you do it alone".

## A4. Tech stack (final, do not change without a team vote)

| Layer | Choice |
|---|---|
| Frontend | React + Vite, React Router, Tailwind CSS, axios, react-hook-form, react-i18next |
| Maps | Leaflet + react-leaflet + OpenStreetMap tiles (free, no API key) |
| Charts | Recharts |
| Backend | Node.js + Express |
| Database | PostgreSQL with Prisma ORM |
| Auth | JWT + bcrypt |
| Validation | Zod |
| Image storage | Cloudinary free tier (via Multer on the server) |
| Hosting | Frontend on Vercel, backend on Render, database on Neon or Supabase |
| Tools | GitHub, GitHub Projects (task board), Postman or Thunder Client, Figma |

## A5. Repository structure

```
chilika-ecowatch/
  client/                      React app
    src/
      api/                     axios instance and one file per resource
      components/
        ui/                    Button, Input, Select, Card, Badge, Modal, Toast, Spinner  (Person 2)
        layout/                Header, Footer, LanguageSwitch, AdminLayout               (Person 2, Person 3)
        map/                   BaseMap, ReportMarkers, LocationPicker                    (Person 3)
        admin/                 DataTable, FormModal, StatusBadge                          (Person 3, Person 4)
      pages/
        public/                Home, Report, ReportSuccess, Track, About, NotFound        (Person 2)
        map/                   MapPage                                                     (Person 3)
        explore/               Explore, SpeciesDetail, PlaceDetail, Listings, Guidelines (Person 4)
        water/                 WaterPage                                                   (Person 4)
        admin/                 Login, Dashboard, Reports, ReportDetail, Users             (Person 3)
        admin/content/         Species, Locations, Listings, Guidelines, WaterStations    (Person 4)
      i18n/                    en.json, or.json, index.js                                 (Person 2)
      mocks/                   mock JSON used until the real API is ready
      hooks/  utils/
  server/
    src/
      routes/  controllers/  middleware/  services/  utils/
      prisma/                  schema.prisma, seed.js, seed-data/
  docs/                        plan, wireframes, report drafts, test plan
  README.md
```

## A6. Git and teamwork rules

- `main` is always working. Nobody pushes directly to `main`.
- Branch names: `feature/<area>-<short-name>`, for example `feature/report-form`, `fix/map-icon`.
- Open a pull request for every change. At least one teammate reviews before merging. Reviewer checks: it runs, it matches the design, no secrets committed.
- Commit small and often with clear messages, for example `Add report form validation`.
- Never commit passwords or API keys. Use `.env` locally and commit `.env.example` only.
- Use GitHub Issues and a GitHub Projects board with columns: Backlog, In progress, In review, Done. Every task has an owner.
- Weekly 30-minute team sync plus a short group-chat update when you finish something or get blocked.
- Frontend people use mock data until the real API is ready, so nobody waits for anyone.
- Environment variable for the frontend: `VITE_API_URL` (for example `http://localhost:5000/api/v1`), and `VITE_USE_MOCKS=true|false`.

## A7. API conventions (everyone must follow)

- Base path: `/api/v1`. All responses are JSON. Field names are **camelCase**.
- Protected routes need header `Authorization: Bearer <token>`.
- List response: `{ "data": [ ... ], "page": 1, "limit": 20, "total": 120 }`. Query params: `page` (default 1), `limit` (default 20, max 100).
- Single item response: `{ "data": { ... } }`.
- Error response: `{ "error": "Human readable message", "details": { "field": "problem" } }` with the right code: 400 validation, 401 not logged in, 403 not allowed, 404 not found, 409 conflict, 429 too many requests, 500 server error.
- Dates are ISO 8601 strings in UTC (for example `2026-10-20T08:30:00.000Z`).
- Bilingual content has two fields: `nameEn` and `nameOr` (same for `descriptionEn`, `descriptionOr`, `titleEn`, `titleOr`, `contentEn`, `contentOr`). The frontend shows the field for the selected language and falls back to English if the Odia field is empty.
- File uploads use `multipart/form-data`. Photos: field name `photos`, max 3, JPEG/PNG/WebP, max 5 MB each.

## A8. Shared reference data

**Report status**: `pending`, `verified`, `rejected`, `in_progress`, `resolved`. The public sees only `verified`, `in_progress`, `resolved`.

**Severity**: `low`, `medium`, `high` (set by verifier).

**Roles**: `admin`, `verifier`.

**Report categories (seed)**: Water pollution, Plastic waste, Fish mortality, Illegal fishing or encroachment, Invasive weeds, Wildlife sighting, Other.

**Location types**: `dolphin_spot`, `bird_spot`, `island`, `viewpoint`, `village`, `other`.

**Species categories**: `dolphin`, `bird`, `fish`, `other`.

**Listing types**: `homestay`, `boat`, `guide`, `restaurant`.

**Reading source**: `manual` (now), `sensor` (future).

**Water quality label**: `good`, `moderate`, `poor` (rules in Person 1 and Person 4 files; the label is computed by the backend so frontend never calculates it).

**Map defaults (Chilika)**: center about `[19.72, 85.32]`, zoom 10. Allowed report area (bounding box, confirm with a map): latitude 19.35 to 20.00, longitude 84.95 to 85.70.

## A9. Key JSON shapes (the contract between backend and frontend)

**Category**
```json
{ "id": 1, "nameEn": "Plastic waste", "nameOr": "", "icon": "trash" }
```

**Public report** (list `/reports/public`)
```json
{
  "id": 14,
  "referenceCode": "CHK-2026-0014",
  "category": { "id": 2, "nameEn": "Plastic waste", "nameOr": "", "icon": "trash" },
  "description": "Plastic bags floating near the jetty",
  "latitude": 19.6742,
  "longitude": 85.4281,
  "locationName": "Satapada jetty",
  "status": "verified",
  "severity": "medium",
  "photos": ["https://res.cloudinary.com/.../a.jpg"],
  "createdAt": "2026-10-19T06:10:00.000Z"
}
```

**Report tracking** (`/reports/track/:referenceCode`)
```json
{ "data": { "referenceCode": "CHK-2026-0014", "status": "in_progress", "categoryNameEn": "Plastic waste", "createdAt": "...", "updatedAt": "..." } }
```

**Admin report detail** (`/reports/:id`): public fields plus
```json
{
  "reporterName": "Optional",
  "reporterContact": "Optional",
  "adminNote": "Internal text",
  "handledBy": { "id": 2, "name": "Verifier One" },
  "statusLog": [
    { "oldStatus": "pending", "newStatus": "verified", "changedBy": "Verifier One", "note": "Photo matches location", "changedAt": "..." }
  ]
}
```

**Species**
```json
{ "id": 1, "category": "dolphin", "nameEn": "Irrawaddy dolphin", "nameOr": "", "scientificName": "Orcaella brevirostris",
  "descriptionEn": "...", "descriptionOr": "", "season": "Round the year", "conservationStatus": "Endangered",
  "imageUrl": "https://...", "imageCredit": "Photo: ...", "locations": [ { "id": 3, "nameEn": "Satapada", "nameOr": "" } ] }
```

**Location**
```json
{ "id": 3, "nameEn": "Satapada", "nameOr": "", "type": "dolphin_spot", "descriptionEn": "...", "descriptionOr": "",
  "latitude": 19.6, "longitude": 85.4, "bestSeason": "Nov to Feb", "imageUrl": "https://...", "imageCredit": "",
  "waterStatus": "good" }
```
`waterStatus` is `good`, `moderate`, `poor` or `null` if no reading exists for stations at that location.

**Listing**
```json
{ "id": 5, "type": "homestay", "name": "Lake View Homestay", "description": "...", "locationId": 3, "address": "...",
  "phone": "+91...", "priceInfo": "Rs 800 to 1500 per night", "latitude": 19.6, "longitude": 85.4,
  "imageUrl": "https://...", "imageCredit": "", "isVerified": true }
```

**Water station with latest reading**
```json
{ "id": 1, "name": "Satapada Station", "locationId": 3, "latitude": 19.6, "longitude": 85.4,
  "latestReading": { "ph": 7.8, "temperatureC": 27.0, "salinityPpt": 12.0, "turbidityNtu": 18.0,
                     "dissolvedOxygenMgl": 6.2, "recordedAt": "2026-10-18T05:00:00.000Z", "source": "manual", "quality": "good" } }
```

**Login**
```json
{ "data": { "token": "<jwt>", "user": { "id": 1, "name": "Admin", "email": "admin@example.com", "role": "admin" } } }
```
