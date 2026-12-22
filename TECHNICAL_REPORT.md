# Technical Report: Cynbit Credential Verification Portal Prototype

**Candidate:** Kavya Mittal  
**Role:** Full Stack Developer Intern — Technical Assessment  
**Target Site Audited:** `https://cynbit.in/`  
**Live Prototype:** `https://cynbitassessment-murex.vercel.app`  
**Repository:** `https://github.com/M-kavyaa/Cynbit_assessment`  
**Database:** Supabase PostgreSQL (connected via pooled TLS `DATABASE_URL`)  
**Status:** Live independent prototype using fictional demonstration records (not connected to Cynbit's internal database or signing keys).

---

## 1. Problem Statement & Audit Context

During a read-only user and developer audit of `https://cynbit.in/` ([`docs/CYNBIT_WEBSITE_AUDIT.md`](./docs/CYNBIT_WEBSITE_AUDIT.md)), we identified multiple functional, accessibility, SEO, and security opportunities. The highest-impact, verifiable defect was:

- **`https://cynbit.in/verify` returns HTTP 404** (`Node Not Found.`), even though `https://cynbit.in/llms.txt` explicitly advertises it as Cynbit's *"Tamper-proof, ISO 9001:2015 verified experience certificates and digital credentials"* portal.

For a company operating paid **BitElevate** remote engineering internships, recruiters, colleges, and interns rely on public credential verification. Secondary quality gaps observed in the audit included nested `<main>` landmarks, unlabeled `/contact` inputs, `<a><button>` interactive nesting, duplicate `| Cynbit Technologies` `<title>` suffixes, missing canonical/security headers, and a mobile bottom bar overlapping hero CTAs and the open mobile drawer.

---

## 2. Solution Overview

This repository delivers a focused, full-stack **Credential Verification Portal** addressing the broken `/verify` experience while naturally integrating semantic HTML, WCAG accessibility, mobile drawer hygiene, SEO metadata, and HTTP security headers:

1. **Public Verification (`/verify`, `/verify/[code]`):** Normalizes IDs, queries the backing store, recomputes the server-side `SHA-256` digest in constant time, logs the lookup outcome, and displays `VALID`, `REVOKED`, `EXPIRED`, `NOT FOUND`, or `INTEGRITY FAILED` with shareable permalinks, copy-link, print view, and SVG QR code (`/api/credentials/[code]/qr`).
2. **Issuer Admin Console (`/admin`, `/admin/login`):** Protected single-admin workflow to sign in, issue new fictional credentials (generating `CYN-BE-YYYY-XXXXXX` codes + server-side hashes), search/filter by status, revoke credentials with a mandatory public reason via an accessible modal dialog, and inspect verification audit logs.

---

## 3. Architecture & Stack Trade-Offs

| Layer | Choice | Rationale |
|---|---|---|
| **App & API** | Next.js 15 (App Router, TypeScript) | Matches `cynbit.in`'s observable stack; unifies SSR metadata, UI, and API routes with zero separate backend/CORS boilerplate. |
| **Styling** | Tailwind CSS v4 | Lean utility bundle; custom light teal/surface tokens maintain brand cohesion without copying Cynbit's proprietary logo SVG. |
| **Database** | PostgreSQL (`pg`) with `db/schema.sql` | Directly compatible with Supabase Postgres or Neon via one `DATABASE_URL` env var—zero ORM codegen overhead. Falls back explicitly to `.data/demo-store.json` when `DATABASE_URL` is omitted locally. |
| **Admin Auth** | Signed `HttpOnly` cookie (`scrypt` + `HMAC-SHA256`) | Simpler and more reliable than wiring full Supabase Auth OAuth/redirect flows for a single-admin prototype within the assessment deadline. Fails closed if env secrets are missing. |
| **Integrity** | Node.js `crypto` (`SHA-256` + optional `HMAC-SHA256`) | Deterministic canonical payload (`v1`) over immutable issuance fields only—so revoking a certificate updates status without breaking proof of the original issuance hash. |
| **Validation** | Zod | Shared server/client validation and ID normalization across all endpoints and forms. |
| **QR Codes** | `qrcode` (SVG) | Crisp vector QR output with zero external third-party image dependencies. |

### Data Model (`db/schema.sql`)
- **`credentials`:** `id` (UUID PK), `credential_code` (unique), `recipient_name`, `recipient_email` (never exposed publicly), `track`, `cohort`, `credential_type`, `issuer_name`, `issued_at`, `expires_at`, `status` (`VALID` | `REVOKED`), `revoked_at`, `revoked_reason`, `digest_sha256`, `hmac_signature`, `is_demo_record`, timestamps.
- **`verification_logs`:** `id`, `credential_code`, `outcome` (`VALID` | `REVOKED` | `EXPIRED` | `NOT_FOUND` | `TAMPERED`), `checked_at`, truncated `user_agent`.

---

## 4. Security & Quality Controls

- **HTTP Security Headers (`next.config.ts`):** `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and `Content-Security-Policy`.
- **Auth Hardening:** Salted `scrypt` password hashes (`npm run auth:hash`), `crypto.timingSafeEqual` for both password and HMAC verification, `HttpOnly` + `SameSite=Lax` + `Secure` (production) cookies, and `401` on all unauthenticated admin endpoints.
- **Abuse & Data Hygiene:** Per-IP fixed-window rate limiting on `/api/credentials/[code]` (`30/min`) and `/api/auth/login` (`10/min`); public endpoint omits private `recipientEmail` and internal UUID; parameterized SQL prevents injection.
- **Accessibility & SEO:** Single `<main id="main-content">` per page, skip-to-content link, zero `<a><button>` nesting, explicit `<label htmlFor>` + `aria-describedby` + `role="alert"`, accessible modal dialogs (`role="dialog"`, `aria-modal="true"`, `Escape` close), `robots.txt` + `sitemap.xml`, `noindex` on `/admin`, canonical URLs, and single `title.template` suffix.

---

## 5. Testing & Verification Results

- **Static & Unit Checks:**
  - `npm run typecheck` (`tsc --noEmit`): passed with 0 errors.
  - `npm test` (`tsx --test tests/core.test.ts`): **10/10 tests passing** covering canonical digest determinism, tamper detection, revocation integrity preservation, HMAC verification, expiry derivation, code format, `scrypt` hashing, session cookie signing/expiry/tampering, Zod schemas, and rate limiting.
  - `npm run build` (Next.js `15.5.31`): succeeded cleanly (`103 kB` shared First Load JS; `/` `2.4 kB`, `/verify` `2.39 kB`, `/verify/[code]` `5.6 kB`, `/admin` `6.81 kB`).
- **End-to-End API Smoke Tests (against local production build):**
  - Security headers verified live on `/` (`X-Powered-By` absent; CSP, HSTS, `nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy` present).
  - Public HTML semantics verified: `<main>x1`, `<a><button>x0`, single brand suffix in `<title>`, canonical tags present.
  - Public endpoints verified: `VALID` (`200`), `REVOKED` (`200`), `EXPIRED` (`200`), `NOT_FOUND` (`404`), QR SVG (`200 image/svg+xml`).
  - Authenticated lifecycle verified: unauthenticated `GET /api/admin/credentials` → `401`, wrong password → `401`, valid login → signed `HttpOnly` cookie, `POST` issue → `GET` verify `VALID` (`digestOk=true`, `hmacValid=true`) → `PATCH` revoke → `GET` verify `REVOKED` (digest still intact) → duplicate revoke → `409` → audit log updated.
- **Live Production Smoke Test (`https://cynbitassessment-murex.vercel.app`):**
  - `GET /api/health`: `{"ok":true,"storageMode":"postgres","dbConnected":true,"authConfigured":true}`.
  - Live Supabase PostgreSQL lookups verified: `VALID` (`200`, `digestMatches: true`, `hmacValid: true`), `REVOKED` (`200`, integrity preserved), `EXPIRED` (`200`), `NOT_FOUND` (`404`), QR SVG (`200 image/svg+xml`).
  - Live security headers verified (CSP, HSTS, `nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`; `X-Powered-By` absent).
  - Authenticated `/api/admin/credentials` verified (`401` unauthenticated; `200` after login with signed `HttpOnly` `Secure` cookie; `total=5`, `valid=3`, `revoked=1`, `expired=1`, live audit log counter incrementing).
- **Browser Visual QA (`1440×900` & `390×844`):**
  - Verified clean hero layout, demo lookup chips, `VALID`/`REVOKED` cards, QR rendering, `/admin/login` label bindings, and zero mobile CTA overlap.
  - **Defect caught & fixed during QA:** `<header>`'s `backdrop-blur` created a CSS containing block trapping the fixed mobile drawer to header height (~`109px`). Fixed by rendering the mobile drawer outside `<header>` with `h-dvh`, squared the QR container (`aspect-square max-w-none`), and set `prefetch={false}` on protected `/admin` links to avoid aborted unauthenticated RSC prefetches.

---

## 6. Limitations & Production Readiness Notes

- **Demo Scope:** Uses fictional records only. Connecting to real Cynbit credentials requires migrating Cynbit's authoritative database records and issuing keys into the schema contract (`db/schema.sql`) and removing the demo disclaimer banner.
- **In-Memory Rate Limiter:** Effective for single-instance demos; multi-region Vercel serverless production should replace `src/lib/rate-limit.ts` with Redis / Upstash.
- **Single-Admin Auth vs. RBAC:** Uses one configured admin credential for assessment simplicity. Production should add role-based multi-user accounts (e.g., Supabase Auth / SSO + MFA), issuer audit attribution, and rotating signing keys (`kid` versioning).
- **Local Fallback Store:** `.data/demo-store.json` is intended solely for local evaluation; serverless deployments **must** set `DATABASE_URL` (Supabase/Neon Postgres) for durable persistence across cold starts.
- **PDF Certificate Generation:** Print-friendly CSS is provided; server-rendered signed PDF downloads and W3C Verifiable Credential JSON-LD exports are natural next enhancements.
