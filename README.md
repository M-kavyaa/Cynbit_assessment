# Cynbit Credential Verification Portal

An independent Full Stack Developer Intern assessment prototype built for Cynbit Technologies' **"Improve Cynbit's Website"** task.

- **Live demo:** https://cynbitassessment-murex.vercel.app
- **Verification lookup:** https://cynbitassessment-murex.vercel.app/verify
- **GitHub:** https://github.com/M-kavyaa/Cynbit_assessment
- **Technical report:** [`TECHNICAL_REPORT.md`](./TECHNICAL_REPORT.md)
- **Original website audit:** [`docs/CYNBIT_WEBSITE_AUDIT.md`](./docs/CYNBIT_WEBSITE_AUDIT.md)

> This prototype uses **fictional demo records** and has no connection to Cynbit Technologies' live website, database, or signing keys. It cannot verify real Cynbit-issued certificates.

## Background

During a read-only audit of `https://cynbit.in/`, I checked its main routes, forms, mobile layout, HTML semantics, SEO metadata, HTTP headers, and asset sizes. The clearest missing feature was **`/verify`**: `https://cynbit.in/llms.txt` lists it for checking internship experience certificates, yet the live URL returns **HTTP 404**.

Because the prompt asks to implement **one** meaningful improvement as a working prototype, I built the `/verify` portal end-to-end and applied the relevant accessibility, responsive, SEO, and security-header fixes inside it. Other `cynbit.in` issues remain open on the live site and are documented as recommendations in `TECHNICAL_REPORT.md`.

## What It Does

- **Public lookup (`/verify`, `/verify/[code]`):** Normalizes IDs, looks up the record, recomputes the SHA-256 digest (and HMAC-SHA256 when `CREDENTIAL_SIGNING_SECRET` is configured) against the original issuance fields, logs the lookup, and displays `VALID`, `REVOKED`, `EXPIRED`, `NOT FOUND`, or `INTEGRITY FAILED`. Includes a copyable verification URL, print styles, and a server-generated SVG QR code (`/api/credentials/[code]/qr`).
- **Issuer admin (`/admin/login`, `/admin`):** Single-admin login using salted `scrypt` password hashing and signed `HttpOnly` session cookies. Admins can issue new demo credentials, search/filter by status, revoke credentials with a required public reason, and view recent verification lookup logs.
- **Storage:** Uses PostgreSQL (`pg` with parameterized SQL and `db/schema.sql`) when `DATABASE_URL` is set (currently connected to Supabase Postgres on Vercel). Falls back to `.data/demo-store.json` only when `DATABASE_URL` is unset for quick local runs.

## Sample Fictional IDs

| Credential ID | Status |
|---|---|
| `CYN-BE-2026-DEMO01` | `VALID` |
| `CYN-BE-2026-DEMO02` | `VALID` (expires Nov 2028) |
| `CYN-BE-2026-REV003` | `REVOKED` (with reason) |
| `CYN-BE-2025-EXP004` | `EXPIRED` |
| `CYN-BE-0000-NONE99` | `NOT FOUND` |

## Stack

Next.js 15 (App Router, TypeScript), Tailwind CSS v4, PostgreSQL (`pg`), Zod, Node.js `crypto` (`SHA-256`, `HMAC-SHA256`, `scrypt`, `timingSafeEqual`), `qrcode`, and `tsx --test`.

## Running Locally

```bash
npm install
cp .env.example .env.local
```

Generate local admin credentials and secrets (never commit `.env.local`):

```bash
npm run auth:hash -- "YourStrongPassword"
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Put `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `SESSION_SECRET` in `.env.local` (plus `DATABASE_URL` and optional `CREDENTIAL_SIGNING_SECRET` / `DATABASE_SSL_CA` if connecting to Postgres). If using a fresh Postgres database, apply the schema and seed the 5 fictional records:

```bash
npm run db:seed
```

Start the app:

```bash
npm run dev
```

## Scripts

- `npm run dev` — local development server
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm test` — unit tests (`tests/core.test.ts`)
- `npm run build` — production build
- `npm run db:seed` — create tables from `db/schema.sql` and insert demo records (skips existing codes)
- `npm run auth:hash -- "<password>"` — print a salted `scrypt` password hash

## API Routes

| Method & Path | Access | Purpose |
|---|---|---|
| `GET /api/health` | Public | Storage mode, DB ping, and auth configuration status |
| `GET /api/credentials/[code]` | Public (rate-limited) | Verify credential status and digest; log lookup |
| `GET /api/credentials/[code]/qr` | Public | SVG QR code pointing to canonical `/verify/[code]` |
| `POST /api/auth/login` | Public (rate-limited) | Verify admin credentials and set signed `HttpOnly` cookie |
| `POST /api/auth/logout` | Public | Clear session cookie |
| `GET /api/auth/me` | Session | Return current session email and expiry |
| `GET /api/admin/credentials` | Admin | List/filter credentials and summary counts |
| `POST /api/admin/credentials` | Admin | Issue new demo credential with SHA-256 digest |
| `PATCH /api/admin/credentials/[code]/revoke` | Admin | Revoke credential with required reason |
| `GET /api/admin/audit` | Admin | Recent verification lookup log entries |
