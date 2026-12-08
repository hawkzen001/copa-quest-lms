# COPA Quest LMS

A gamified Learning Management System built for the **ITI COPA (Computer Operator and Programming Assistant)** syllabus under DGT / NCVT (CTS), featuring dual Student & Faculty authentication, interactive visual lessons, combo-powered quizzes, badges, a live leaderboard, and a Faculty Admin Panel.

## Features

- **Dual Login System:**
  - **Student Portal** (Roll No + Password): Modules, practical lab checklists, quizzes, badges, and leaderboard.
  - **Faculty / Admin Portal** (Faculty ID + Password): Protected Admin Panel for student enrollment, enable/disable access, password resets, curriculum publishing, question bank management, and CSV gradebook export.
- **Complete 7-Module COPA Curriculum:**
  - `COPA-M1`: Computer Fundamentals, Hardware & OS (with 5 vector SVG concept diagrams & comparison tables)
  - `COPA-M2`: Office Automation & Accounting (MS Word, Excel, PowerPoint, Tally)
  - `COPA-M3`: Networking, Internet & Cyber Security (IT Act 2000)
  - `COPA-M4`: Web Designing (HTML5, CSS3, JavaScript)
  - `COPA-M5`: Database Management (DBMS & MySQL)
  - `COPA-M6`: Programming & Emerging Tech (Python, Cloud IaaS/PaaS/SaaS, AI Tools)
  - `COPA-M7`: Employability Skills
- **Gamification:** 6 progression ranks, XP bars, learning streaks, 7 achievement badges, 1.5x/2x quiz combo multipliers, 50/50 lifelines, and NCVT Mock Exam mode.

## Quick Start (Local)

Requires **Node.js 24+** (uses built-in `node:sqlite` and `node:test`).

```bash
npm install
npm run build
npm start
```

Open `http://localhost:3001`.

### Development Mode

```bash
npm run dev
```

Runs API (`http://localhost:3001`) + Vite (`http://localhost:5173`).

### Demo Credentials

- **Student:** `COPA-2026-01` / `student123`
- **Faculty Admin:** `FACULTY-01` / `faculty123`

## Verification

```bash
npm run typecheck
npm test
npm run build
```

## Deploy Online (Render / Railway)

Because COPA Quest LMS uses a real **Node.js 24 + Express + SQLite** backend (`data/copa-lms.db`), deploy it to a Node-capable host (Render, Railway, or a VPS) rather than static-only GitHub Pages:

1. Push this repository to your GitHub account.
2. **On Render:** Click **New + → Blueprint**, connect your GitHub repository, and Render will automatically read [`render.yaml`](./render.yaml) (Node 24, `npm install && npm run build`, `npm start`, and persistent disk mounted at `data/`).
3. **On Railway:** Create a new project from your GitHub repo, set `NODE_VERSION=24` (or Nixpacks Node 24), attach a persistent volume to `/app/data`, and run `npm run build` / `npm start`.

