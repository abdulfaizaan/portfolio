# Portfolio Full-Stack — Design Spec

**Date:** 2026-12-01
**Status:** Approved (auto-approve mode: recommended option taken at each gate)
**Source design:** `index (1).html` (single-file prototype, localStorage-only)
**Original repo:** https://github.com/abdulfaizaan/portfolio (React + Vite static site)
**Target repo:** same URL — new app replaces old content on `main`

## Intent

Turn the single-file portfolio design into a real full-stack web application:

1. Database-backed content (projects, inquiries, profile) instead of `localStorage`.
2. Real admin role access — authenticated `/admin` control panels.
3. Email service: public contact form ("new project request") emails the owner.

**Success criteria:** site visually matches `index (1).html`; `npm run build` passes; contact form stores an inquiry and sends an email (with placeholder SMTP credentials in place); admin can log in, add/delete projects, view/delete inquiries, and edit profile so the public page updates; one smoke test file passes; repo pushed to `github.com/abdulfaizaan/portfolio`.

## Decisions (from user)

| Question | Decision |
|---|---|
| Repo strategy | Fresh app in this folder, pushed to the same GitHub repo (`abdulfaizaan/portfolio`), replacing old content |
| Stack | **Next.js full-stack** (App Router), design kept visually verbatim |
| Email | **Gmail SMTP via Nodemailer**; all keys/credentials are **placeholders** — user adds real values after final build |
| Admin model | **Single admin account**, credentials from env vars, HMAC-signed session cookie |
| Hosting | Local first, then a host with a disk → **SQLite** file DB |
| Editable content | Projects (add/delete), Profile (updates public site), Inquiries (view/delete). Skills/approach/services stay hardcoded |
| Approach | Lean Next.js: `better-sqlite3` + hand-rolled cookie auth + Nodemailer (Approach 1; Prisma/NextAuth and Drizzle rejected as over-engineering) |

## Architecture

```
abdulFaizaan_portfolio/
├── package.json                next, react, react-dom, better-sqlite3, nodemailer
├── next.config.js
├── .env.example                documented placeholders
├── .env                        placeholder values (gitignored)
├── .gitignore                  node_modules, .next, data.db, .env
├── data.db                     SQLite (gitignored, created on first run)
├── index (1).html              original design reference (kept, untouched)
├── lib/
│   ├── db.js                   better-sqlite3 connection; CREATE TABLE IF NOT EXISTS; seed
│   ├── auth.js                 HMAC session sign/verify, timing-safe login check, requireAdmin
│   └── mail.js                 Nodemailer Gmail transport + sendNewInquiryEmail
├── app/
│   ├── layout.js               metadata, preloader shell
│   ├── globals.css             design CSS ported verbatim from index (1).html
│   ├── page.js                 public site: hero, about, work, skills, approach, freelance, contact
│   ├── admin/
│   │   ├── page.js             login screen (unauthenticated) → redirect to dashboard
│   │   └── dashboard/page.js   Overview / Projects / Inquiries / Profile panels
│   └── actions.js              server actions: login, logout, submitInquiry,
│                               addProject, deleteProject, updateProfile, deleteInquiry
├── tests/smoke.test.js         node:test — DB CRUD + session sign/verify/tamper
└── docs/superpowers/           spec + plan
```

- **Data access:** raw SQL via `better-sqlite3` (synchronous, no ORM). ~50 lines total.
- **Mutations:** Next.js server actions; admin actions call `requireAdmin()` first.
- **Rendering:** public page reads DB per request (no caching layer — negligible traffic).

## Data model

```sql
projects(id INTEGER PK AUTOINCREMENT, name TEXT, category TEXT, description TEXT,
         tags TEXT, year TEXT, sort_order INTEGER, created_at TEXT)
inquiries(id INTEGER PK AUTOINCREMENT, name TEXT, email TEXT, type TEXT,
          message TEXT, is_read INTEGER DEFAULT 0, created_at TEXT)
profile(id INTEGER PK CHECK(id=1), display_name, title, email, location, bio,
        github, linkedin)   -- single row
```

**Seed (first run only):** 4 sample projects from the design (Career Compass, VerityPay, Queue Cure, PhishGuard AI) + profile row with the design's placeholder values, so the site never renders empty.

## Auth

- Env: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET` (all placeholders until user configures).
- Session = `base64(payload).hex(HMAC-SHA256(payload, SESSION_SECRET))`, payload `{admin:true, exp}` (30 days), stored in an HttpOnly, SameSite=Lax cookie.
- Login: timing-safe (`crypto.timingSafeEqual`) comparison against env credentials; sets cookie.
- `requireAdmin()` called at the top of every admin server action; throws if invalid.
- Logout clears the cookie. No user table, no registration, no auth library.

## Email

- `lib/mail.js`: Nodemailer transport `smtp.gmail.com:465` (secure), auth = `GMAIL_USER` / `GMAIL_APP_PASSWORD` placeholders.
- Flow: `submitInquiry` validates → **INSERT into `inquiries` first** → attempt `sendNewInquiryEmail` to `NOTIFY_EMAIL` → on SMTP failure: log error, do not fail the request (inquiry is already stored and visible in admin).
- Email content: plain-text/HTML minimal — name, email, type, message, timestamp.

## Public page mapping (from `index (1).html`)

- All sections kept in order: preloader, header/nav, hero, about, work, skills, approach, freelance, contact, footer.
- CSS ported verbatim into `globals.css` (tokens, reveal animation, responsive breakpoints).
- Work grid: rendered from `projects` table (server-rendered), same card markup.
- Contact: server action instead of localStorage; success/error toast kept.
- Contact/about info (email, links, name, bio): rendered from `profile` table.

## Admin page mapping

- `/admin` unauthenticated → login form (design tokens: panel bg, green accent).
- Authenticated → admin shell exactly as designed: sidebar (Overview, Projects, Inquiries, Profile, View website, Exit admin), stat cards, tables.
- Projects: add form + delete (edit is out of scope — `ponytail:` ceiling: fix a typo by delete + re-add; upgrade path = inline edit).
- Inquiries: list with delete; overview shows 5 most recent; read flag maintained (opened inquiry marks read).
- Profile: form saves to DB → public page reflects on next load.
- Export data button: kept (downloads JSON of current tables).

## Error handling

- Server-side validation: required fields, basic email regex, message length cap (5,000 chars).
- All dynamic output HTML-escaped (design's `esc()` equivalent / React escaping by default).
- Server actions return `{ok:true}` or `{ok:false, error}`; client shows toast.
- SMTP/DB errors logged server-side; user-facing messages never leak internals.

## Testing & verification

1. `tests/smoke.test.js` (node:test, no framework): DB init + project CRUD + inquiry insert + profile update; session sign → verify → tampered-cookie rejected; login check accepts correct / rejects wrong credentials (placeholder values).
2. `npm run build` passes clean.
3. Manual pass with `npm run dev`: public page matches design at desktop + mobile widths; contact form → row in `inquiries` + (placeholder SMTP) no crash; login/logout; add/delete project updates public Work; profile edit updates public contact block.
4. One commit per logical unit; final state pushed to `github.com/abdulfaizaan/portfolio` on `main`.

## Out of scope

- Real API keys (user adds after final build — placeholders everywhere).
- Inquiry reply-from-admin, registration, multi-admin, roles beyond the single admin.
- Project edit UI, image uploads, CMS for hardcoded sections, deployment configuration beyond portability.
- Rate limiting / CSRF tokens beyond Next.js server-action origin checks (personal site, single admin) — `ponytail:` ceiling: brute-force login protection is env-credential-only; upgrade path = add `rate-limiter-flexible` or reverse-proxy throttling if deployed publicly.
