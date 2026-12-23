# Technical Report — Cynbit Website Assessment

**Candidate:** Kavya Mittal  
**Role:** Full Stack Developer Intern  
**Audited Website:** `https://cynbit.in/` *(read-only audit; production site was not modified)*  
**Independent Prototype:** `https://cynbitassessment-murex.vercel.app`  
**Repository:** `https://github.com/M-kavyaa/Cynbit_assessment`  
**Full Audit Notes:** [`docs/CYNBIT_WEBSITE_AUDIT.md`](./docs/CYNBIT_WEBSITE_AUDIT.md)

---

## 1. Original Audit Summary

Before writing any code, I reviewed `https://cynbit.in/` on desktop (`1440×900`) and mobile (`390×844`) along with SSR HTML, HTTP headers, `robots.txt`, `sitemap.xml`, and `llms.txt` (13 screenshots are saved in `docs/screenshots/`). I did not submit any production forms and did not have access to Cynbit's source code or backend.

The site runs on Next.js App Router behind `nginx/1.24.0 (Ubuntu)` with Tailwind CSS v4.2.4. The visual layout is clean overall, but the audit surfaced concrete defects across routing, functionality, accessibility, mobile layout, SEO, and HTTP headers.

---

## 2. Why I Built `/verify` as the Main Improvement

The assessment asks to identify **one** meaningful improvement and build it as a working prototype. I picked the certificate verification experience (`/verify`) because:

1. **It is a verified broken link on a trust-critical flow.** `https://cynbit.in/llms.txt` lists `https://cynbit.in/verify` as the place to verify ISO 9001:2015 internship experience certificates, but visiting it returns **HTTP 404** (`docs/screenshots/verify-404-desktop.png`).
2. **It fits Cynbit's business model.** Students, recruiters, and colleges evaluating BitElevate internships need a direct way to check whether a certificate ID is valid, revoked, or expired.
3. **It exercises full-stack fundamentals cleanly.** A working verifier needs database modeling, server-side validation, integrity checking, QR generation, protected write actions (issue/revoke), and accessible error/loading states—without drifting into a full website redesign.

---

## 3. Audit Coverage: Prototype vs. Live `cynbit.in`

Nothing in this repository edits `cynbit.in`. The table below separates patterns **demonstrated in my independent prototype** from issues that **remain open on `cynbit.in`**.

| Original `cynbit.in` Finding (Evidence) | Prototype Status | Open on `cynbit.in`? |
|---|---|---|
| `/verify` returns HTTP 404 (`llms.txt`, `verify-404-desktop.png`) | Implemented `/verify` and `/verify/[code]` with DB persistence | Yes |
| Nested `<main>` inside `<main>` on 6+ routes (SSR HTML) | Single `<main id="main-content">` per page | Yes |
| `/contact`: 5 `<label>` tags missing `for`; inputs missing `id`/`aria-label` | All prototype inputs bound via `htmlFor`/`id`, `aria-describedby`, `role="alert"` | Yes |
| 5 invalid `<a><button>` nestings on `/` (SSR HTML) | Replaced with styled `<Link>` (`0` nested buttons) | Yes |
| No skip link; newsletter modal missing `role="dialog"` | Skip link added; drawer and revoke modal use `role="dialog"`, `aria-modal="true"`, `Escape` close | Yes |
| Fixed mobile bottom bar overlaps `View work` CTA (`home-mobile-390.png`) | No floating bottom bar; full-opacity hero actions on initial render | Yes |
| Mobile drawer clipped with double scrollbar (`home-mobile-menu-390.png`) | Full-viewport `h-dvh` drawer rendered outside `<header>` with body scroll lock | Yes |
| Duplicate `\| Cynbit Technologies` `<title>` suffix; missing canonical on 10+ routes | Single suffix via `title.template`, canonicals, OG tags, `robots.txt`, `sitemap.xml` | Yes |
| Missing HSTS, CSP, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`; exposed `X-Powered-By` | Headers configured in `next.config.ts`; `poweredByHeader: false` (CSP caveats noted below) | Yes |
| Weak loading feedback on dynamic routes | Added `src/app/verify/[code]/loading.tsx` skeleton (`aria-busy`, screen-reader status) | Partially applicable |

### Remaining `cynbit.in` Issues (Recommended for Cynbit's Team)

These issues were verified during the audit but intentionally left out of the prototype to keep scope focused:

- **`/case-studies` filters:** Clicking `Software Dev`, `Cloud Strategy`, and `Digital Marketing` left all 13 cards unchanged in DOM.
- **`/blog` pagination:** Page 1 links `Previous Page` to `/blog?page=0`, which shows an empty state with no pagination links to navigate back.
- **Content & contact inconsistencies:** `"Unheared Stories"` typo in `/diaries` `<h1>`; `", Our architects"` typo on `/contact`; three different emails across `llms.txt`/JSON-LD (`contact@`), footer (`opportunities@`), and `/contact` (`opportunities@`, `support@`).
- **Empty/missing headings & links:** 3 empty `<a href="">` anchors in `/team` hydrated DOM; empty initial `<h1>` on `/diaries/attendance-chase`; abstract wireframe visual on `/products`.
- **Assets & performance:** Newsletter modal requests `w=3840&q=75` via `/_next/image` for `28.8×28.8px` `pravatar.cc` avatars (one rendered blank); `225.9 KB` raw Tailwind CSS (`31.1 KB` gz); `112.6 KB` raw `polyfills` chunk; `gzip` only (no Brotli). Mobile Lighthouse 13.6.0 (Slow 4G, Dec 23, 2026) measured **Performance `43`**, **LCP `12.8 s`**, **TBT `1,360 ms`**, **Speed Index `6.3 s`**, **Accessibility `82`** (color contrast, link-in-text-block, list structure, heading order), and flagged **`Material Symbols Outlined` at `1,119.9 KiB`** (66% of the `1,698 KiB` payload), **`HTTP/1.1`** across all requests (estimated `2.4 s` savings from HTTP/2 or HTTP/3), **828 DOM elements**, and **missing CSP, HSTS, COOP, and clickjacking headers**.

---

## 4. Implementation & Technical Choices

- **Framework:** Next.js 15 (App Router, TypeScript) + Tailwind CSS v4. Matches `cynbit.in`'s observable stack and keeps pages, SSR metadata, and API routes in one repo.
- **Database (`pg` + `db/schema.sql`):** Connected to Supabase PostgreSQL via pooled URI (`DATABASE_URL`). Using `pg` with parameterized SQL keeps queries transparent and avoids ORM codegen overhead. Two tables are used:
  - `credentials`: issuance fields, unique `credential_code`, private `recipient_email` (never returned publicly), lifecycle `status` (`VALID` | `REVOKED`), `revoked_at`, `revoked_reason`, `digest_sha256`, optional `hmac_signature`.
  - `verification_logs`: `credential_code`, `outcome` (`VALID` | `REVOKED` | `EXPIRED` | `NOT_FOUND` | `TAMPERED`), `checked_at`, truncated `user_agent`.
- **Local fallback:** When `DATABASE_URL` is omitted locally, `src/lib/store.ts` stores fictional records in `.data/demo-store.json`. On Vercel, `DATABASE_URL` points to Supabase Postgres (`storageMode: "postgres"`).
- **Integrity checking (`src/lib/crypto.ts`):** Builds a deterministic JSON payload (`v: 1`) from immutable issuance fields (`credentialCode`, `recipientName`, `track`, `cohort`, `credentialType`, `issuerName`, `issuedAt`, `expiresAt`) and computes its `SHA-256` hex digest (plus optional `HMAC-SHA256` when `CREDENTIAL_SIGNING_SECRET` is set). Revocation fields are excluded so revoking a certificate keeps proof of the original issued payload intact.
- **Auth (`src/lib/auth.ts`):** Single-admin login instead of full Supabase Auth to avoid unnecessary OAuth/redirect/RLS setup for one demo issuer. Uses salted `scrypt` password hashes (`scripts/hash-password.mjs`), `crypto.timingSafeEqual`, and HMAC-signed `HttpOnly`, `SameSite=Lax`, `Secure` (in production) session cookies. Fails closed if env vars are unset.
- **QR & canonical URLs:** `qrcode` renders inline SVG at `/api/credentials/[code]/qr`. Both the QR endpoint and `/verify/[code]` now use `getSiteUrl()` (`NEXT_PUBLIC_SITE_URL`, then Vercel's `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`, then `http://localhost:3000`) instead of trusting raw `x-forwarded-host` / `x-forwarded-proto` headers.

---

## 5. Honest Security & Engineering Limitations

I avoided claiming features are "production-ready" where shortcuts exist for prototype scope:

- **SHA-256 scope:** Recomputing the digest catches direct edits to credential rows inside the database, *not* a compromised app server or attacker who holds `CREDENTIAL_SIGNING_SECRET`.
- **Content Security Policy:** `'unsafe-eval'` is now omitted in production builds (enabled only in dev). `'unsafe-inline'` remains in `script-src` because Next.js static prerendering emits inline hydration scripts; removing it requires per-request nonce middleware, which trades away static prerendering.
- **PostgreSQL TLS verification:** Testing strict `rejectUnauthorized: true` against Supabase's session pooler from Node failed with `SELF_SIGNED_CERT_IN_CHAIN` (the pooler chain is not in Node's default CA bundle). Rather than break the live connection, `src/lib/store.ts` now enables strict TLS verification automatically when `DATABASE_SSL_CA` is provided, and falls back to `rejectUnauthorized: false` otherwise. For production, supply Supabase's CA certificate via `DATABASE_SSL_CA`.
- **Rate limiting:** `src/lib/rate-limit.ts` uses an in-memory `Map`, which resets on serverless cold starts and is not shared across Vercel instances. Production should use Redis / Upstash.
- **SSR lookup logging:** Visiting `/verify/[code]` logs a row in `verification_logs`, so browser refreshes and crawler visits also increment the lookup count.
- **Admin UI structure:** `src/components/AdminDashboard.tsx` handles issuing, filtering, revoking, and audit display in one client file. For a larger team codebase, splitting each section into separate components would be cleaner.
- **Single-admin auth:** Production should move to multi-user RBAC (e.g., Supabase Auth or SSO + MFA), per-issuer attribution, and key rotation.

---

## 6. Verification & Testing

- **TypeScript & unit tests:** `npm run typecheck` passes with 0 errors; `npm test` runs 10 unit tests (`tests/core.test.ts`) covering canonical hashing, tamper detection, revocation integrity preservation, HMAC validation, expiry checks, code format, `scrypt` hashing, session token tampering/expiry, Zod schemas, and rate limiting.
- **Production build:** `npm run build` succeeds cleanly (Next.js `15.5.31`).
- **API & auth smoke checks:** Verified locally and on `https://cynbitassessment-murex.vercel.app` (`GET /api/health` returning `storageMode: "postgres"`, `VALID`/`REVOKED`/`EXPIRED`/`NOT_FOUND` statuses, QR SVG output, unauthenticated `401`, login cookie flags, issue → verify → revoke → duplicate revoke `409` → audit log persistence, and response headers including CSP without `'unsafe-eval'`).
- **Browser checks (`1440×900` & `390×844`):** Caught and fixed a real CSS bug in the first QA pass where `<header>`'s `backdrop-blur` trapped the `fixed` mobile drawer at header height (~`109px`); verified the drawer now covers the full `390×844` viewport cleanly. Also squared the QR code (`180×180px`) and tightened its `<aside>` with `self-start` to remove excess vertical whitespace.
- **Lighthouse (Mobile, Lighthouse 13.6.0, Slow 4G throttling, Dec 23, 2026):**

| Metric | `cynbit.in` (`/`) | Prototype (`/`) | Prototype (`/verify/CYN-BE-2026-DEMO01`) |
|---|---|---|---|
| **Performance** | **43** | **82** | **87** |
| **Accessibility** | **82** | **100** | **100** |
| **Best Practices** | **100** *(warns: no CSP/HSTS/XFO/COOP)* | **96** *(fixed below)* | **96** *(fixed below)* |
| **SEO** | **100** *(`rel=canonical` N/A)* | **100** | **92** *(fixed below)* |
| **FCP / LCP** | `2.1 s` / `12.8 s` | `1.4 s` / `1.4 s` | `1.0 s` / `1.0 s` |
| **TBT / CLS / SI** | `1,360 ms` / `0.009` / `6.3 s` | `520 ms` / `0` / `5.4 s` | `500 ms` / `0` / `2.3 s` |
| **Total Payload** | `1,698 KiB` (`1,120 KiB` icon font) | `179 KiB` | `198 KiB` |
| **DOM Elements** | `828` (depth `16`) | `128` (depth `11`) | `157` (depth `12`) |
| **Main-Thread Work** | `7.2 s` (`15` long tasks) | `2.2 s` (`7` long tasks) | `2.0 s` (`5` long tasks) |
| **HTTP Protocol** | `http/1.1` (est. `2.4 s` savings) | HTTP/2+ | HTTP/2+ |

  - **Two prototype issues caught by Lighthouse and fixed immediately:**
    1. `/favicon.ico` returned `404` (only deduction on Best Practices `96`). Added `public/favicon.ico` and `src/app/icon.svg`.
    2. Next.js 15 streamed `<meta name="description">` after `</head>` on dynamic `/verify/[code]` (`headEnd=987`, `descPos=7841`), causing Lighthouse SEO `92`. Added `htmlLimitedBots` in `next.config.ts` so crawlers and Lighthouse receive blocking `<head>` metadata.
  - Note: Prototype `/` TTFB was `2.69 s` on the cold Lighthouse load (warm server response observed: `87 ms` on `/`, `60 ms` on `/verify/[code]`). Re-running Lighthouse after this deploy will verify `100` Best Practices and `100` SEO.
