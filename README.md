# Abdul Faizaan — Portfolio (Full Stack)

Full-stack portfolio built with **Next.js (App Router)**, **SQLite** (`better-sqlite3`), and **Gmail SMTP** email notifications. The public site is a port of the original single-file design; projects, inquiries, and profile are database-driven behind an authenticated admin panel.

## Features

- **Public site** — hero, about, work, capabilities, approach, freelance, contact (design ported verbatim from `index (1).html`)
- **Contact form → email** — project requests are stored in the database and emailed to you via Gmail SMTP
- **Admin panel** at `/admin` — single account, HMAC-signed session cookie (30 days)
  - Overview: stats + recent inquiries
  - Projects: add/delete (updates the public Work section immediately)
  - Inquiries: view / mark read / delete
  - Profile: edit name, title, email, location, bio, GitHub, LinkedIn (updates the public site immediately)
  - Export data: downloads all tables as JSON

## Setup

```bash
npm install
npm run dev        # development → http://localhost:3000
npm test           # smoke tests (DB, session auth, validation, mail config)
npm run build && npm start   # production
```

## Configuration (`.env`)

Copy `.env.example` to `.env` and fill in real values:

| Variable | Purpose |
|---|---|
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Admin login credentials |
| `SESSION_SECRET` | Any long random string — signs the session cookie |
| `GMAIL_USER` | Gmail address used to send notifications |
| `GMAIL_APP_PASSWORD` | Gmail **App Password** (see below) |
| `NOTIFY_EMAIL` | Inbox that receives project requests |

### Gmail App Password

1. Enable 2-Step Verification on your Google account.
2. Visit https://myaccount.google.com/apppasswords
3. Create an app password and put it in `GMAIL_APP_PASSWORD`.

While the password still starts with `placeholder`, submissions are saved but emailing is skipped (logged as `[mail] skipped`). The app works fully without real credentials.

## Admin

- URL: `http://localhost:3000/admin`
- Default placeholders: `admin` / `changeme-placeholder` — **change these in `.env` before going live.**

## Database

SQLite file `data.db` (created automatically on first run, gitignored). Four sample projects and a profile row are seeded on first init. To reset everything, delete `data.db` (and `data.db-wal` / `data.db-shm`) and restart.

## Project structure

```
app/
├── page.js              # public site (server-rendered from SQLite)
├── layout.js            # preloader shell + metadata
├── globals.css          # design CSS (extracted verbatim from index (1).html)
├── effects.jsx          # preloader counter + scroll-reveal animations
├── contact-form.jsx     # client contact form
├── actions.js           # server actions (inquiry, login/logout, admin CRUD)
├── admin/
│   ├── page.js          # login screen
│   ├── login-form.jsx
│   └── dashboard/
│       ├── page.js      # auth guard + data loader
│       └── shell.jsx    # admin panels (overview/projects/inquiries/profile)
lib/
├── db.js                # better-sqlite3 schema, seed, queries
├── auth.js              # HMAC session sign/verify, timing-safe credential check
├── validate.js          # inquiry validation
└── mail.js              # Nodemailer Gmail transport
tests/smoke.test.js      # node:test suite
index (1).html           # original design reference (kept untouched)
```
