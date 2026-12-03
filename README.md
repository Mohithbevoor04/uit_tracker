# AXA Project Management & Timesheet Portal

Full-stack React + Vite + Tailwind CSS + Express + PostgreSQL application organized into `frontend/`, `backend/`, and `database/`.

## Project Structure

```text
├── frontend/                  # React + Vite + Tailwind UI
│   ├── index.html
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── vercel.json
│   ├── public/
│   └── src/
├── backend/                   # Express REST API & static serving
│   ├── index.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── timesheets.js
│   │   └── users.js
│   └── utils/
│       └── mappers.js
├── database/                  # PostgreSQL schema, pool & seed initializer
│   ├── init.js
│   ├── pool.js
│   └── schema.sql
├── .env.example
├── .env                       # Local DB credentials (gitignored)
└── package.json
```

## Quick Start

1. **Install dependencies:**
   ```powershell
   npm install
   ```
2. **Configure PostgreSQL in `.env`:**
   ```env
   PGHOST=localhost
   PGPORT=5432
   PGUSER=postgres
   PGPASSWORD=your_postgres_password
   PGDATABASE=uit_tracker
   API_PORT=4000
   ```
3. **Initialize database tables & seed users/projects:**
   ```powershell
   npm run db:init
   ```
4. **Run full stack (Backend on `:4000` + Frontend on `:5173`):**
   ```powershell
   npm run dev:full
   ```
   - Development UI: `http://localhost:5173`
   - Backend API & built preview: `http://localhost:4000`
5. **Production build:**
   ```powershell
   npm run build
   ```
