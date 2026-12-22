# Cynbit Credential Verification Portal (Assessment Prototype)

An independent **Full Stack Developer Intern** technical assessment prototype built for Cynbit Technologies' *"Improve Cynbit's Website"* challenge.

- **Live Demo:** https://cynbitassessment-murex.vercel.app
- **Verification Page:** https://cynbitassessment-murex.vercel.app/verify
- **GitHub Repository:** https://github.com/M-kavyaa/Cynbit_assessment

> **Disclaimer:** This is an independent demonstration prototype using **fictional sample records**. It does not connect to Cynbit Technologies' internal databases or signing keys and cannot verify real Cynbit-issued certificates.

## Why This Feature?

During a read-only user and developer audit of `https://cynbit.in/` (documented in [`docs/CYNBIT_WEBSITE_AUDIT.md`](./docs/CYNBIT_WEBSITE_AUDIT.md)), we found that `https://cynbit.in/llms.txt` explicitly advertises **`https://cynbit.in/verify`** as the portal for *"Tamper-proof, ISO 9001:2015 verified experience certificates"*, yet the live route returned **HTTP 404**.

This repository implements a clean, tamper-evident full-stack `/verify` portal and naturally resolves key quality gaps identified in the audit (single `<main>` landmarks, accessible `<label htmlFor>` bindings, no nested `<a><button>` tags, skip link, clean mobile drawer without overlapping bars, deduplicated page `<title>` templates, canonical/OG metadata, and hardened HTTP security headers).

## Key Features

- **Public Verification Lookup (`/verify` & `/verify/[code]`):**
  - Clear `VALID`, `REVOKED`, `EXPIRED`, `NOT FOUND`, and `INTEGRITY FAILED` states.
  - Shareable canonical URLs with dynamic SEO/Open Graph metadata, copy-link button, and print-friendly verification view.
  - Live **server-side SHA-256 integrity verification** (and optional HMAC-SHA256 verification when `CREDENTIAL_SIGNING_SECRET` is set).
  - Server-generated **SVG QR code** endpoint (`/api/credentials/[code]/qr`).
- **Protected Issuer Admin Console (`/admin`):**
  - Single-admin authentication using `scrypt` password hashing, `timingSafeEqual`, and HMAC-SHA256 signed `HttpOnly` session cookies.
  - Issue new fictional credentials (auto-generates unique `CYN-BE-YYYY-XXXXXX` code + SHA-256 digest).
  - Search/filter issued records by ID, recipient, track, or status.
  - Revoke credentials with a mandatory public reason via an accessible modal dialog (`role="dialog"`, `aria-modal="true"`, `Escape` close).
  - Inspect recent verification lookup audit logs.
- **Database Flexibility:**
  - **PostgreSQL / Supabase / Neon:** Set `DATABASE_URL` and run `npm run db:seed` (uses parameterized `pg` queries and `db/schema.sql`).
  - **Local Demo Fallback:** When `DATABASE_URL` is omitted during local evaluation, data runs in `.data/demo-store.json` seeded with 5 fictional records. The active storage mode is shown transparently in `/api/health` and `/admin`.

## Sample Fictional Demo IDs

| Credential ID | Expected Status |
|---|---|
| `CYN-BE-2026-DEMO01` | `VALID` |
| `CYN-BE-2026-DEMO02` | `VALID` (expires Nov 2028) |
| `CYN-BE-2026-REV003` | `REVOKED` (with reason) |
| `CYN-BE-2025-EXP004` | `EXPIRED` |
| `CYN-BE-0000-NONE99` | `NOT FOUND` |

## Tech Stack

- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4
- **Database:** PostgreSQL (`pg`) — Supabase / Neon compatible (`db/schema.sql`)
- **Validation:** Zod (shared schemas)
- **Integrity & Auth:** Node.js `crypto` (`SHA-256`, `HMAC-SHA256`, `scrypt`, `timingSafeEqual`)
- **QR Generation:** `qrcode` (SVG)
- **Testing:** `tsx --test` (Node built-in test runner)
- **Deployment:** Vercel + GitHub

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Generate a secure admin password hash and session secret:
   ```bash
   npm run auth:hash "YourStrongPasswordHere"
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Fill in `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `SESSION_SECRET` inside `.env.local`.

3. **Optional — Connect Supabase PostgreSQL:**
   Paste your Supabase Postgres URI into `DATABASE_URL`, then run:
   ```bash
   npm run db:seed
   ```
   *(Or run `db/schema.sql` directly in Supabase SQL Editor and seed via `npm run db:seed`.)*

4. **Start the dev server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run typecheck` | Run TypeScript strict type checking |
| `npm test` | Run automated unit tests (`tests/core.test.ts`) |
| `npm run build` | Build production bundle |
| `npm run start` | Serve production build locally |
| `npm run db:seed` | Apply `db/schema.sql` and seed demo rows into `DATABASE_URL` |
| `npm run auth:hash -- "<pw>"` | Generate a `scrypt` hash for `ADMIN_PASSWORD_HASH` |

## API Endpoints

| Method & Route | Auth | Description |
|---|---|---|
| `GET /api/health` | Public | Storage mode, DB connectivity, and auth config status |
| `GET /api/credentials/[code]` | Public (rate-limited) | Verify credential, check SHA-256 digest, log lookup |
| `GET /api/credentials/[code]/qr` | Public | SVG QR code pointing to canonical `/verify/[code]` |
| `POST /api/auth/login` | Public (rate-limited) | Verify admin credentials and set signed `HttpOnly` cookie |
| `POST /api/auth/logout` | Public | Clear session cookie |
| `GET /api/auth/me` | Session | Check current admin session |
| `GET /api/admin/credentials` | Admin | List/filter credentials and summary counts |
| `POST /api/admin/credentials` | Admin | Issue new credential with SHA-256 digest |
| `PATCH /api/admin/credentials/[code]/revoke` | Admin | Revoke credential with mandatory reason |
| `GET /api/admin/audit` | Admin | Fetch recent verification lookup logs |

## Documentation

- [`TECHNICAL_REPORT.md`](./TECHNICAL_REPORT.md) — concise engineering report (problem, architecture choices, security, testing, limitations).
- [`docs/CYNBIT_WEBSITE_AUDIT.md`](./docs/CYNBIT_WEBSITE_AUDIT.md) — full read-only audit of `https://cynbit.in/` with screenshots.
