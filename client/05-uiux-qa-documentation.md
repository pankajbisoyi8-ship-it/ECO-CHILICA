# Person 5: UI/UX Design, QA and Documentation

> **Project:** Chilika EcoWatch (Phase 1, website only)
> **Your area:** visual design and design system, testing and bug tracking, project report, presentation and demo
> **Why your work matters:** your designs decide how the project looks and feels, your testing decides whether it works, and your documents decide the marks. You are also the team's coordinator for the final submission.

---

# PART B: YOUR WORK

## B1. Your goals

1. Deliver wireframes, a design system and Figma screens in Week 1 so frontend people can build with confidence.
2. Keep the whole website visually consistent, accessible, and friendly to people with low digital experience.
3. Plan and run testing, including a small user test with real people (ideally including Odia speakers and a fisher or villager if possible).
4. Write and organise all documentation: report, diagrams, user manual, README, PPT and demo script.
5. Keep the project on schedule: task board, weekly sync notes, and reminders.

## B2. Week-by-week plan

| Week | Deliverables |
|---|---|
| 1 | Colour palette, fonts, logo, spacing and component styles (design tokens). Figma wireframes for all screens in B3.3 (low fidelity). Create GitHub Projects board and issue templates. Report outline and chapter ownership. Send design tokens to Person 2. |
| 2 | High-fidelity Figma for the priority screens (Home, Report form, Success, Public Map, Admin Dashboard, Report detail). Clickable prototype. Test plan document drafted. Review early builds against design. |
| 3 | High-fidelity for the remaining screens (Explore, Species and Place detail, Listings, Water, Admin content and water, Users, Login, Track, About, 404). Start writing report chapters 1 to 3. Odia review for first translation batch. |
| 4 | Test cases written for every feature. First round of testing on built pages, log bugs in GitHub Issues. Diagrams: architecture, ER, use case, data flow. |
| 5 | Second test round. Accessibility check (contrast, keyboard, screen reader basics). Lighthouse checks. Cross-device testing. Write chapters on design and implementation. Prepare the user-testing session. |
| 6 | **User testing** with 5 to 8 people, collect feedback, prioritise fixes. Regression testing after fixes. Write testing and results chapters. Draft PPT and demo script. |
| 7 | Final regression test on the deployed site. Finish report (Future Scope, conclusion, references), user manual, README, PPT. Rehearse the demo twice. Prepare backup (screenshots and a screen recording). |

## B3. Design work

### B3.1 Design direction

- **Mood:** calm, trustworthy, natural. Think lagoon blue and teal, soft greens, warm sand and sunrise orange accents for calls to action. Plenty of white space and real photos of Chilika.
- **Audience:** (1) fishers and villagers on cheap phones, possibly low literacy and weak networks; (2) tourists; (3) officials and researchers on laptops. Design **mobile first** with large buttons, icons plus text, and very simple wording.
- **Language:** every design must work in English and Odia. Odia text is often longer, so leave room.
- **Accessibility:** contrast at least 4.5:1 for text, never use colour alone for meaning, touch targets at least 44 px, visible focus states, readable base font size (16 px).

### B3.2 Design tokens to deliver to Person 2 (by end of Week 1)

Provide a table or a `tailwind.config.js` snippet containing:

| Token group | Contents |
|---|---|
| Colours | Primary, primary dark, secondary, accent, background, surface, text, muted text, border, success, warning, danger, info |
| Status colours | pending (amber), verified (green), rejected (red), in progress (blue), resolved (teal or dark green) |
| Quality colours | good (green), moderate (amber), poor (red) |
| Category colours or icons | one per report category (7), distinct and colour-blind safe |
| Typography | Inter for Latin, Noto Sans Odia for Odia; sizes (12, 14, 16, 18, 24, 32, 40), weights, line heights (1.5 body, a bit more for Odia) |
| Spacing and radius | 4 px scale (4, 8, 12, 16, 24, 32, 48), border radius (4, 8, 16), shadows (small, medium) |
| Breakpoints | 360, 768, 1024, 1280 |

Also deliver: **logo** (SVG, light and dark versions), **favicon**, an **icon set** choice (for example Lucide, consistent line icons), and a short **tone-of-voice note** (simple, friendly, short sentences).

### B3.3 Screens to design (Figma)

Create both mobile (360 px) and desktop (1280 px) frames for public pages, and desktop plus tablet for admin pages.

| # | Screen | Notes |
|---|---|---|
| 1 | Home | Hero, stats, latest reports, water status, how it works |
| 2 | Report form | Category cards, description, photo slots, map pin picker, optional contact, success state, error states |
| 3 | Report success | Reference code with copy button |
| 4 | Track report | Code input and status timeline |
| 5 | Public Map | Filters, markers and clusters, side panel or bottom sheet |
| 6 | Explore home | Tabs, cards, filters |
| 7 | Species detail, Place detail | |
| 8 | Listings (Stay, Boats, Eat) | Card with Call button, verified badge, water badge |
| 9 | Guidelines | |
| 10 | Water quality | Latest values, quality badge, chart, disclaimer |
| 11 | About | |
| 12 | Admin login | |
| 13 | Admin dashboard | Stat cards, charts, pending list |
| 14 | Admin reports list | Table with filters, mobile card version |
| 15 | Admin report detail | Photos, map, action panel, history timeline |
| 16 | Admin users | Table and add-user modal |
| 17 | Admin content | Generic table and form (bilingual fields, image upload, map picker) |
| 18 | Admin water | Stations, readings table, add reading form |
| 19 | Shared | Header, Footer, language switch, buttons, inputs, badges, modals, toasts, empty states, error states, loading skeletons, 404 |

**Design hand-off rules:** use Figma components and variables so styles match the tokens; name layers clearly; add short notes for behaviour (for example "button disabled until category chosen"); share view links with the team; mark screens as "Ready for dev" when finished; keep a page called "Changes" listing updates so developers notice.

### B3.4 Key UX decisions to design for

- **Reporting in under 1 minute:** the fewest steps possible, big category icons, optional fields clearly optional, success screen with reassurance.
- **Weak network:** loading skeletons, clear retry, preserve the typed text.
- **Trust and privacy:** a visible line near the contact field about who sees it; privacy text on About.
- **Safety:** wording must not encourage confrontation with illegal fishers or poachers, for example "Take a photo from a safe distance. Do not approach."
- **Odia first thinking:** icons and visuals carry meaning so low-literacy users can still use the site.

## B4. Quality assurance

### B4.1 Test plan document (`docs/test-plan.md`)

Contents: scope, features to test, test types (functional, usability, responsive, accessibility, security basics, performance), environments, devices and browsers, roles, entry and exit criteria, bug severity levels, and the schedule.

**Devices and browsers to cover:** a low-end Android phone, a recent Android phone, an iPhone if available, Chrome and Firefox on desktop, Safari if available, plus a throttled network (Chrome DevTools "Slow 3G").

### B4.2 Test cases (spreadsheet or markdown table)

Columns: ID, Feature, Scenario, Steps, Expected result, Actual result, Status (pass, fail, blocked), Tester, Date, Bug link. Write cases for at least these areas:

| Area | Examples |
|---|---|
| Report form | Submit with all fields; with only required fields; no category; description too short; 4 photos; huge image; unsupported file; GPS denied; location outside Chilika; offline submit; double click on submit; Odia text input |
| Tracking | Valid code; wrong code; wrong format; pending and rejected report codes |
| Public map | Filters; marker click; no results; many markers; mobile panel |
| Admin auth | Correct login; wrong password; inactive user; session expiry; direct URL to admin without login; verifier opening users page |
| Report management | Each status transition; invalid transition; notes and severity saved; history shown; delete confirmation |
| Dashboard | Counts match list; charts load; empty data |
| Content | Add, edit, delete each content type; image upload; bilingual fields; fallback to English when Odia is empty |
| Water | Add a reading in range and out of range; quality label bands; chart ranges; no-data station |
| Language | Switch language on each page; refresh keeps the language; layout does not break with Odia |
| Privacy | Public API and pages never show reporter name, contact, notes |
| Security basics | Try script text (`<script>alert(1)</script>`) in description (must display as text); very long text; SQL-like text (must not break anything); direct API call without token for admin routes (must return 401 or 403) |
| Performance | Home page loads fast on slow 3G; map with 500 markers |

### B4.3 Bug tracking

- Use **GitHub Issues** with labels: `bug`, `design`, `content`, `backend`, `frontend`, `P1-critical`, `P2-major`, `P3-minor`, `ready-to-retest`.
- **Bug template:** title, steps to reproduce, expected, actual, device and browser, screenshot or screen recording, severity, assigned to.
- **Severity:** P1 blocks a main flow or loses data or leaks private data; P2 major feature broken with a workaround; P3 cosmetic.
- Assign every bug to the owner of that area (see A3). Retest after the fix and close it. Track open P1 and P2 counts on the board; the target at the end of Week 6 is zero P1 and zero P2.

### B4.4 Accessibility and performance checks

- Lighthouse on mobile for Home, Report, Map, Explore, Water: aim for accessibility 90 or more, best practices 90 or more, performance 70 or more.
- Keyboard-only walk-through of the report form and the admin report detail.
- Contrast checker for every colour pair in the palette.
- Quick screen-reader check (TalkBack on Android or NVDA on Windows) for the report form.

### B4.5 User testing (Week 6)

- 5 to 8 participants: include at least 2 Odia speakers, 1 person who is not tech-savvy, and ideally 1 person from a fishing or village background; also 1 or 2 who play the "tourist" role. Get **verbal consent**, do not record faces without permission, and do not collect personal data.
- **Tasks:** (1) report a plastic waste problem with a photo; (2) check the status of the report; (3) find where to see dolphins and the best season; (4) find a homestay and call it; (5) check the water quality at one place. Admin tester: (6) verify a report and mark it resolved.
- **Measure:** task success (yes or no), time taken, errors, and a 1 to 5 score for ease and trust. Ask 3 open questions: what was confusing, what is missing, would you use it.
- Summarise results in a table and list the changes you recommend, then agree with the team which to implement.

## B5. Documentation work

### B5.1 Report outline (suggested chapters; adjust to your college format)

1. **Introduction:** background on Chilika, problem statement, objectives, scope, limitations
2. **Literature survey and existing systems:** CDA monitoring, citizen-science platforms (for example iNaturalist, eBird), IoT water-monitoring projects, eco-tourism platforms; gap analysis
3. **System analysis:** requirements (functional and non-functional), users and roles, feasibility
4. **System design:** architecture diagram, ER diagram, use-case diagram, data-flow diagrams, sequence diagram for report submission and verification, UI design (Figma screens), API design (summary)
5. **Implementation:** tech stack and reasons, modules (Person 1 to 4 each give a short section with screenshots), important code snippets, deployment
6. **Testing and results:** test plan, test cases and results, bugs found and fixed, user-testing findings, performance and accessibility results
7. **Conclusion and Future Scope:** summary, limitations, and the roadmap below
8. **References**, appendices (API list, test cases, user manual, team contribution table, meeting log)

**Everyone writes their own implementation section** (about 2 to 4 pages with screenshots) and sends it to you by Week 6. You edit for consistency, formatting, plagiarism check, and references.

### B5.2 Future Scope chapter (important for scale-up)

Describe the roadmap clearly:

| Phase 2 | IoT sensor stations (pH, temperature, salinity, turbidity, dissolved oxygen) sending data to the same `water_readings` table through the reserved ingest endpoint; threshold alerts |
|---|---|
| Phase 2 | Installable mobile app (PWA first, then native), offline-first reporting with sync, push notifications |
| Phase 3 | Booking of homestays, licensed boats and guides with payments; vendor onboarding and licence verification |
| Phase 3 | AI features: image classification for reports, trend prediction; SMS and WhatsApp alerts; integration with the Chilika Development Authority |
| Ongoing | Community training, partnership with fishers' cooperatives, sensor maintenance and calibration plan, data privacy and governance |

Mention the design choices already made to support this (see Part 11 of the Week 1 plan: `source` field, ingest endpoint, API-first design, PWA-ready frontend).

### B5.3 Diagrams to produce (use draw.io, Mermaid or Figma)

Architecture diagram; ER diagram (get from Person 1's schema); use-case diagram (visitor, verifier, admin); data-flow level 0 and 1; sequence diagram (submit report, verify, publish on map); deployment diagram; Gantt chart of the 7-week plan.

### B5.4 Other documents

- **README.md** (repo): what it is, features, tech stack, how to run locally (steps for client and server, `.env` setup, seeding), how to deploy, team, screenshots, licence for content and photo credits.
- **User manual** (short, with screenshots): for visitors (report, track, explore) and for verifiers and admins.
- **`docs/content-sources.md`**: sources for every fact (collected from Person 4).
- **Team contribution table and meeting log** (date, attendees, decisions, actions). Take minutes at each weekly sync, in 5 lines.
- **Presentation (PPT or Slides):** 12 to 15 slides: problem, solution, users, features, architecture, demo screenshots, tech stack, testing, results, impact, Future Scope, team, thank you.
- **Demo script:** a 5 to 7 minute story with exact clicks and who speaks: visitor reports a problem on a phone, verifier verifies it, it appears on the map, tourist explores, water page, then Future Scope. Prepare backup: screenshots and a screen recording in case the network or free hosting fails. Wake the Render server before the demo.

## B6. Coordination role

- Create and maintain the **GitHub Projects board**. After each weekly sync, update it and post a 5-line summary in the group chat.
- Keep a **risk list** (examples: free-tier hosting sleeps, content photos not licensed, team member busy with exams, API changes breaking the frontend, Odia translations delayed) with an owner for each.
- Check each week that the interfaces between people are not blocked: tokens, API, shared components, content.
- Remind everyone of deadlines: end of Week 1 design and API contract, end of Week 2 shared components and maps, Week 4 seed content, Week 6 feature freeze, Week 7 submission.
- **Feature freeze at the end of Week 6:** from Week 7 only bug fixes and polish.

## B7. What you give to others and what you need

| You give | To | When |
|---|---|---|
| Design tokens, logo, icon choice | Person 2 (and all) | End of Week 1 |
| Wireframes then Figma screens | Persons 2, 3, 4 | Wireframes end of Week 1; hi-fi Weeks 2 to 3 |
| Test results and bug reports | Owners of each area | Weeks 4 to 7 |
| Report, diagrams, PPT, README, demo script | Whole team | Weeks 6 to 7 |

| You need | From | When |
|---|---|---|
| Schema and API list for ER diagram and API appendix | Person 1 | Week 1 and Week 6 |
| Implementation sections and screenshots | Persons 1 to 4 | Week 6 |
| Facts and sources | Person 4 | Weeks 3 to 6 |
| Working builds to test | Persons 2, 3, 4 | From Week 3 |
| Odia review help | Person 4 and an Odia speaker | Weeks 3 to 6 |

## B8. Definition of done (your part)

- [ ] Design tokens, logo and icon set delivered and used consistently
- [ ] Figma covers every screen in B3.3 for mobile and desktop where required
- [ ] Test plan, test cases and results documented; no open P1 or P2 bugs at the end of Week 6
- [ ] User test done with at least 5 participants and results summarised
- [ ] Lighthouse accessibility 90 or more on the main pages
- [ ] Report complete with diagrams, Future Scope, references and team contributions
- [ ] README, user manual, PPT and demo script done; demo rehearsed twice with a backup recording

## B9. Checklist for Week 1

- [ ] Palette, fonts, logo and tokens delivered to Person 2
- [ ] Low-fidelity wireframes for all screens shared
- [ ] GitHub Projects board and issue labels created
- [ ] Report outline and chapter ownership agreed
- [ ] Meeting schedule fixed and first minutes taken
- [ ] Odia reviewer identified (with Person 4)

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
