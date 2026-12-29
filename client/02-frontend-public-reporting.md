# Person 2: Frontend, Public Site and Reporting

> **Project:** Chilika EcoWatch (Phase 1, website only)
> **Your area:** the public-facing website, layout, shared UI components, language switch (English and Odia), and the report submission flow
> **Why your work matters most:** the report form is the heart of the project, and your layout and components are used by everyone else.

---

# PART B: YOUR WORK

## B1. Your goals

1. Set up the `client/` app (Vite, React, Tailwind, Router, i18n) so the whole team can build on it by the end of Week 1.
2. Build the shared layout and UI components that Persons 3 and 4 will reuse.
3. Build the pages: Home, Report, Report Success, Track Report, About, Not Found.
4. Make the report form excellent on a phone: easy, fast, forgiving, works on weak networks.
5. Implement English and Odia translations for the whole site (structure and mechanism are yours, content help comes from Persons 4 and 5).

## B2. Week-by-week plan

| Week | Deliverables |
|---|---|
| 1 | Create Vite app in `client/`. Install and configure Tailwind, Router, axios, react-hook-form, react-i18next. Build Header, Footer, LanguageSwitch, route skeleton, mock data folder. Create basic UI components (Button, Input, Textarea, Select, Card, Badge, Modal, Toast, Spinner). Apply Person 5's design tokens when delivered. |
| 2 | Home page (with mock data). Report form UI with validation. Image picker with previews. Temporary lat/lng inputs until Person 3's `LocationPicker` is ready. i18n files for all strings built so far. |
| 3 | Connect report form to the real API (`POST /reports`). Success page. Error handling. Plug in `LocationPicker`. Track Report page. |
| 4 | Home page connected to real API (stats, latest reports, water status). About page. Language switch polish, Odia font and long-text checks. |
| 5 | Mobile polish, loading and empty states, accessibility pass, performance (image compression, lazy loading). Fix bugs from QA. |
| 6 | Integration testing with the real deployed backend, fix bugs, help Persons 3 and 4 with shared components. |
| 7 | Final polish, remove mocks, check production build, help with demo. |

## B3. Setup steps (Week 1)

```bash
cd client
npm create vite@latest . -- --template react
npm i react-router-dom axios react-hook-form react-i18next i18next browser-image-compression
npm i -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Create `client/.env.example`:
```
VITE_API_URL=http://localhost:5000/api/v1
VITE_USE_MOCKS=true
```

**Axios instance** (`src/api/client.js`): base URL from `VITE_API_URL`, attach `Authorization` header if a token exists in localStorage key `ecowatch_token`, and a response interceptor that returns a friendly error object `{ message, details, status }`. Persons 3 and 4 will import this file, so keep it stable.

**Mock mode:** in each `src/api/*.js` function, if `VITE_USE_MOCKS === "true"` return data from `src/mocks/*.json` after a short fake delay (300 ms). Use the JSON shapes from A9 exactly. This lets everyone work before the backend is ready.

**Fonts:** load `Inter` (Latin) and `Noto Sans Odia` (Odia) from Google Fonts, or install via `@fontsource`. Font stack: `Inter, "Noto Sans Odia", system-ui, sans-serif`.

## B4. Routes you own

| Path | Page | Notes |
|---|---|---|
| `/` | Home | |
| `/report` | Report form | |
| `/report/success` | Success | Receives code via router state or `?code=` |
| `/track` | Track report | Optional `?code=` prefilled |
| `/about` | About | |
| `*` | NotFound | |

You also own the **public layout** (Header, Footer) and provide an `AdminLayout` placeholder that Person 3 completes. Other people add their own routes in `src/App.jsx`; agree on one routes file early to avoid merge conflicts (for example `src/routes.jsx`, where each person adds lines in their own block).

## B5. Shared UI components you provide (by end of Week 2)

Keep them small, accessible, and documented with a short comment of props at the top of each file.

| Component | Props (main) |
|---|---|
| `Button` | `variant` (primary, secondary, danger, ghost), `size`, `loading`, `disabled`, `as` |
| `Input`, `Textarea`, `Select` | `label`, `error`, `hint`, `required`, standard input props; work with react-hook-form via `forwardRef` |
| `Card` | `title`, `image`, `footer`, `onClick` |
| `Badge` | `tone` (green, amber, red, blue, gray), text |
| `Modal` | `open`, `onClose`, `title`, children; closes on Escape, focus trap |
| `Toast` (simple provider + `useToast()`) | `toast.success(msg)`, `toast.error(msg)` |
| `Spinner`, `EmptyState`, `ErrorState` | message and optional retry |
| `Container`, `PageHeader` | consistent spacing and titles |
| `LanguageSwitch` | toggles `en` and `or`, stores choice |

Use colors, spacing and fonts from Person 5's design tokens. Put the tokens in `tailwind.config.js` (`theme.extend.colors` and so on) so nobody hardcodes hex values.

## B6. Page specifications

### B6.1 Home (`/`)

Sections in order:
1. **Hero:** large Chilika image, headline ("Protect Chilika Together"), two buttons: Report a Problem (to `/report`), Explore Chilika (to `/explore`).
2. **Stats strip:** total reports, resolved reports, number of water stations. Source: `GET /reports/stats` is admin only, so for the public stats use `GET /reports/public?limit=1` for `total`, `GET /reports/public?status=resolved` is not supported, so ask Person 1 for a small public endpoint `GET /stats/public` returning `{ totalVerified, totalResolved, stations }` (agree this in Week 1; until then use mock). 
3. **Latest verified reports:** 3 to 6 cards from `GET /reports/public?limit=6`, each with photo (or placeholder), category badge, place name, relative time ("2 days ago").
4. **Water quality today:** small cards for each station with quality badge (`GET /water/stations`). Link to `/water`.
5. **How it works:** three steps (Report, We verify, Action taken).
6. **Call to action** and Footer.

Handle loading (skeletons), empty (no reports yet) and error (retry button) for every data block.

### B6.2 Report form (`/report`)

**Fields**

| Field | Required | Rules |
|---|---|---|
| Category | Yes | Radio cards with icon, loaded from `GET /report-categories` |
| Description | Yes | 10 to 1000 characters, show live counter |
| Photos | No | Up to 3, JPEG/PNG/WebP. Show thumbnails, allow remove. On mobile open camera or gallery (`accept="image/*"`) |
| Location | Yes | Map with draggable pin (Person 3's `LocationPicker`) plus "Use my GPS" button. Must be inside the Chilika bounding box (A8); if outside, show a clear message |
| Place name | No | Max 120 characters, for example village or jetty name |
| Your name | No | Max 80 |
| Contact (phone or email) | No | Max 80. Show a note: "Only authorities can see this. It is never shown publicly." |
| Honeypot `website` | Hidden | Visually hidden input (not `display:none` only; use off-screen CSS), `tabIndex=-1`, `autoComplete="off"`. Send it as is |

**Behaviour**
- Use react-hook-form. Validate on blur and on submit. Show errors in the selected language.
- **GPS:** `navigator.geolocation.getCurrentPosition` with a 10 s timeout. Handle denied permission, timeout, and unavailable with friendly messages and fall back to the map pin.
- **Photos:** compress each image client-side with `browser-image-compression` (max about 1.5 MB, max width 1600 px) before upload. Reject unsupported types and files over 5 MB (original) with a message.
- **Submit:** build `FormData` (`categoryId`, `description`, `latitude`, `longitude`, `locationName`, `reporterName`, `reporterContact`, `website`, and `photos` appended once per file). `POST /reports`. Disable the button and show a spinner while sending. Show upload progress if possible (`onUploadProgress`).
- **Errors:** network error (keep the form data and show "Check your connection and try again"), 400 (show field details from `details`), 429 (too many reports, try later), 500 (generic).
- **Draft (should-have):** save text fields in `localStorage` key `ecowatch_report_draft` so a refresh or lost network does not lose the text. Clear after success.
- **On success:** go to `/report/success` with the reference code.

### B6.3 Success page (`/report/success`)

Thank-you message, big reference code with a **Copy** button, short explanation of what happens next (verification by authorities), buttons: Track this report, Submit another report, Back to Home. If someone opens the URL without a code, redirect to `/report`.

### B6.4 Track report (`/track`)

Input for reference code (format `CHK-YYYY-NNNN`, validate pattern). Calls `GET /reports/track/:code`. Shows a status timeline: Submitted, Verified or Rejected, In progress, Resolved, with the current step highlighted, and the dates. Friendly message for 404 ("We could not find this code, please check it"). Do not show any personal data.

### B6.5 About (`/about`)

Static content: purpose of the project, about Chilika (facts from Person 4), how reports are handled and the privacy statement (what we store, who sees it), team names, contact email, and a short "Future plans" note (sensors and mobile app).

### B6.6 NotFound

Friendly 404 with a link home.

### B6.7 Header and Footer

Header: logo, links (Home, Report, Map, Explore, Water, About), language switch, hamburger menu on mobile. Highlight the active link. A small "Admin login" link in the footer only (not in the main header). Footer: links, short text, copyright, credits for photos.

## B7. Internationalisation (English and Odia)

- Use `react-i18next`. Files: `src/i18n/en.json` and `src/i18n/or.json`. Initialise in `src/i18n/index.js`, default `en`, store choice in `localStorage` key `ecowatch_lang`, set `<html lang="en|or">`.
- Key naming: `section.element`, for example `report.form.description.label`, `common.submit`, `nav.home`. Do not put sentences inside code, always use keys.
- Provide the structure and all English strings. Odia translations are written by Person 4 and Person 5 (Person 5 reviews). Until then, missing Odia keys fall back to English (`fallbackLng: "en"`).
- For API content, use a helper `pickLang(item, "name")` that returns `item.nameOr` when language is Odia and the value is non-empty, else `item.nameEn`. Put it in `src/utils/lang.js` so Persons 3 and 4 use the same helper.
- Test Odia: long words wrap, buttons do not overflow, the font loads, line-height is comfortable (Odia needs a bit more).
- Dates: format with `Intl.DateTimeFormat` using the selected language and a relative-time helper in `src/utils/date.js`.

## B8. API endpoints you use

| Purpose | Request |
|---|---|
| Categories | `GET /report-categories` |
| Submit report | `POST /reports` (multipart) |
| Track | `GET /reports/track/:referenceCode` |
| Latest reports | `GET /reports/public?limit=6` |
| Water status cards | `GET /water/stations` |
| Public stats | `GET /stats/public` (to be agreed with Person 1) |

Exact shapes are in A9. If something does not match, tell Person 1 in the group chat and open a GitHub Issue, do not silently work around it.

## B9. Quality requirements

- **Responsive:** design for 360 px width first, then 768 px, then 1280 px. No horizontal scroll.
- **Touch:** buttons and inputs at least 44 px high. Enough spacing between tappable items.
- **Accessibility:** every input has a label, images have `alt` text, colour contrast at least 4.5:1, visible focus outline, forms usable with keyboard, error messages linked with `aria-describedby`, `aria-live` for toasts.
- **Performance:** lazy-load images (`loading="lazy"`), lazy-load route pages with `React.lazy`, compress uploads, avoid large images in the hero (use a resized version).
- **Slow network:** loading states everywhere; retry buttons; do not block the page if a section fails.
- **Security:** never put secrets in the frontend; never render API text as HTML (React escapes by default, do not use `dangerouslySetInnerHTML`).

## B10. What you give to others and what you need

| You give | To | When |
|---|---|---|
| Running Vite app, routes file, axios client, `pickLang`, i18n setup | Persons 3, 4 | End of Week 1 |
| Shared UI components | Persons 3, 4 | End of Week 2 |
| List of UI strings for Odia translation | Persons 4, 5 | Week 3 and after each new page |
| Completed pages for QA | Person 5 | From Week 3 |

| You need | From | When |
|---|---|---|
| Design tokens, wireframes and Figma | Person 5 | End of Week 1 |
| API contract, dev API | Person 1 | Week 1 to 2 |
| `LocationPicker` map component | Person 3 | End of Week 2 |
| Odia translations | Persons 4, 5 | Week 3 onwards |
| Real text and photos for Home and About | Person 4 | Week 4 |

## B11. Definition of done (your part)

- [ ] All routes in B4 work on mobile and desktop and match Figma
- [ ] A visitor can submit a report with photos and receives a reference code
- [ ] The tracking page shows the right status
- [ ] English and Odia both work on every page you built
- [ ] Loading, empty and error states exist for every data block
- [ ] Mock mode is switchable by environment variable and real mode works
- [ ] Lighthouse mobile scores: accessibility 90 or more, best practices 90 or more
- [ ] No console errors, no secrets, no unused mock data in production

## B12. Checklist for Week 1

- [ ] `client/` app runs for everyone with `npm install && npm run dev`
- [ ] Tailwind, Router, i18n, axios configured
- [ ] Header, Footer, LanguageSwitch built
- [ ] Routes file created and shared
- [ ] Mock mode works
- [ ] First 8 shared UI components pushed
- [ ] Agreed with Person 1 about `/stats/public`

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
