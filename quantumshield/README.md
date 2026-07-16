# QuantumShield — Security Operations Center Dashboard

Insider Threat & Privileged Access Monitoring UI for FinSpark'26 (Problem Statement 1).

**Frontend:** React + Vite + Tailwind CSS + Framer Motion + Recharts + Lucide React
**Backend:** FastAPI + PostgreSQL + SQLAlchemy + bcrypt (passlib) + JWT (python-jose)

---

## 1. Install prerequisites (Ubuntu)

```bash
# Node.js (v18+)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Python 3.10+ and PostgreSQL
sudo apt-get update
sudo apt-get install -y python3 python3-venv python3-pip postgresql postgresql-contrib
```

## 2. Set up PostgreSQL

Start Postgres and create the database + user:

```bash
sudo service postgresql start   # or: sudo systemctl start postgresql
cd backend
sudo -u postgres psql -f setup_db.sql
```

This creates a `quantumshield` role/database with password `quantumshield` — change these in
`setup_db.sql` and in your `.env` if you want something less guessable.

## 3. Set up the backend (FastAPI)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env: set a real JWT_SECRET (see comment in the file for how to generate one)

uvicorn app.main:app --reload --port 8000
```

The API starts at `http://localhost:8000`. On first run it automatically creates the `users`
table in Postgres. Check it's healthy:

```bash
curl http://localhost:8000/api/health
```

API docs (interactive) are available at `http://localhost:8000/docs`.

## 4. Set up the frontend

In a second terminal, from the project root:

```bash
cp .env.example .env   # sets VITE_API_URL=http://localhost:8000
npm install
npm run dev
```

Open `http://localhost:5173`. Click **Create account** to sign up, or log in if you already
have an account. The dashboard is now behind real authentication — no token, no access.

## 5. Build for production

```bash
npm run build
npm run preview
```

For the backend, run uvicorn without `--reload` behind a process manager (e.g. `systemd` or
`pm2`), and put it behind a reverse proxy (nginx) alongside the built frontend.

---

## How authentication works

```
Sign Up
  → POST /api/auth/signup  (name, email, password, confirm_password)
  → password hashed with bcrypt, user row inserted into PostgreSQL
  → JWT issued immediately, user is logged in

Login
  → POST /api/auth/login  (email, password)
  → backend looks up the user by email, verifies password with bcrypt
  → match  → JWT issued, dashboard unlocks
  → no match → 401 "Invalid email or password"

Session
  → JWT stored in localStorage (see note below) and sent as
    "Authorization: Bearer <token>" on protected requests
  → GET /api/auth/me validates the token and returns the current user;
    the frontend calls this on load to restore/verify the session
  → dashboard routes are wrapped in a ProtectedRoute that redirects to
    /login if there's no valid session

Logout
  → clears the token from localStorage and redirects to /login
```

**Note on token storage:** the prototype stores the JWT in `localStorage` for simplicity, as
suggested in the brief. For a production deployment, prefer an HTTP-only cookie set by the
backend so the token isn't reachable from JavaScript (better XSS protection) — that requires
the login/signup endpoints to set the cookie directly and the frontend to stop attaching the
`Authorization` header manually.

## Database schema

| Field         | Type      |
|---------------|-----------|
| id            | Integer (PK) |
| name          | VARCHAR   |
| email         | VARCHAR (unique) |
| password_hash | VARCHAR (bcrypt hash, never plain text) |
| created_at    | Timestamp |

## Project structure

```
backend/
  app/
    main.py            # FastAPI app, CORS, table creation
    database.py         # SQLAlchemy engine/session
    models.py            # User model
    schemas.py           # Pydantic request/response schemas
    auth.py               # bcrypt hashing + JWT create/verify + get_current_user dependency
    routers/
      auth_routes.py       # /api/auth/signup, /login, /me
  requirements.txt
  setup_db.sql
  .env.example

src/
  api/
    client.js           # fetch wrapper for the FastAPI backend
  context/
    AuthContext.jsx      # token/user state, login/signup/logout, session restore
  components/            # Sidebar, Topbar (now with user menu + logout), charts, etc.
  pages/
    LoginPage.jsx         # real login, inline "Invalid email or password" error
    SignUpPage.jsx         # new — full name / email / password / confirm password
    LoadingScreen.jsx       # 2.4s, 3-message sequence, used by both login and signup
    Dashboard.jsx
  App.jsx                 # AuthProvider + protected routing
```

## Design tokens

| Token      | Value     |
|------------|-----------|
| Background | `#0B1220` |
| Cards      | `#111827` |
| Primary    | `#2563EB` |
| Success    | `#22C55E` |
| Warning    | `#FACC15` |
| Critical   | `#EF4444` |

## Next steps you may want to build on top

- Move the JWT from localStorage to an HTTP-only cookie for real deployments
- Add password reset / "Forgot Password" flow (currently a placeholder link)
- Add refresh tokens if you want sessions to outlive the 24h access token expiry
- Wire the rest of the dashboard's mock data (alerts, risk scores, live feed) to real
  backend endpoints
- Swap the Network Graph placeholder for `react-flow`
