# Person 4: Explore Chilika, Content and Water Quality

> **Project:** Chilika EcoWatch (Phase 1, website only)
> **Your area:** all real content (text, photos, data), the Explore pages, the Water-quality page, and the admin screens that manage content and water data
> **Why your work matters:** a website with empty pages looks unfinished. Your content and the water-quality data make the project feel real and make the eco-tourism half of the idea visible.

---

# PART B: YOUR WORK

## B1. Your goals

1. Collect accurate, well-sourced content about Chilika and deliver it to Person 1 in the seed format by Week 4.
2. Build the public Explore pages (wildlife, places, stays, boats and guides, restaurants, guidelines) and the Water-quality page.
3. Build the admin screens to add, edit and delete content and to enter water readings.
4. Confirm the water-quality thresholds from a reliable source.
5. Provide Odia text for your content.

You have a mix of research and coding. Start the research in Week 1 because it takes the longest.

## B2. Week-by-week plan

| Week | Deliverables |
|---|---|
| 1 | Create the content tracker (spreadsheet) with all tables and columns (see B4). Start collecting species and locations. Find sources for water-quality thresholds. Agree seed file format with Person 1. |
| 2 | 10 species and 8 locations drafted in English with photos and credits. Confirm thresholds (send to Person 1). Study wireframes from Person 5. Build Explore tabs skeleton in mock mode. |
| 3 | Species and Places pages (list, filters, detail) in mock mode. Collect 15 to 20 listings with permission. Start Odia names and short Odia descriptions. Guidelines text drafted. |
| 4 | **Deliver seed JSON files to Person 1.** Listings pages, Guidelines page, Water page with chart (mock). Connect public pages to the real API as soon as it is available. |
| 5 | Admin content screens (CRUD for locations, species, listings, guidelines) and water admin (stations, add reading). Connect everything to the real API. |
| 6 | Add more real water readings (at least 10 per station over different dates, or clearly labelled sample data). Odia review with Person 5. Bug fixes. |
| 7 | Final content check (spelling, facts, photo credits), final polish, help prepare demo. |

## B3. Content you must collect

Targets are minimums for a convincing Phase 1. **Verify every fact from at least one reliable source** (for example Chilika Development Authority website, Odisha Forest and Environment Department, Ramsar site information, Wildlife Institute of India, Zoological Survey of India, reputable news, research papers). Wikipedia is fine as a starting point but check its references. Keep the source URL for each item in your tracker (not on the site, but in `docs/content-sources.md` for the report).

### B3.1 Species (10 to 15)

| Group | Count | Ideas to research (verify names and details) |
|---|---|---|
| Dolphin | 1 to 2 | Irrawaddy dolphin; also ask whether other dolphin species are recorded at the sea mouth |
| Birds | 5 to 7 | Migratory waterfowl and waders that visit in winter, plus resident species (for example flamingos, pelicans, ducks, herons, waders). Pick species that are well documented at Chilika or Nalabana |
| Fish and seafood | 4 to 6 | Commercially important lagoon fish, prawns and crabs that appear in local cuisine (check local names too) |

For each: English name, Odia name, scientific name, short description (60 to 120 words), best season to see or eat, conservation status (use IUCN category if available, otherwise leave empty), where it can be found (link to locations), one photo with credit.

### B3.2 Locations and spotting places (8 to 10)

Examples to research: Satapada, Barkul, Rambha, Balugaon, Kalijai island, Nalabana bird sanctuary, Mangalajodi, the sea mouth area, and well-known islands. Verify names, spellings, what you can see there, best months, how to reach, and responsible-visit tips.

For each: English and Odia name, type (see A8), description (80 to 150 words), best season, **latitude and longitude** (take from OpenStreetMap or Google Maps by right-clicking the point; 5 to 6 decimals), one photo with credit.

### B3.3 Listings: homestays, boats and guides, restaurants (15 to 20 in total)

- **Permission and privacy:** publish a real person's or business's phone number only with their **consent**. Ask in person or by phone. If you cannot get 15 real consented listings, use a mix of real consented ones and a few clearly marked sample entries (name them "Sample Homestay" and set `isVerified=false`), and say so honestly in the report and on the About page. Never invent a real-looking business or phone number.
- For each: type, name, description (30 to 80 words), area (link to a location), address, phone, price information (range, for example "Rs 800 to 1500 per night"; for boats "per boat per trip"), optional coordinates, photo with credit, `isVerified` (true only if someone on the team confirmed it exists).
- Aim for about 5 homestays, 5 boat or guide operators, 5 restaurants or seafood places. Mix locations.
- Important for boats: do not claim a boatman is "licensed" unless you saw proof. Use wording such as "Ask for the boat licence and life jackets" in the guidelines instead.

### B3.4 Responsible-tourism guidelines (6 to 10 items)

Short items with a title and 1 to 3 sentences each. Topics to cover: keep boat distance from dolphins and birds, no loud noise or drones near bird areas, no plastic or littering, life jackets, do not feed wildlife, buy from local sellers, respect fishing nets and community spaces, how to report problems (link to the report form), safety in monsoon, no collecting shells or eggs. Base them on official advice where possible.

### B3.5 Water stations and readings

- **Stations:** 3 to 5 stations at real places (for example near different sectors of the lake). Name, linked location, coordinates.
- **Readings:** pH, temperature, salinity, turbidity, dissolved oxygen, date and time. Real source options: published reports and datasets from the Chilika Development Authority or research papers (cite them), or your own field measurements if you have a low-cost kit. **If you use sample numbers, label them clearly as sample data** in the interface note and the report. Provide at least 10 readings per station over different dates so the trend chart looks meaningful.
- **Thresholds:** find a reliable reference for pH, dissolved oxygen and turbidity limits for aquatic life or surface water (for example CPCB water-quality criteria, standard water-quality guidelines). Send the confirmed table and the source to Person 1 by end of Week 2. The default table is in Person 1's file, section B5.

### B3.6 Photos and licensing

- Use your own photos where possible. Otherwise use images with a clear licence (Wikimedia Commons, Unsplash and similar) and **record the author and licence** in `imageCredit`, for example "Photo: Name, CC BY-SA 4.0, Wikimedia Commons".
- Do not copy images from random websites or from tourism brochures without permission.
- Resize photos to about 1600 px width and under 500 KB before uploading (squoosh.app is a free tool).

### B3.7 Odia text

Write Odia names and short descriptions with someone fluent (a teammate, family member, or a local contact). Machine translation alone is not enough, ask Person 5 or a native speaker to review. Keep sentences short and simple. Leave the Odia field empty if you are not sure; the site falls back to English.

## B4. Content tracker and seed files

Keep one spreadsheet (Google Sheets) with one tab per table below. In Week 4 export each tab to JSON (or CSV, agree with Person 1) into `server/src/prisma/seed-data/`.

| File | Columns |
|---|---|
| `locations` | `key`, `nameEn`, `nameOr`, `type`, `descriptionEn`, `descriptionOr`, `latitude`, `longitude`, `bestSeason`, `imageUrl`, `imageCredit` |
| `species` | `key`, `category`, `nameEn`, `nameOr`, `scientificName`, `descriptionEn`, `descriptionOr`, `season`, `conservationStatus`, `imageUrl`, `imageCredit` |
| `species-locations` | `speciesKey`, `locationKey` |
| `listings` | `type`, `name`, `description`, `locationKey`, `address`, `phone`, `priceInfo`, `latitude`, `longitude`, `imageUrl`, `imageCredit`, `isVerified` |
| `guidelines` | `titleEn`, `titleOr`, `contentEn`, `contentOr`, `sortOrder` |
| `stations` | `key`, `name`, `locationKey`, `latitude`, `longitude` |
| `readings` | `stationKey`, `ph`, `temperatureC`, `salinityPpt`, `turbidityNtu`, `dissolvedOxygenMgl`, `recordedAt` (ISO date) |

`key` is a short unique text you invent (for example `satapada`, `irrawaddy-dolphin`) used to link rows between files, because database ids do not exist yet. Image files: upload them to Cloudinary (ask Person 1 for the account or the `/uploads` endpoint) and paste the URLs; until then you may use placeholder URLs.

## B5. Public pages you build

Use Person 2's UI components, layout and `pickLang` helper, and Person 3's map components. Follow Person 5's Figma designs.

| Path | Page |
|---|---|
| `/explore` | Explore home with tabs: Wildlife, Places, Stay, Boats and Guides, Eat |
| `/explore/species/:id` | Species detail |
| `/explore/places/:id` | Place detail |
| `/guidelines` | Responsible-tourism guidelines |
| `/water` | Water quality |

### B5.1 Explore home (`/explore`)

- Tabs (URL keeps the tab, for example `/explore?tab=wildlife`). Mobile: horizontally scrollable tabs.
- **Wildlife tab:** group filter (All, Dolphin, Birds, Fish), season filter (month or season dropdown), search box. Card grid: photo, name, season chip, conservation status badge. Click opens the detail.
- **Places tab:** cards with photo, name, type badge, best season, **water-status badge** (Good, Moderate, Poor, or "No data"). A "Show on map" toggle that displays `PlaceMarkers` (Person 3).
- **Stay, Boats and Guides, Eat tabs:** listing cards: photo, name, area, price info, **Call** button (`tel:` link), "Verified" badge when `isVerified`, and the water-status badge of the linked place. Filter by area. A small note: "Information only. Please contact the provider directly. Booking online is planned for the future."
- Loading skeletons, empty and error states everywhere.

### B5.2 Species detail

Large photo with credit, names (English, Odia, scientific), description, season, conservation status, "Where to see it" list linking to place pages, "Tips" (link to guidelines).

### B5.3 Place detail

Photo with credit, description, best season, small map with the pin, current water status with a link to the Water page for that station, species seen here, listings nearby (homestays, boats, restaurants linked to this place), and the "Responsible visit" tips (top 3 guidelines).

### B5.4 Guidelines (`/guidelines`)

Ordered list of cards or an accordion with the title and content, with icons. Link to the report form: "See a problem? Report it."

### B5.5 Water quality (`/water`)

- Station selector (dropdown or map markers using `StationMarkers`).
- **Latest reading card:** pH, temperature, salinity, turbidity, dissolved oxygen with units and the date/time, and a large **quality badge** (Good, Moderate, Poor) coloured and also written. A short "What does this mean?" explanation for each parameter (one line each, for non-experts).
- **Trend chart (Recharts):** line chart for the selected parameter (selector) over time, with the date-range filter (last 30 days, 6 months, all). Show shaded good range if possible.
- **Disclaimer note (always visible):** "Phase 1 shows manually entered data. Live sensor data is planned for a future version." If any data is sample data, also say "Includes sample data for demonstration."
- Handle stations without readings ("No readings yet").
- The quality label comes from the API (`quality`), never calculate it in the frontend.

## B6. Admin screens you build

Place them in Person 3's `AdminLayout` sidebar under "Content" and "Water". Use Person 3's `DataTable`, `FormModal` and `StatusBadge`, and Person 2's form components. All of these routes require login (admin only).

| Path | Screen |
|---|---|
| `/admin/content/locations` | Locations table and form |
| `/admin/content/species` | Species table and form (multi-select for linked locations) |
| `/admin/content/listings` | Listings table and form (type filter) |
| `/admin/content/guidelines` | Guidelines table and form (order with up and down buttons or a number field) |
| `/admin/water` | Stations table and form; per station: readings table and **Add reading** form |

**Form details**
- Every form: required-field validation, bilingual fields side by side (English and Odia), image upload using `POST /uploads` (shows preview, returns the URL to save in `imageUrl`) plus a text field for `imageCredit`, Save and Cancel, success and error toasts, confirmation modal for delete.
- Location form includes a `LocationPicker` map (Person 3) to choose coordinates.
- **Add reading form:** station (preselected), date and time (defaults to now), the five values with units and allowed ranges: pH 0 to 14, temperature 0 to 50, salinity 0 to 45, turbidity 0 to 3000, DO 0 to 20. At least one value is required. After saving, the quality label returned by the API is shown in the table. Provide **Import CSV** as a should-have (columns as in `readings`).
- Tables support search, filter by type, and pagination.

## B7. API endpoints you use

| Purpose | Request |
|---|---|
| Locations | `GET /locations`, `GET /locations/:id`, `POST/PATCH/DELETE /locations` |
| Species | `GET /species`, `GET /species/:id`, `POST/PATCH/DELETE /species` (body includes `locationIds`) |
| Listings | `GET /listings`, `GET /listings/:id`, `POST/PATCH/DELETE /listings` |
| Guidelines | `GET /guidelines`, `POST/PATCH/DELETE /guidelines` |
| Image upload | `POST /uploads` (admin, field `image`) |
| Water | `GET /water/stations`, `GET /water/stations/:id/readings`, `POST /water/stations`, `PATCH /water/stations/:id`, `POST /water/readings` |

Shapes for Species, Location, Listing and Water station are in A9. Query filters are in Person 1's file, section B6.

## B8. Quality requirements

- **Accuracy:** no unverified claims. When unsure, leave it out or mark it as "to confirm". Wrong facts in a nature or tourism project hurt credibility.
- **Ethics:** do not publish exact nesting or breeding spots of endangered species, no private phone numbers without consent, no photos of identifiable people without permission.
- **Accessibility:** alt text for every image (use the species or place name), readable text sizes, colour plus text for status badges.
- **Language:** every public string in English and Odia through i18n keys; content fields use `nameEn/nameOr` with the `pickLang` helper.
- **Performance:** lazy-load images, paginate long lists, small images.

## B9. What you give to others and what you need

| You give | To | When |
|---|---|---|
| Confirmed water-quality thresholds and source | Person 1 | End of Week 2 |
| Seed JSON or CSV files | Person 1 | Week 4 |
| Odia strings and content, list of sources | Persons 2, 5 | Weeks 3 to 6 |
| Facts for the About page and report | Persons 2, 5 | Week 3 to 4 |
| Photos with credits | Everyone | Week 3 to 4 |

| You need | From | When |
|---|---|---|
| Seed format, upload account or endpoint | Person 1 | Week 1 to 4 |
| UI components and layout | Person 2 | Week 2 |
| `DataTable`, `FormModal`, `LocationPicker`, `PlaceMarkers`, `StationMarkers` | Person 3 | Weeks 2 to 5 |
| Wireframes for Explore, Water, admin content | Person 5 | End of Week 1 |

## B10. Definition of done (your part)

- [ ] At least 10 species, 8 locations, 15 listings, 6 guidelines, 3 stations with at least 10 readings each, all in the database
- [ ] Every item has a photo with credit or a placeholder agreed with Person 5
- [ ] Every fact has a source in `docs/content-sources.md`
- [ ] Public pages work in English and Odia (Odia reviewed)
- [ ] Water page shows latest values, quality badge and a trend chart, with the disclaimer
- [ ] Admin can add, edit and delete every content type and add a water reading
- [ ] Consent confirmed for all published contact details; sample data is labelled

## B11. Checklist for Week 1

- [ ] Content tracker spreadsheet created with all tabs and columns
- [ ] 5 species and 4 locations drafted with sources
- [ ] Sources for water-quality thresholds found
- [ ] Seed format agreed with Person 1
- [ ] Contacts list started for homestays, boatmen, restaurants (with consent plan)
- [ ] Odia reviewer identified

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
