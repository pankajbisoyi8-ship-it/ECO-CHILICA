# Person 3: Frontend, Admin Dashboard and Maps

> **Project:** Chilika EcoWatch (Phase 1, website only)
> **Your area:** all map components, the public Map page, admin login, admin dashboard, report management, and user management
> **Why your work matters:** this is how authorities act on reports. Your map components are also used by the report form (Person 2) and the Explore pages (Person 4).

---

# PART B: YOUR WORK

## B1. Your goals

1. Build reusable map components early so Persons 2 and 4 can use them.
2. Build the public Map page where anyone can see verified reports.
3. Build the admin area: login, dashboard with charts, report list, report detail with verification workflow, and user management.
4. Make the admin screens fast and clear for people who process many reports.

## B2. Week-by-week plan

| Week | Deliverables |
|---|---|
| 1 | Learn react-leaflet. Build `BaseMap` with correct Chilika view and the fixed marker icons. Build admin login screen and `AdminLayout` (sidebar, top bar). Auth context and protected-route guard using mock login. |
| 2 | `LocationPicker` (draggable pin plus GPS button) delivered to Person 2. `ReportMarkers` with clustering and popups. Admin report list table with mock data, filters and pagination UI. |
| 3 | Connect login and reports list to the real API. Report detail page with photos, map pin, status actions, notes, history. |
| 4 | Public Map page with filters and side panel. Dashboard with stat cards and charts. User management page. |
| 5 | Polish: confirmations, toasts, empty and error states, mobile admin layout, performance with many markers. Optional CSV export button. Fix bugs from QA. |
| 6 | Integration testing with real backend and real data, role checks (verifier versus admin), fix bugs. |
| 7 | Final polish, demo data checked, help with demo and report screenshots. |

## B3. Setup notes

```bash
cd client
npm i leaflet react-leaflet react-leaflet-cluster recharts date-fns
```

- Import Leaflet CSS once: `import "leaflet/dist/leaflet.css"` in `main.jsx`.
- **Known Vite issue:** default Leaflet marker images break. Fix by importing the icon images and setting `L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl })` in `BaseMap`, or use your own coloured `L.divIcon` markers (recommended, so you can colour by category).
- Tile layer: `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` with attribution text "© OpenStreetMap contributors" (required, always visible).
- Use Person 2's axios client (`src/api/client.js`), UI components, and `pickLang` helper.
- Mock data in `src/mocks/` for reports, stats and users until the backend is ready (`VITE_USE_MOCKS`).

## B4. Map components (`src/components/map/`)

### BaseMap
Props: `center` (default `[19.72, 85.32]`), `zoom` (default 10), `height` (CSS), `children`, `className`. Renders `MapContainer` and `TileLayer`, handles the icon fix. Ensure it has an explicit height, otherwise Leaflet shows nothing.

### LocationPicker (**deliver to Person 2 by end of Week 2**)
Props: `value` (`{ lat, lng }` or null), `onChange({ lat, lng })`, `height`, `showGpsButton` (default true).
- Click on map sets the pin; the pin is draggable; updates `onChange` on drag end.
- "Use my GPS" button calls `navigator.geolocation` (10 s timeout), centres the map and sets the pin; show a friendly error if denied.
- Optional: show a warning if the pin is outside the Chilika bounding box (A8).
- Works with touch (large enough pin, no accidental map drag while placing).
- Must work inside a react-hook-form `Controller`.

### ReportMarkers
Props: `reports`, `onSelect(report)`, `selectedId`. Marker colour or icon by category (use a small palette from Person 5), clustered with `react-leaflet-cluster`, popup with photo thumbnail, category, date, and a "View details" link/button. Highlight the selected marker.

### Other reusable markers (used later by Person 4)
`PlaceMarkers` (locations) and `StationMarkers` (water stations) with the same props style. Build them last (Week 5) or give Person 4 a short example so they can make them.

## B5. Pages you own

| Path | Page | Access |
|---|---|---|
| `/map` | Public Map | Everyone |
| `/admin/login` | Admin login | Everyone |
| `/admin` | Dashboard | Logged in (admin, verifier) |
| `/admin/reports` | Reports list | Logged in |
| `/admin/reports/:id` | Report detail | Logged in |
| `/admin/users` | User management | **Admin only** |

Person 4 adds `/admin/content/*` and `/admin/water` inside your `AdminLayout`, so leave a clear place in the sidebar and routes for them.

## B6. Page specifications

### B6.1 Public Map (`/map`)

- Full-width map with filter bar: Category (multi-select or dropdown), Date range (last 7 days, 30 days, 12 months, custom), and a toggle to show Resolved reports.
- Data: `GET /reports/public` with filters. Load up to 500 at once; if more, request by `bbox` on map move (debounced 500 ms).
- Marker click opens a **side panel** (bottom sheet on mobile) with photo carousel, category, description, place name, status badge, date. No personal data.
- Legend for categories. Count of reports shown ("42 reports").
- Empty state when filters return nothing. Loading state while fetching. Error state with retry.
- Mobile: filters collapse into a "Filters" button opening a drawer.

### B6.2 Admin login (`/admin/login`)

Email and password fields, show or hide password, error "Invalid email or password", loading state. `POST /auth/login`. On success store token in `localStorage` (`ecowatch_token`) and user in an `AuthContext`, then redirect to the page the user originally wanted or `/admin`. If already logged in, redirect to `/admin`. (For a student project localStorage is acceptable; mention in the report that production systems would use httpOnly cookies.)

### B6.3 Auth, guards and layout

- `AuthContext` with `user`, `login()`, `logout()`, `loading`. On app start call `GET /auth/me` if a token exists.
- `ProtectedRoute` (redirect to login if no user) and `RoleRoute roles={["admin"]}` (show a 403 page for others).
- Axios response interceptor: on 401 clear token and redirect to `/admin/login` with a "Session expired" message.
- `AdminLayout`: sidebar with Dashboard, Reports, Content (Person 4), Water (Person 4), Users (admin only), top bar with user name, role badge and Logout. Collapsible sidebar on mobile.

### B6.4 Dashboard (`/admin`)

- **Stat cards:** Pending (highlighted), Verified, In progress, Resolved, Rejected, Total. Clicking a card goes to the reports list filtered by that status.
- **Charts (Recharts):** reports by category (bar or horizontal bar), reports per month for the last 12 months (line or bar), status distribution (donut), severity distribution (small bar). Use category and status colours consistently.
- **Latest pending reports:** small table of the 5 newest pending reports with a "Review" button.
- Data from `GET /reports/stats` (shape in Person 1's file, section B6) and `GET /reports?status=pending&limit=5`.

### B6.5 Reports list (`/admin/reports`)

- Table columns: Reference code, Category, Place, Status badge, Severity, Submitted (date), Handled by, Actions (View).
- Filters: Status, Category, Severity, Date range, Search box (matches code, description, place). Filters stored in the URL query string so refresh and back button keep them.
- Sorting by date, server pagination (20 per page), page size selector.
- Row click opens detail. Pending rows slightly highlighted. On mobile the table becomes a card list.
- Use a reusable `DataTable` component in `components/admin/` (columns config, loading, empty, pagination). **Person 4 will reuse it for content screens, so build it generic.**
- Optional: export CSV button (admin) calling `GET /reports/export`.

### B6.6 Report detail (`/admin/reports/:id`)

Layout: header with reference code and current status badge. Two columns on desktop, stacked on mobile.
- **Left:** photo gallery with lightbox, category, full description, place name, submitted date, reporter name and contact (visible here only; show "Anonymous" if empty).
- **Right:** map with the pin (zoomed to about level 14), coordinates with a "Copy coordinates" and "Open in Google Maps" link.
- **Action panel:**
  - Severity selector (Low, Medium, High).
  - Internal note textarea (`adminNote`), plus a note for the status change.
  - Buttons depend on the current status, following the allowed transitions: pending gives **Verify** and **Reject**; verified gives **Mark in progress** and **Mark resolved**; in progress gives **Mark resolved**; rejected gives **Reopen** (admin only). Ask for confirmation in a modal for Reject and Resolve. Call `PATCH /reports/:id/status`.
  - **Delete report** (admin only, danger button, confirmation, for spam).
- **History timeline:** from `statusLog` (who, what, when, note).
- After any action show a toast and refresh the data. Prevent double clicks (loading state).

### B6.7 User management (`/admin/users`, admin only)

- Table: name, email, role, active status, created date.
- **Add user** modal: name, email, password (min 8 characters, with strength hint), role. `POST /users`.
- **Edit** modal: name, role. **Activate or deactivate** toggle. **Reset password** option. `PATCH /users/:id`.
- You cannot deactivate or demote yourself (disable those controls and show a hint).
- Show server errors (for example 409 email exists).

## B7. API endpoints you use

| Purpose | Request |
|---|---|
| Login, current user | `POST /auth/login`, `GET /auth/me` |
| Public map data | `GET /reports/public` (filters `categoryId`, `from`, `to`, `bbox`, `limit`) |
| Categories | `GET /report-categories` |
| Admin list | `GET /reports` (filters `status`, `categoryId`, `severity`, `search`, `from`, `to`, `sort`, `page`, `limit`) |
| Admin detail | `GET /reports/:id` |
| Change status | `PATCH /reports/:id/status` body `{ status, severity?, note?, adminNote? }` |
| Delete | `DELETE /reports/:id` |
| Stats | `GET /reports/stats` |
| Users | `GET /users`, `POST /users`, `PATCH /users/:id` |

All shapes are in A9 and in Person 1's file. Test accounts come from the seed script (admin and verifier).

## B8. Quality requirements

- **Security in the UI:** hide admin links from non-admins and rely on the server for real security (the UI is not protection). Never log tokens to the console. Admin pages are not indexed (`<meta name="robots" content="noindex">`).
- **Responsive:** admin must be usable on a tablet and phone (a verifier may check reports from a phone).
- **Performance:** cluster markers, debounce filters, paginate tables, memoize marker lists, lazy-load the charts and map pages with `React.lazy`.
- **Accessibility:** keyboard-accessible tables and modals, status shown with text as well as colour, map has a list alternative (the reports list), `alt` text for photos.
- **Language:** the public Map page supports English and Odia through `react-i18next` (Person 2 provides the setup). The admin area can be English only in Phase 1.

## B9. What you give to others and what you need

| You give | To | When |
|---|---|---|
| `BaseMap` and `LocationPicker` | Person 2 | End of Week 2 |
| `DataTable`, `FormModal`, `StatusBadge`, `AdminLayout` with sidebar slots | Person 4 | End of Week 2 |
| `PlaceMarkers`, `StationMarkers` (or an example) | Person 4 | Week 4 to 5 |
| Screens ready for testing | Person 5 | From Week 3 |

| You need | From | When |
|---|---|---|
| UI components (Button, Input, Modal, Toast), layout shell, i18n | Person 2 | Week 1 to 2 |
| Auth endpoints, report endpoints, test users | Person 1 | Week 2 to 3 |
| Admin and map wireframes, colour palette for categories and status | Person 5 | End of Week 1 |

## B10. Definition of done (your part)

- [ ] A verifier can log in, filter pending reports, open one, verify or reject it, and see it in the history
- [ ] A verified report appears on the public map; a rejected or pending one does not
- [ ] Admin can manage users; verifier cannot open `/admin/users`
- [ ] Dashboard charts match the data
- [ ] `LocationPicker` is used by the report form without bugs on a real phone
- [ ] Map works with 500 markers without lag
- [ ] All screens have loading, empty and error states
- [ ] No console errors; tokens not logged

## B11. Checklist for Week 1

- [ ] react-leaflet map shows Chilika with correct tiles and attribution
- [ ] Marker icon fix done
- [ ] Admin login screen built (mock mode)
- [ ] `AdminLayout` with sidebar built
- [ ] `AuthContext` and route guards sketched
- [ ] Agreed the `LocationPicker` props with Person 2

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
