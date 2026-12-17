# InternTrack — Internship Application Tracker

A full-stack MERN web app that helps students keep track of every internship and placement application in one place: where they applied, what stage each one is at, and which deadlines are coming up.

> **Live demo:** TODO — add your deployed link or a demo video link here
> **Author:** Kasoju Sindhu

---

## 1. Project name and description

**InternTrack** solves a problem most students run into during placement season. Applications are spread across company career pages, emails, Google Forms and WhatsApp groups, so it is easy to:

- forget which companies you already applied to,
- miss an assessment or apply-by deadline,
- lose track of which stage each application is at.

InternTrack gives each student a private account where they record their applications and move each one through a simple pipeline: **Wishlist → Applied → Assessment → Interview → Offer / Rejected**. The dashboard shows how many applications are at each stage and what is due in the next 7 days.

## 2. Features and functionality

**Accounts**
- Register and log in with email and password (passwords hashed with bcrypt, sessions use JWT)
- Stays logged in after a page refresh, and logs out automatically when the session expires
- Every user only ever sees their own data

**Applications**
- Add, view, edit and delete applications (company, role, status, work mode, priority, location, stipend, job link, deadline, applied-on date, notes)
- Set a priority (Low / Medium / High) for each application
- Change an application's status straight from the list
- Status history: every status change is recorded with a timestamp and shown on the application's page
- Search by company or role, filter by status, sort by newest, oldest, deadline or company name
- Filters are kept in the URL, so a filtered view survives a refresh and can be bookmarked

**Dashboard**
- Count of applications at each stage (each card links to the filtered list)
- "Due in the next 7 days" list for open applications, with overdue, due-today and due-soon highlighting

**Quality**
- Input validation on both the frontend (instant feedback) and the backend (the source of truth)
- Consistent JSON error responses with per-field messages
- Loading, empty and error states on every page, with retry buttons
- Responsive layout: the table turns into cards on phones
- 32 unit tests and 31 integration tests for the API (Jest + Supertest)

## 3. Technologies used

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router 8, Axios, Vite 8, plain CSS |
| Backend | Node.js (18+), Express 5 |
| Database | MongoDB with Mongoose 9 |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Validation | express-validator (API), custom checks (frontend), Mongoose schema rules |
| Testing | Jest, Supertest, mongodb-memory-server |
| Dev tools | VS Code, **Code0 VS Code extension**, nodemon |

## 4. Application architecture

```mermaid
flowchart LR
    subgraph Browser
        UI[React pages and components]
        CTX[AuthContext<br/>logged-in user]
        AX[Axios client<br/>adds JWT, handles 401]
    end
    subgraph Server[Express API]
        R[Routes] --> M1[protect<br/>JWT check]
        M1 --> M2[validate<br/>express-validator]
        M2 --> C[Controllers]
        C --> MD[Mongoose models]
        EH[Central error handler]
    end
    DB[(MongoDB)]

    UI --> CTX
    UI --> AX
    AX -- "HTTP JSON /api/*" --> R
    MD --> DB
    C -. errors .-> EH
    M1 -. errors .-> EH
    M2 -. errors .-> EH
```

**How a request flows (example: changing a status from the list):**
1. The `ApplicationsPage` component calls `updateApplication(id, { status })` in `client/src/api/applications.js`.
2. The shared Axios instance adds the `Authorization: Bearer <token>` header and sends `PATCH /api/applications/:id`.
3. In Express, the `protect` middleware verifies the JWT and loads the user into `req.user`.
4. The `validate` middleware runs the express-validator rules; bad input stops here with a `400` and field errors.
5. The controller loads the application **only if it belongs to `req.user`**, records the status change in `statusHistory`, and saves it (Mongoose validates again).
6. The updated application is sent back as JSON and React replaces that row in state.
7. Any error thrown along the way goes to the central error handler, which always replies in the same JSON shape.

### Folder structure

```
interntrack/
├── client/                      React frontend (Vite)
│   └── src/
│       ├── api/                 Axios instance + one function per API call
│       ├── components/          Layout, route guards, form, shared UI
│       ├── context/             AuthContext (logged-in user, login/logout)
│       ├── pages/               One component per screen
│       └── utils/               Constants, date/money formatting, form validation
├── server/                      Express API
│   ├── src/
│   │   ├── config/db.js         MongoDB connection
│   │   ├── constants.js         Allowed statuses, work modes, sort options
│   │   ├── models/              Mongoose schemas: User, Application
│   │   ├── validators/          express-validator rules per route
│   │   ├── middleware/          auth (JWT), validate, error handler
│   │   ├── controllers/         Request handlers (the actual logic)
│   │   ├── routes/              URL → middleware → controller
│   │   ├── app.js               Builds the Express app (used by tests)
│   │   └── server.js            Connects to MongoDB and starts listening
│   └── tests/
│       ├── unit/                No database needed
│       └── integration/         Full API + in-memory MongoDB
└── docs/                        Code0 log, testing checklist, screenshots
```

### Data model

**User:** `name`, `email` (unique, lowercase), `password` (bcrypt hash, never returned), timestamps

**Application:** `user` (owner), `company`*, `role`*, `status` (Wishlist / Applied / Assessment / Interview / Offer / Rejected), `workMode` (On-site / Remote / Hybrid), `priority` (Low / Medium / High, default Medium), `location`, `stipend` (₹ per month), `jobLink`, `deadline`, `appliedOn`, `notes`, `statusHistory[]` ({ status, changedAt }), timestamps. Indexed on `user` and `{ user, deadline }`.

### REST API

All `/api/applications` routes need `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create an account → `{ token, user }` |
| POST | `/api/auth/login` | Log in → `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications?status=&search=&sort=` | List own applications (sort: `newest`, `oldest`, `deadline`, `company`) |
| GET | `/api/applications/stats` | Counts per status + open applications due in the next 7 days |
| GET | `/api/applications/:id` | One application |
| POST | `/api/applications` | Create (company and role required) |
| PATCH | `/api/applications/:id` | Update only the fields sent |
| DELETE | `/api/applications/:id` | Delete |

Success responses look like `{ "success": true, "data": ... }`. Errors look like `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }` with status codes `400` (invalid input), `401` (not logged in), `404` (not found or not yours), `409` (email already registered) and `500`.

## 5. Setup and installation

**Prerequisites:** Node.js 18 or newer (20/22 LTS recommended), npm, Git, and a MongoDB database. A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster or a local MongoDB Community Server both work.

```bash
git clone https://github.com/sindhukasoju/interntrack.git
cd interntrack

# Backend
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
# then open server/.env and set MONGO_URI and JWT_SECRET

# Frontend (in a second terminal)
cd client
npm install
```

`server/.env` settings:

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | API port |
| `MONGO_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/interntrack` | MongoDB connection string |
| `JWT_SECRET` | a long random string | Signs login tokens |
| `JWT_EXPIRES_IN` | `7d` | How long a login lasts |
| `CLIENT_URL` | `http://localhost:5173` | Frontend origin allowed by CORS |

To generate a secret: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## 6. Running the application

```bash
# Terminal 1 — API on http://localhost:5000
cd server
npm run dev

# Terminal 2 — React app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173, create an account and start adding applications. During development Vite forwards every `/api` request to the Express server, so no CORS setup is needed locally.

**Tests**

```bash
cd server
npm test            # all tests (the first run downloads a MongoDB binary for the in-memory database)
npm run test:unit   # only the tests that need no database
```

**Production build:** `cd client && npm run build` creates `client/dist`. When the frontend and API are hosted separately, set `VITE_API_URL` (e.g. `https://your-api.onrender.com/api`) before building, and add the frontend's URL to `CLIENT_URL` on the server.

## 7. Screenshots

TODO: add your screenshots to `docs/screenshots/` with these names (or update the paths).

| Dashboard | Applications list |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Applications list](docs/screenshots/applications.png) |

| Add / edit form with status history | Mobile view |
|---|---|
| ![Edit application](docs/screenshots/edit.png) | ![Mobile](docs/screenshots/mobile.png) |

## 8. AI development experience with Code0

TODO: write this section yourself, based on how you actually used Code0. A few honest paragraphs work best:
- how you used Code0 during the project (understanding code, generating, testing, debugging, refactoring),
- what it was good at and where its output was wrong or needed changes,
- how you checked its output (running tests, reading the code, trying the app),
- whether you used any other AI tools and for what.

The full log is in [docs/AI_USAGE.md](docs/AI_USAGE.md).

## 9. Specific tasks where Code0 was used

TODO: summarise 3–5 real tasks from [docs/AI_USAGE.md](docs/AI_USAGE.md).

| # | Task | How Code0 helped | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | TODO | TODO | TODO | TODO |
| 2 | TODO | TODO | TODO | TODO |
| 3 | TODO | TODO | TODO | TODO |

---

## Testing

- **Unit tests (`server/tests/unit`)**: request validation, auth guard (missing, malformed, forged and expired tokens), JSON parse errors, 404 handling, and Mongoose schema rules. No database needed.
- **Integration tests (`server/tests/integration`)**: run the real API against an in-memory MongoDB: register/login/me, duplicate emails, password hashing, creating/listing/filtering/searching/sorting, ownership checks (users cannot read, change or delete each other's data), status history, clearing fields, deleting, and the dashboard stats.
- **Manual testing**: the checklist in [docs/TESTING.md](docs/TESTING.md) covers every user workflow in the browser.

## Bugs found and fixed

| Bug | Cause | Fix |
|---|---|---|
| After logging in from a saved link (e.g. `/applications?sort=deadline`), the user landed on the dashboard instead of the page they wanted | Two redirects ran at once: the login page sent the user to the saved page, but the guard around the login page sent them to `/`, and that one won | `PublicOnlyRoute` is now the only place that redirects after login, and it uses the saved page (`location.state.from`) |
| Sorting by deadline showed applications with no deadline first | MongoDB puts empty (`null`) values first in an ascending sort | Applications without a deadline are moved to the end after the query; an integration test covers this |
| The "due in the next 7 days" list could be off by a day depending on the server's time zone | Deadlines are stored as midnight UTC, but the 7-day window was worked out in the server's local time | The window is now worked out in UTC |
| The "Applied on" date box was taller than the box next to it, and on phones the Edit button sat in the middle of the card | CSS grid stretching, and a CSS rule that was overridden by a more specific one | Added `align-content: start` to form fields and a more specific rule for the mobile buttons |

## Known limitations

- The login token is stored in `localStorage`. This is simple and common, but an XSS bug could read it; an `httpOnly` cookie would be safer.
- There is no rate limiting on login, no password reset and no email verification.
- Lists are not paginated. That is fine for one student's applications (tens, maybe a few hundred) but would need pagination at a larger scale.
- Dates (deadline, applied on) are stored as calendar dates in UTC. Near midnight, the "due in the next 7 days" window can be a few hours off for users far from UTC.
- When sorting by deadline, applications without a deadline are moved to the end in Node after the database query. This is fine at this scale; a large dataset would do it in the database.
- There are no automated frontend tests; the UI was tested manually with the checklist.

## Future improvements

- Email or browser reminders before a deadline
- Pagination and a Kanban board view (drag an application between stages)
- Export to CSV
- httpOnly cookie sessions, rate limiting and password reset
