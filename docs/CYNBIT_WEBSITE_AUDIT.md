# Cynbit Technologies Website Audit (`https://cynbit.in/`)

**Prepared for:** Full Stack Developer Intern Technical Assessment — Phase 2  
**Audit Date:** December 22, 2026 (Audit-only phase; no prototype code written or deployed)  
**Target Site:** `https://cynbit.in/`  
**Viewports Audited:** Desktop (`1440×900`) and Mobile (`390×844`)

> **Methodology & Epistemic Note**  
> This audit uses only publicly accessible pages, read-only browser inspection, and passive HTTP `GET`/`HEAD` requests. **No production forms were submitted** (zero `POST` requests with synthetic leads or applications), and no access controls, login walls, or private backend systems were accessed.  
> Throughout this report, findings are explicitly tagged as:
> - **[Verified]** — directly observed in live browser rendering, screenshots, DOM, or HTTP/HTML responses.
> - **[Hypothesis]** — reasoned architectural inference based on observable clues (not verified against private source code).
> - **[Not Measurable]** — could not be captured accurately under browser sandbox constraints (e.g., `PerformanceObserver` LCP/CLS/INP, `document.fonts`, exact byte-level `transferSize` for every third-party subresource).

---

## 1. Website Overview

**Cynbit Technologies Private Limited** (CIN: `U62011RJ2024PTC093652`, headquartered at 32/115 Pratap Nagar, Jaipur, Rajasthan 302033) operates `https://cynbit.in/` as a combined **B2B software/AI agency marketing site**, **proprietary SaaS product showcase**, **talent hiring hub**, and **paid remote engineering lab / internship funnel (BitElevate)**.

### Visual Baseline
![Homepage desktop hero at 1440x900](screenshots/home-desktop-1440.png)

### Observable Site Structure & Navigation
- **Header Navigation (`<header>` / `<nav>`):**
  - Logo (`/`)
  - **Company** dropdown: `Our Story` (`/story`), `Our Team` (`/team`), `Careers` (`/careers`), `Social Impact` (`/impact`)
  - **Expertise** dropdown: `Services Hub` (`/services`), `Product Suite` (`/products`), `Case Studies` (`/case-studies`)
  - **BitElevate** dropdown: `The Ecosystem` (`/bitelevate`), `Learning Paths` (`/bitelevate/paths`), `Student Diaries` (`/diaries`)
  - Direct links: `Blog` (`/blog`), `Contact` (`/contact`)
  - Primary CTA button: `Join Us` (opens "The Architect's Digest" newsletter modal)
- **Footer (`<footer>`, 21 links):** Social links (LinkedIn, Instagram, Facebook, X), contact email (`opportunities@cynbit.in`), 3 phone numbers (`+91 89479 62667`, `+91 78912 09777`, `+91 83023 37367`), `Explore` links (`/story`, `/team`, `/services`, `/products`, `/internship`), `Impact` links (`/impact`, `/blog`, `/privacy`, `/contact`), newsletter button, legal/meta bar (`/terms`, `/cookies`, `/navigation`).
- **Machine-Readable Files:** `/robots.txt` (`HTTP 200`, `733 B`), `/sitemap.xml` (`HTTP 200`, `14,264 B`, `82` URLs), `/llms.txt` (`HTTP 200`, `2,838 B`).

![Homepage footer desktop](screenshots/home-footer-desktop.png)

### Observable Stack Clues
- **[Verified]** **Next.js App Router** (`/_next/static/chunks/main-app-*.js`, `/_next/static/chunks/app/(marketing)/page-*.js`, RSC prefetch queries `?_rsc=...`, `x-nextjs-cache: HIT`, `x-nextjs-prerender: 1`, `X-Powered-By: Next.js`).
- **[Verified]** **Tailwind CSS v4.2.4** (header comment inside `/_next/static/css/57ff0b2b25dad4bf.css`), styled with Material Design 3-like semantic tokens (`bg-surface`, `bg-surface-container-low`, `text-on-surface`).
- **[Verified]** **Google Fonts / Material Symbols Outlined** + two self-hosted `woff2` fonts under `/_next/static/media/`.
- **[Verified]** **Google Tag Manager / GA4** (`https://www.googletagmanager.com/gtag/js?id=G-LK6CQWCWX0`).
- **[Verified]** Reverse proxy / host: `Server: nginx/1.24.0 (Ubuntu)`.
- **[Verified]** **Cashfree payment integration** advertised on `/bitelevate` (`₹3,999` sprint checkout CTA; not triggered).
- **[Hypothesis]** App uses route groups (e.g., `app/(marketing)/layout.tsx` and `app/(marketing)/template.tsx` are visible in chunk names) and likely uses React client components for interactive tabs, accordions, modals, and forms.

---

## 2. User Journey Analysis

The site serves **four distinct target audiences**, each with a primary conversion goal:

| Audience | Entry Pages | Core Goal | Friction Observed |
|---|---|---|---|
| **1. B2B Founders / CTOs / Clients** | `/`, `/services`, `/products`, `/case-studies` | Evaluate engineering credibility, filter relevant past work, request a demo or discovery call | `/case-studies` category filters did not filter cards; `/products` hero preview renders an abstract wireframe placeholder rather than real product UI; `/contact` has no ticket/tracking feedback visible pre-submission and mixes 3 different email addresses across the site (`contact@`, `opportunities@`, `support@`). |
| **2. Students / BitElevate Prospects** | `/bitelevate`, `/bitelevate/paths`, `/diaries`, `/internship` | Understand the ₹3,999 remote lab, verify legitimacy/certificates, customize a path, enroll or apply | **`/verify` (advertised in `llms.txt` for ISO 9001:2015 certificate verification) returns HTTP 404**; `/bitelevate/paths` primary CTA (`Generate My Custom Path`) sits below the fold; `/diaries` has typo `"Unheared Stories"` in `<h1>` and diary detail page rendered empty `<h1>` initially. |
| **3. Recruiters / Colleges / Verifiers** | `/llms.txt`, `/verify`, `/impact` | Verify student/intern experience certificates and company legitimacy | **Complete dead end:** `https://cynbit.in/verify` returns `HTTP 404` ("Node Not Found."), breaking the trust loop for both employers and academic credit verification. |
| **4. Job & Internship Applicants** | `/careers`, `/careers/full-stack-developer-intern`, `/internship` | Browse open roles (20 live openings: 12 Internships, 8 Full-Time), submit a detailed application | Lengthy single-page forms (23 fields on `/careers/full-stack-developer-intern`, 24 fields on `/internship`); no visible public status-lookup route on the marketing nav (assessment email references a dedicated submission/status portal link separately). |

### Key Content Pages Visual Reference
| Services Hub | Product Ecosystem | BitElevate Lab |
|---|---|---|
| ![Services desktop](screenshots/services-desktop.png) | ![Products desktop](screenshots/products-desktop.png) | ![BitElevate desktop](screenshots/bitelevate-desktop.png) |

| Careers Listing (20 Openings) | Career Detail (`Full Stack Developer Intern`) | Blog Index |
|---|---|---|
| ![Careers desktop](screenshots/careers-desktop.png) | ![Career detail desktop](screenshots/career-detail-desktop.png) | ![Blog desktop](screenshots/blog-desktop.png) |

---

## 3. Functional Audit

### Page-by-Page Inventory (`1440×900` + SSR HTML Check)

| Route | HTTP | Raw HTML | `<main>` Count | Canonical / Robots | Title / Meta Issue | Key Functional Observations |
|---|---|---|---|---|---|---|
| `/` | 200 | `102,487 B` | 1 | Missing / Missing | **Double suffix:** `... \| Cynbit Technologies \| Cynbit Technologies` | Rotating `<h1>` (`Mobile apps.` / `AI automation.` / `AI agents.`), 5 invalid `<a><button>` wrappers, newsletter modal missing dialog ARIA. |
| `/story` | 200 | — | — | — | Double suffix | 2021–2024 timeline; CTAs to `/contact`, `/team`. |
| `/team` | 200 | `62,772 B` | 1 | Missing / Missing | Double suffix | Leadership cards (Mohak Saini, Ashutosh Upadhyay, Dhawan Nama). Browser DOM showed 3 empty `<a href="">` links inside `<main>` (likely empty social placeholders). |
| `/services` | 200 | `78,302 B` | 1 | Missing / Missing | Single suffix (OK) | 3 service pillars + tech stack; CTAs route to `/contact`. |
| `/products` | 200 | `84,308 B` | 1 | Missing / Missing | Double suffix | 3 product tabs (`Cynbit Studio`, `TenantEase`, `Revio`) + 4-field `Request Studio Demo` form (`name`, `email`, `company`, `notes`, all required). Hero visual is an abstract skeleton wireframe. |
| `/case-studies` | 200 | `158,659 B` | **2 (nested)** | Missing / Missing | **Reuses homepage title & desc** | 13 case studies. **Bug [Verified in browser]:** clicking `Software Dev`, `Cloud Strategy`, and `Digital Marketing` filters left DOM link count (`13`) and visible card count (`4` at `y=700`) unchanged. |
| `/case-studies/wizhealth-ai-diagnostic` | 200 | — | — | — | Reuses homepage title & desc | Detail page loads cleanly (`200`), lacks unique SEO metadata. |
| `/bitelevate` | 200 | `226,045 B` | **2 (nested)** | Present / `index, follow` | Double suffix | 6 lab tabs (tested: `Python Backend Lab` switched cleanly), 7 FAQ accordions (tested: expanded cleanly), 8-field enrollment form with **Cashfree ₹3,999** CTA. |
| `/bitelevate/paths` | 200 | `67,860 B` | **2 (nested)** | Missing / Missing | Double suffix | 16 dimensions; `Generate My Custom Path` opens modal/form cleanly (requires scroll to reach). |
| `/careers` | 200 | `127,814 B` | 1 | Missing / Missing | Double suffix (`Careers \| Cynbit Technologies \| Cynbit Technologies`) | 20 live openings (12 Internships, 8 Full-Time). |
| `/careers/full-stack-developer-intern` | 200 | `85,014 B` | 1 | Missing / Missing | Double suffix *(SSR meta description IS present, 88 chars)* | 23-field multi-section form with dynamic `+ Add another qualification`. Note: role explicitly lists React/Next.js + Node.js/Python/Django. |
| `/internship` | 200 | `77,678 B` | 1 | Present / Missing | Double suffix *(SSR meta description IS present, 186 chars)* | 24-field application form with optional/disabled school-details toggle and 6 track selector buttons. |
| `/diaries` | 200 | `72,769 B` | 1 | Missing / Missing | **Reuses homepage title & desc** | **Typo [Verified in SSR HTML]:** `<h1>` reads `"Student Diaries: Unheared Stories"`. |
| `/diaries/attendance-chase` | 200 | — | — | — | Reuses homepage title & desc | Renders entry content, empty `<h1>` initially on load. |
| `/blog` | 200 | `93,655 B` | **2 (nested)** | Missing / Missing | Double suffix | Search (`?q=Agent`) works (6 results). **Bug [Verified in SSR HTML & browser]:** Page 1 links `Previous Page` to `/blog?page=0`. |
| `/blog?page=0` | 200 | `57,401 B` | **2 (nested)** | Missing / Missing | Double suffix | Renders empty state (`"No insights matching your criteria were found."`) with **zero** pagination links to recover. |
| `/contact` | 200 | `66,083 B` | **2 (nested)** | Missing / Missing | Double suffix | **Typo:** `"...scaling digitally, Our architects..."`. **A11y bug [Verified in SSR HTML]:** 5 `<label>` tags lack `for`; 5 inputs lack `id`/`aria-label`. No `action`/`method` fallback (client-only handler). |
| `/privacy`, `/terms`, `/cookies` | 200 | — | — | — | Double suffix | Dated `May 20, 2026`. |
| `/navigation` | 200 | — | 2 (browser) | — | Double suffix | HTML directory of 18 internal links. |
| `/verify` *(from `/llms.txt`)* | **404** | `0 B` (error) | — | — | None | **Critical broken route:** Referenced in `https://cynbit.in/llms.txt` as ISO 9001:2015 certificate verification portal, returns **HTTP 404**. |

> **Verification Correction:** An initial automated DOM read suggested `/careers/full-stack-developer-intern` and `/internship` lacked meta descriptions. Re-checking the raw SSR HTML confirmed both pages **do** include `<meta name="description">` (`88` chars and `186` chars, respectively), so they are accurately marked as present above.

### Broken `/verify` Route Evidence
![404 response on https://cynbit.in/verify](screenshots/verify-404-desktop.png)

### Form Inventory & Validation Audit (Read-Only)
1. **Newsletter Modal (`Join Us` / `Join the Newsletter`):** Opens cleanly in browser; lacks `role="dialog"` / `aria-modal="true"`; loads 4 external `pravatar.cc` avatars where one rendered as a blank white circle.
2. **Contact Inquiry Form (`/contact`):** 5 fields (`fullName`, `email`, `company`, `industry`, `message`). HTML5 `required` + `type="email"` present; no `action`/`method`/`novalidate` attributes (client-side React submit handler). All 5 `<label>` tags lack `for` and all 5 inputs lack `id`/`aria-label` **[Verified in SSR HTML]**.
3. **Product Demo Form (`/products`):** 4 required fields (`name`, `email`, `company`, `notes`).
4. **BitElevate Enrollment Form (`/bitelevate`):** 8 fields + Cashfree `₹3,999` payment trigger + advisor option.
5. **Career Application (`/careers/full-stack-developer-intern`):** 23 fields across 4 sections with dynamic repeatable qualification block.
6. **Student Internship Form (`/internship`):** 24 fields with 6 track selector buttons.

*Note on submission behavior:* Because no forms were submitted to production, server-side validation, error toast states, loading spinners, rate limiting, spam protection, and confirmation states are **[Not Verified]**.

![Contact form desktop](screenshots/contact-form-desktop.png)

### Mobile Responsiveness Audit (`390×844`)
- **[Verified]** Zero horizontal overflow on both `/` (`375.2px` wide) and `/contact` (`375.2px` wide).
- **[Verified] Critical Mobile Overlap on `/`:** The fixed floating bottom navigation bar (`height: 108.3px`) overlaps and partially hides the hero `View work` CTA button on initial load. Additionally, the `Start discovery` CTA and hero paragraph appeared mid-fade/low-opacity right after page load (entrance animation still settling).
- **[Verified] Mobile Navigation Drawer Bug:** Opening the hamburger menu produces a **double vertical scrollbar**, hides/clips the top close button out of the screenshot viewport, and leaves the fixed bottom navigation bar overlaid on top of the drawer.
- **[Verified]** `/contact` mobile form stacks cleanly (`277.6px` wide, `56px`-tall `Send Inquiry` touch target). The copy typo `"...scaling digitally, Our architects..."` is clearly visible above the fold.

| Mobile Homepage (`390×844`) | Mobile Drawer Open (`390×844`) | Mobile Contact (`390×844`) |
|---|---|---|
| ![Home mobile overlapping bottom nav](screenshots/home-mobile-390.png) | ![Mobile menu drawer double scrollbar](screenshots/home-mobile-menu-390.png) | ![Contact mobile](screenshots/contact-mobile-390.png) |

---

## 4. Technical Audit

### HTTP Response Headers (`https://cynbit.in/`)
**[Verified via `curl.exe -D -`]**
```http
HTTP/1.1 200 OK
Server: nginx/1.24.0 (Ubuntu)
Content-Type: text/html; charset=utf-8
Vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding
x-nextjs-cache: HIT
x-nextjs-prerender: 1
x-nextjs-prerender: 1
x-nextjs-stale-time: 300
X-Powered-By: Next.js
Cache-Control: s-maxage=31536000
ETag: "no8cf2yrxq272s"
Content-Encoding: gzip
```

**Issues identified:**
- **[Verified] Missing HTTP security headers:** No `Strict-Transport-Security` (HSTS), `Content-Security-Policy` (CSP), `X-Content-Type-Options: nosniff`, `X-Frame-Options` (or CSP `frame-ancestors`), `Referrer-Policy`, or `Permissions-Policy`.
- **[Verified] Version/stack disclosure:** `Server: nginx/1.24.0 (Ubuntu)` and `X-Powered-By: Next.js` advertise exact server/framework versions.
- **[Verified] Duplicate header:** `x-nextjs-prerender: 1` is emitted twice (minor proxy/Next.js config artifact).
- **[Verified] Compression:** Serves `gzip` only; Brotli (`br`) was not negotiated even when advertised in `Accept-Encoding`.

### SEO, Metadata & Discoverability
- **[Verified] Duplicate `<title>` suffix:** Most routes append `| Cynbit Technologies` twice (e.g., `Careers | Cynbit Technologies | Cynbit Technologies`, homepage ends with `| Cynbit Technologies` twice). **[Hypothesis]** Root `layout.tsx` defines a `title.template: '%s | Cynbit Technologies'`, while child routes also hardcode `| Cynbit Technologies` inside their `title` string.
- **[Verified] Missing `<link rel="canonical">` and `<meta name="robots">`:** Absent on `/`, `/services`, `/products`, `/case-studies`, `/bitelevate/paths`, `/careers`, `/careers/full-stack-developer-intern`, `/contact`, `/blog`, `/diaries`, and `/team`. Only `/bitelevate` has both; `/internship` has canonical only.
- **[Verified] Duplicate generic metadata:** `/case-studies`, `/case-studies/wizhealth-ai-diagnostic`, `/diaries`, and `/diaries/attendance-chase` fall back to the homepage title and description.
- **[Verified] Positive findings:** Valid `JSON-LD` `@graph` (`Organization`/`ProfessionalService` + `WebSite` with `SearchAction` pointing to `/blog?q={search_term_string}`), Open Graph + Twitter Card tags on homepage, valid `robots.txt` explicitly welcoming AI crawlers (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`), valid `sitemap.xml` (`82` URLs).
- **[Verified] Inconsistency:** `llms.txt` and JSON-LD list `contact@cynbit.in`, footer lists `opportunities@cynbit.in`, and `/contact` lists `opportunities@cynbit.in` + `support@cynbit.in`.
- **[Verified] Orphaned/broken AI-index link:** `llms.txt` promotes `https://cynbit.in/verify`, which is **not** in `sitemap.xml` (`0` matches) and returns **HTTP 404**.

### Developer Perspective (Architecture & Maintainability)
- **[Verified] Layout/Page landmark bug:** `<main>` appears **twice** (nested) in SSR HTML on `/case-studies`, `/bitelevate`, `/bitelevate/paths`, `/contact`, `/blog`, and `/blog?page=0`. **[Hypothesis]** A shared layout (e.g., `app/(marketing)/layout.tsx`) or template wraps children in `<main>`, while individual page components also render `<main>`.
- **[Verified] Invalid interactive HTML:** `5` instances of `<a href="..."><button>...</button></a>` in homepage SSR HTML. Standard Next.js pattern should style `<Link>` directly as a button instead of nesting `<button>` inside `<a>`.
- **[Verified] Repeated UI patterns:** Hero layout (pill badge + 2-line bold heading + italic teal accent + subtitle + rounded-pill CTA buttons) repeats cleanly across `/`, `/services`, `/products`, `/careers`, `/bitelevate`, `/blog`, and `/contact`—indicating a consistent design system, though component encapsulation for form fields (`FormField` tying `<label htmlFor>` to `<input id>`) and SEO metadata builders appears inconsistent.
- **[Verified] Client vs. Server behavior:** Pages are statically prerendered (`x-nextjs-prerender: 1`) with App Router RSC client-side navigation (`?_rsc=...`). However, `/blog` pagination does not guard lower bounds (`page < 1`), and `/case-studies` filter interaction behaved as a no-op on click (either a broken client filter handler or state/event mismatch).
- **[Hypothesis] Data & API opportunities:** Public site surfaces no visible API-backed utility features (such as credential verification, inquiry ticket tracking, or live internship cohort status), even though the company's assessment email, `llms.txt`, and `robots.txt` (`Disallow: /api/, /admin/, /portal/`) imply internal API/portal architecture exists behind private routes.
- **[Verified] Copy & QA hygiene:** `"Unheared Stories"` on `/diaries`; `", Our architects"` on `/contact`; 3 empty `<a href="">` links in `/team` `<main>` DOM.

---

## 5. Performance Findings

### Verified Asset & Payload Measurements

| Metric | Uncompressed | Compressed (`gzip`) | Notes |
|---|---|---|---|
| **Homepage HTML (`/`)** | `102,487 B` (`100.1 KB`) | `15,820 B` (`15.4 KB`) | `HTTP 200`, `x-nextjs-cache: HIT`, 10 inline `<script>` tags, `8` `__next_f.push` payloads |
| **Heaviest Page HTML (`/bitelevate`)** | `226,045 B` (`220.7 KB`) | — | Large embedded page/lab/FAQ payload |
| **CSS Total (`2` files in SSR HTML)** | `234,581 B` (`229.1 KB`) | — | `57ff0b2b25dad4bf.css`: **`225,931 B` raw / `31,098 B` gz** (`Tailwind v4.2.4`, `803` custom props, `4` `@keyframes`, `1` data URI); `2111bc7b10569bdd.css`: `8,650 B` raw |
| **JS Total (`16` unique chunks in SSR HTML)** | `708,652 B` (`692.0 KB`) | *Top 6 below: `198.2 KB` gz* | HEAD `Content-Length` across all 16 chunks |

**Top 6 JS Chunks (Homepage SSR HTML):**

| Chunk | Raw Bytes | Gzip Transfer Bytes |
|---|---|---|
| `/_next/static/chunks/4bd1b696-100b9d70ed4e49c1.js` | `173,025 B` | `54,364 B` |
| `/_next/static/chunks/1255-eae4096fb21f1304.js` | `173,892 B` | `46,102 B` |
| `/_next/static/chunks/5563-f2fb65d9a5ac2236.js` | `127,487 B` | `41,726 B` |
| `/_next/static/chunks/polyfills-42372ed130431b0a.js` | `112,594 B` | `39,627 B` |
| `/_next/static/chunks/app/(marketing)/page-997f41cc12eb935d.js` | `42,262 B` | `9,336 B` |
| `/_next/static/chunks/app/(marketing)/layout-4161362645611d91.js` | `26,658 B` | `7,024 B` |

### Specific Performance Issues Observed
1. **[Verified] Oversized Modal Images (`133×` scale mismatch):** When opening the `Join Us` newsletter modal, 4 `i.pravatar.cc/150?u=41..44` avatars (rendered at `28.8×28.8px`) and `transparenttextures.com/patterns/cubes.png` requested `w=3840&q=75` through `/_next/image`. Missing `sizes` prop on Next.js `<Image>` causes Next.js to request the largest responsive width (`3840px`). One avatar rendered blank white in browser screenshots.
2. **[Verified] Large Raw CSS & Polyfill Weight:** `225.9 KB` raw CSS (`30.4 KB` gz) is substantial for a marketing site and requires parse/style calculation overhead on mobile CPUs; `polyfills-*.js` alone adds `112.6 KB` raw (`38.7 KB` gz) to every initial load.
3. **[Verified] Elevated Single-Sample TTFB:** Passive `curl.exe` requests from the audit machine measured `1.314s` TTFB (gzip) / `2.130s` (uncompressed) for `/` despite `x-nextjs-cache: HIT`. *(Single-sample measurement; subject to client-to-origin geography and network latency — **[Hypothesis]** lack of CDN edge caching in front of single-region nginx origin).*
4. **[Verified] Initial Browser Load Wait & Aborted RSC Prefetches:** Default browser `page.goto` (`load` event) timed out at `10,000ms` (relying on `domcontentloaded` succeeded). Three automatic Next.js RSC prefetch requests (`?_rsc=...`) aborted (`net::ERR_ABORTED`) for `/blog`, `/services`, and `/contact` during initial load.
5. **Chrome Lighthouse 13.6.0 Mobile Audit (`cynbit.in/`, Slow 4G, Emulated Moto G Power, Dec 23, 2026):**
   - **Scores:** Performance **`43`**, Accessibility **`82`**, Best Practices **`100`** *(unscored warnings: no CSP, no HSTS, no COOP, no XFO/`frame-ancestors`, no Trusted Types)*, SEO **`100`** *(`rel=canonical` marked N/A)*.
   - **Metrics:** FCP `2.1 s`, LCP **`12.8 s`** (TTFB `560 ms`, element render delay `3,090 ms`), TBT **`1,360 ms`**, CLS `0.009`, Speed Index `6.3 s`.
   - **Key Root Causes Confirmed by Lighthouse:**
     - **`Material Symbols Outlined` variable font = `1,119.9 KiB` (66% of the `1,698 KiB` total payload!)**, chaining from Google Fonts CSS (`2,216 ms` critical path latency) and triggering the `0.009` CLS shift.
     - **Everything served over `HTTP/1.1`** (est. **`2,400 ms` savings** from enabling HTTP/2 or HTTP/3 on nginx).
     - **Main-thread work `7.2 s`** (`15` long tasks, `2.5 s` JS execution, `199 KiB` GTM with `81.9 KiB` unused JS), **828 DOM elements** (depth `16`).
     - **Render-blocking CSS:** `57ff0b2b25dad4bf.css` (`30.8 KiB`), `2111bc7b10569bdd.css` (`1.3 KiB`), Google Fonts CSS (`0.9 KiB`).
     - **Accessibility (`82`):** Failing color contrast, links relying only on color (`link-in-text-block`), invalid `<li>` list structure (`list` / `listitem`), and skipped heading order (`heading-order`).
   - *Note:* Earlier sandbox browser constraints prevented extracting CWV automatically; the metrics above come directly from a manual Chrome DevTools Lighthouse 13.6.0 run.

---

## 6. Accessibility Findings (WCAG 2.1 Signals)

| Severity | Finding | Location | Verification |
|---|---|---|---|
| **High** | **All 5 form `<label>` tags missing `for`; inputs missing `id` & `aria-label`.** Screen readers cannot associate labels with inputs, breaking form accessibility. | `/contact` | **[Verified in SSR HTML]** |
| **High** | **Nested `<main>` landmarks (`<main>` inside `<main>`).** Breaks landmark navigation for assistive tech. | `/case-studies`, `/bitelevate`, `/bitelevate/paths`, `/contact`, `/blog`, `/blog?page=0`, `/navigation` | **[Verified in SSR HTML & browser]** |
| **High** | **Mobile bottom nav overlaps hero CTA & drawer.** Obscures interactive target (`View work`) on `390×844` and overlays open mobile menu with double scrollbar. | `/` (`390×844`) | **[Verified in screenshot]** |
| **Medium** | **Invalid nested interactive elements (`<a href="..."><button>...</button></a>`).** 5 occurrences in homepage SSR HTML; creates duplicate/ambiguous focus stops. | `/` (and CTA patterns across site) | **[Verified in SSR HTML]** |
| **Medium** | **No skip-to-content link.** Keyboard users must tab through header nav dropdowns on every page. | `/` | **[Verified in browser DOM]** |
| **Medium** | **Newsletter modal lacks `role="dialog"` / `aria-modal="true"`.** Focus trapping and screen-reader dialog semantics not signaled. | Header `Join Us` modal | **[Verified in browser DOM]** |
| **Medium** | **Heading hierarchy skips (`h2` → `h4`) & empty scroll-reveal headings.** Screen-reader heading outline skips levels; diary detail page rendered empty `<h1>` initially. | `/`, `/team`, `/diaries/attendance-chase` | **[Verified in browser DOM]** |
| **Low–Medium** | **Empty anchors & buttons.** Browser hydrated DOM counted `27` empty `href=""` anchors and `2` unlabeled `<button>`s on `/` and `3` empty `href=""` links inside `/team` `<main>` (note: `0` `href=""` in raw SSR HTML on both `/` and `/team` — **[Hypothesis]** client-hydrated carousel/placeholder elements). | `/`, `/team`, `/diaries` | **[Verified in browser DOM; 0 in raw SSR HTML]** |
| **Low–Medium** | **Subtle low-contrast metadata labels.** Micro-labels (`opacity-60`, `10px` uppercase) on `/contact` (e.g., `FULL NAME`, `EMAIL ADDRESS`, `MAIL US AT:`) appear faint on light gray background. *(Needs exact automated contrast-ratio check before claiming WCAG AA failure.)* | `/contact` | **[Verified visually; ratio not computed]** |

**Positive accessibility findings:** `<html lang="en">` set, `0` duplicate IDs, `0` `tabindex > 0`, all 7 homepage `<img>` tags carry non-empty `alt` text, and mobile `/contact` buttons have generous touch height (`56px`).

---

## 7. Improvement Opportunities

### Opportunity 1: Tamper-Proof Certificate & Credential Verification Portal (`/verify`)
- **Existing problem / limitation:** `https://cynbit.in/llms.txt` explicitly advertises `https://cynbit.in/verify` for *"Tamper-proof, ISO 9001:2015 verified experience certificates and digital credentials for completed internships"*, yet the live route returns **HTTP 404**.
- **Evidence:** `llms.txt` entry verified (`HTTP 200`); `https://cynbit.in/verify` verified (`HTTP 404`, `Node Not Found.` screenshot); `0` references to `/verify` in `sitemap.xml`.
- **Who benefits:** BitElevate students/interns, hiring recruiters, university placement cells verifying college credits, and Cynbit's own operations/trust team.
- **Proposed solution:** Build a working full-stack credential verification & issuing prototype matching Cynbit's existing visual system (clean teal/surface aesthetic, no site redesign):
  - Public lookup (`/verify`) supporting credential ID entry, QR scan/URL param, and instant verification cards.
  - Shareable credential permalink (`/verify/[credentialId]`) showing status badge (`VALID`, `REVOKED`, `EXPIRED`), recipient name, track, cohort dates, mentor sign-off, SHA-256 verification hash, downloadable verification summary / printable badge, and dynamic SEO/Open Graph meta tags.
  - Lightweight protected issuer admin panel (`/admin`) to issue new credentials, revoke credentials with reason, and inspect lookup audit logs.
- **Frontend & backend work required:**
  - *Frontend:* Accessible lookup form (proper `htmlFor`/`id`, inline validation, ARIA live regions), verification result states (valid / revoked / not found / rate-limited), QR code display, shareable URL copy, responsive mobile layout with zero overlapping bottom bars, admin issue/revoke table + modal.
  - *Backend:* REST API routes (`GET /api/credentials/[id]`, `POST /api/credentials`, `PATCH /api/credentials/[id]/revoke`, `GET /api/admin/audit`), relational DB schema (`credentials`, `verification_logs`, `tracks`), HMAC/SHA-256 integrity hash computed server-side, Zod validation, basic auth/session protection for `/admin`, per-IP rate limiting, security headers.
- **Technical complexity:** **Medium** (clean, bounded scope; ideal for 15–20 hours of disciplined full-stack build + tests + deployment).
- **Expected impact:** **Very High** — turns a broken public 404 into a core trust feature tied directly to Cynbit's revenue-generating BitElevate program.

### Opportunity 2: Accessible Project Inquiry & Ticket-Tracking Hub (`/contact` + `/status`)
- **Existing problem / limitation:** `/contact` form lacks accessible label bindings (`for`/`id`), lacks server-side action fallback, mixes 3 different emails across the site, and provides no observable ticket ID or self-serve inquiry status tracking.
- **Evidence:** SSR HTML confirms 5 `<label>` tags missing `for` and 5 inputs missing `id`/`aria-label`; email inconsistency across `llms.txt` (`contact@`), footer (`opportunities@`), and `/contact` (`opportunities@` + `support@`); assessment email highlights Cynbit's portal-style status UX.
- **Who benefits:** Prospective B2B clients, screen-reader/keyboard users, and Cynbit's sales/delivery team.
- **Proposed solution:** Rebuild `/contact` as a full-stack discovery intake + ticket status tracker with shared Zod schema, DB persistence, auto-generated ticket reference (e.g., `CYN-2026-0142`), email/status lookup page, structured project scoping fields, rate limiting, and WCAG 2.1 AA form accessibility.
- **Frontend & backend work required:**
  - *Frontend:* Accessible multi-field intake form, inline error messages, loading/optimistic UI, confirmation screen with copyable Ticket ID, `/status` lookup UI.
  - *Backend:* `POST /api/inquiries`, `GET /api/inquiries/[ticketId]` (protected with email+ticket pair), status workflow (`Received` → `Under Review` → `Call Scheduled`), DB persistence, spam honeypot + rate limiting, unified contact routing.
- **Technical complexity:** **Medium**.
- **Expected impact:** **High** (improves B2B conversion confidence + accessibility + observable full-stack engineering).

### Opportunity 3: Server-Backed Case Study & Blog Discovery Engine (Fixing Filters & Pagination)
- **Existing problem / limitation:** `/case-studies` category filters (`Software Dev`, `Cloud Strategy`, `Digital Marketing`) failed to filter cards in browser testing, and `/blog` page 1 links `Previous Page` to `/blog?page=0`, stranding users on an empty-state page with no pagination links.
- **Evidence:** Verified in browser (`13` links unchanged across clicks on `/case-studies`) and SSR HTML (`href="/blog?page=0"` on `/blog`, zero pagination links on `/blog?page=0`).
- **Who benefits:** Prospective clients evaluating relevant past work, technical readers browsing insights, and search engines crawling paginated content.
- **Proposed solution:** Build a unified server-backed discovery API + URL-synced filter/search/pagination UI with strict bounds validation (`page >= 1`, `disabled` Previous button on page 1, proper `400`/redirect guard on invalid pages), faceted filtering, full-text search, and dynamic per-item SEO metadata.
- **Frontend & backend work required:**
  - *Frontend:* URL-state filter pills (`?category=...&q=...&page=...`), skeleton loading states, empty-state reset button, proper `aria-pressed` / `aria-current="page"`.
  - *Backend:* `GET /api/content?type=case-study|blog&category=&q=&page=`, server-side validation, indexed DB/FTS queries, dynamic `generateMetadata` + canonical URLs.
- **Technical complexity:** **Low–Medium**.
- **Expected impact:** **Medium–High** (directly fixes two visible functional bugs, strong clean UX).

### Opportunity 4: BitElevate Custom Career Path Generator with Saved Roadmaps
- **Existing problem / limitation:** `/bitelevate/paths` advertises 16 core dimensions and a `Generate My Custom Path` flow, but the primary CTA sits below the fold and `/bitelevate` ships `226 KB` of HTML.
- **Evidence:** Browser audit of `/bitelevate` (`226,045 B` HTML, `<main>x2`) and `/bitelevate/paths` (16 dimensions, CTA requires scroll).
- **Who benefits:** College students deciding which BitElevate track fits their goals and Cynbit admissions/counselors.
- **Proposed solution:** Create an interactive diagnostic wizard (skill level, weekly hours, target role, stack preference) backed by a deterministic recommendation engine API that generates, persists, and shares a milestone-by-milestone roadmap URL (`/roadmaps/[id]`) with downloadable checklist/JSON.
- **Frontend & backend work required:**
  - *Frontend:* Above-the-fold step wizard, progress bar, interactive weekly roadmap cards, shareable link & export.
  - *Backend:* `POST /api/roadmaps/generate`, `GET /api/roadmaps/[id]`, scoring matrix over tracks/modules, DB persistence.
- **Technical complexity:** **Medium**.
- **Expected impact:** **Medium–High** (engaging demo, good product thinking, though less directly tied to a verified production defect than Opportunities 1–3).

### Opportunity 5: SEO Metadata, `llms.txt` Integrity & Security Header Hardening
- **Existing problem / limitation:** Duplicate `| Cynbit Technologies` titles across most pages, missing canonical/robots meta on 10+ routes, generic homepage meta on `/case-studies` and `/diaries`, broken `/verify` reference in `llms.txt`, missing HSTS/CSP/`X-Content-Type-Options`/`X-Frame-Options`/`Referrer-Policy`/`Permissions-Policy`, and exposed `Server`/`X-Powered-By` headers.
- **Evidence:** Verified across SSR HTML matrix and `curl.exe -D -` headers.
- **Who benefits:** Search/AI discoverability, security posture, and engineering maintainability.
- **Proposed solution:** Centralize Next.js metadata helpers (`title.template` fix, canonical URLs, dynamic `generateMetadata`), configure security headers in `next.config` / nginx, disable `poweredByHeader`, and add an automated CI link/meta checker validating `sitemap.xml` + `llms.txt` routes.
- **Frontend & backend work required:** Next.js config + metadata helper refactor + lightweight Node/CI audit script. *(Lower standalone visual demo value unless presented as a Live Site Health Checker.)*
- **Technical complexity:** **Low**.
- **Expected impact:** **Medium–High** in production; **Low–Medium** as a standalone intern prototype demo.

### Opportunity 6: WCAG 2.1 AA Semantic & Mobile Navigation Remediation
- **Existing problem / limitation:** Nested `<main>` landmarks on 6+ routes, 5 `<a><button>` nestings on `/`, missing skip link, modal missing `role="dialog"`, mobile bottom nav overlapping `View work` CTA and open mobile drawer (double scrollbar), copy typos (`"Unheared Stories"`, `", Our architects"`), and `/team` empty anchors.
- **Evidence:** Verified in SSR HTML and mobile screenshots (`home-mobile-390.png`, `home-mobile-menu-390.png`).
- **Who benefits:** Mobile visitors, keyboard-only users, and assistive-technology users.
- **Proposed solution:** Remove duplicate `<main>`, replace `<a><button>` with styled `<Link>`, add skip link + dialog focus trap, lock body scroll when drawer opens, hide floating bottom bar when drawer is open, add bottom padding so bottom nav never overlaps content, fix copy typos.
- **Frontend & backend work required:** Pure frontend / CSS / accessibility refactor (minimal backend work).
- **Technical complexity:** **Low**.
- **Expected impact:** **High** for usability, **Low** as a standalone *full-stack* assessment centerpiece (best applied automatically as quality hygiene inside your prototype!).

### Opportunity 7: Performance & Image Delivery Optimization
- **Existing problem / limitation:** `w=3840&q=75` image requests for `28.8×28.8px` avatars in the newsletter modal (plus 1 blank avatar), `225.9 KB` raw Tailwind v4 CSS, `112.6 KB` raw polyfills, `gzip`-only compression, and elevated single-sample TTFB (`1.314s`).
- **Evidence:** Verified via browser network log, `curl.exe` compression tests, and `HEAD` asset checks.
- **Who benefits:** Mobile users on slower Indian cellular networks, Core Web Vitals rankings.
- **Proposed solution:** Add proper `sizes` props and self-hosted local avatars, audit CSS/polyfill targets (`browserslist`), enable Brotli + CDN edge caching, and reduce entrance-animation opacity delays on above-the-fold hero CTAs.
- **Frontend & backend work required:** Frontend `<Image>` / build config + nginx/CDN config.
- **Technical complexity:** **Low–Medium**.
- **Expected impact:** **Medium–High** in prod; **Low** to prove full-stack skill without access to Cynbit's prod repo.

---

## 8. Prioritised Recommendations

Each opportunity is scored from **1 (Low) to 5 (High)** on **Business/User Impact**, **Assessment Feasibility (~30 hrs)**, and **Full-Stack Demo Value**:

| Rank | Opportunity | Impact | Feasibility | Full-Stack Demo Value | Total (`/15`) |
|---|---|---|---|---|---|
| **1** | **Certificate & Credential Verification Portal (`/verify`)** | **5** | **5** | **5** | **15** |
| **2** | Accessible Project Inquiry & Ticket-Tracking Hub (`/contact` + `/status`) | 4 | 5 | 5 | **14** |
| **3** | Server-Backed Case Study & Blog Discovery Engine (filter + pagination fix) | 4 | 5 | 4 | **13** |
| **4** | BitElevate Custom Career Path Generator with Saved Roadmaps | 4 | 4 | 4 | **12** |
| **5** | SEO Metadata, `llms.txt` Integrity & Security Header Hardening | 4 | 5 | 2 | **11** |
| **6** | WCAG 2.1 AA Semantic & Mobile Navigation Remediation | 4 | 5 | 2 | **11** |
| **7** | Performance & Image Delivery Optimization | 3 | 4 | 2 | **9** |

### Why **Rank #1 (`/verify` Credential Verification Portal)** Is the Clear Winner
1. **Unmistakable, verifiable defect:** Unlike subjective redesigns, `https://cynbit.in/llms.txt` **literally promises** `https://cynbit.in/verify` and the live server returns **HTTP 404**. Reviewers immediately see why the problem matters.
2. **Matches Cynbit's exact tech stack & business model:** Their `Full Stack Developer Intern` job posting asks for React/Next.js + Node.js/Python + database design, and BitElevate's paid remote internship program depends on recruiter/college trust in ISO 9001:2015 certificates.
3. **True end-to-end full-stack depth:** Database schema, server-side hashing, REST API, input validation, rate limiting, protected admin issue/revoke workflow, QR codes, audit logs, accessible UI, clean SEO/OG metadata, and security headers — all testable live in 60 seconds by an evaluator.
4. **Right-sized for the deadline:** Easily built, tested, documented, and deployed cleanly before **Dec 24, 2026, 08:19 AM IST**.
5. **Embeds audit hygiene naturally:** Your `/verify` prototype can demonstrate fixed versions of every subtle issue found on `cynbit.in`: single `<main>`, no `<a><button>`, proper `<label htmlFor>`, unique `<title>` + canonical + OG tags, zero overlapping mobile bottom bar, security headers, and crisp image sizing!

---

## 9. Suggested Technical Directions (For Next Phase — Not Implemented Yet)

> **Important Scope Framing for Your Assessment Report:** Clearly state that because Cynbit's private source code, database, and signing keys are inaccessible, the prototype uses an isolated schema with seeded sample credentials and documents a clean API/integration contract for connecting to Cynbit's production database.

### Recommended Stack (Fast, Clean, Production-Grade, Free to Deploy)
- **Framework:** Next.js (App Router, TypeScript) — aligns directly with `cynbit.in`'s own production stack.
- **Styling:** Tailwind CSS (matching Cynbit's clean teal/surface visual tokens without copying copyrighted assets blindly).
- **Database & ORM:** PostgreSQL (via Neon or Supabase free tier) + Prisma ORM (or Drizzle).
- **Validation:** Zod (shared client/server schemas).
- **Security & Integrity:**
  - Server-side `SHA-256` content hash (optionally HMAC-signed with `CREDENTIAL_SIGNING_SECRET` env var) computed over canonical credential fields.
  - Protected `/admin` route (signed `HttpOnly` session cookie + `ADMIN_PASSWORD_HASH` via `scrypt`/`bcrypt`, or NextAuth/simple HMAC token).
  - Basic rate limiting on `/api/credentials/[id]` (upstash/in-memory token bucket with documented prod note).
  - Strict HTTP security headers configured in `next.config.ts` (`poweredByHeader: false`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `CSP`).
- **QR Code Generation:** `qrcode` npm package generating crisp SVG/PNG QR codes linking to `/verify/[credentialId]`.
- **Deployment:** Vercel (live URL + GitHub repository with clean conventional commits).

### Proposed Minimal Data Model
```sql
Credential:
  id              UUID (PK)
  credentialCode  VARCHAR UNIQUE  -- e.g. "CYN-BE-2026-0042"
  recipientName   VARCHAR
  track           VARCHAR         -- e.g. "Full Stack Web Development"
  cohort          VARCHAR         -- e.g. "BitElevate Batch 04"
  issuedAt        TIMESTAMP
  expiresAt       TIMESTAMP NULL
  status          ENUM('VALID', 'REVOKED', 'EXPIRED')
  revokedReason   VARCHAR NULL
  issuerName      VARCHAR
  digestHash      VARCHAR         -- SHA-256 canonical digest
  createdAt       TIMESTAMP

VerificationLog:
  id              UUID (PK)
  credentialCode  VARCHAR
  outcome         ENUM('FOUND_VALID', 'FOUND_REVOKED', 'NOT_FOUND')
  checkedAt       TIMESTAMP
  userAgent       VARCHAR NULL    -- anonymized; avoid storing raw PII
```

### Proposed API Contract
| Endpoint | Auth | Purpose |
|---|---|---|
| `GET /api/credentials/[code]` | Public (rate-limited) | Verify credential status, recompute/compare digest hash, log lookup |
| `GET /api/credentials/[code]/qr` | Public | Return QR code pointing to canonical `/verify/[code]` URL |
| `GET /api/admin/credentials` | Admin | List/filter issued credentials + recent verification counts |
| `POST /api/admin/credentials` | Admin | Issue new credential with server-computed hash |
| `PATCH /api/admin/credentials/[code]/revoke` | Admin | Revoke credential with reason & timestamp |
| `GET /api/health` | Public | Lightweight deployment health check |

### Suggested Execution Plan (Before Dec 24, 08:19 AM IST)
1. **Optional quick bonus check (30 min):** Run Chrome Lighthouse locally on `https://cynbit.in/` (desktop + mobile) to attach verified LCP/CLS/TBT scores in your final Technical Report.
2. **Prototype build (12–16 hrs):** Scaffold Next.js + Prisma/Postgres app → seed 5 realistic demo credentials (`VALID`, `REVOKED`, `EXPIRED`) → build `/verify`, `/verify/[code]`, `/admin`, and API routes → apply WCAG + SEO + security headers.
3. **Testing & QA (2–3 hrs):** Automated unit/API tests (hash integrity, invalid ID, revoked status, admin auth) + desktop/mobile screenshot verification.
4. **Deploy & Submit (2–3 hrs):** Push clean Git history to GitHub, deploy live to Vercel, finalize Technical Report (problem statement, architecture diagram, API docs, results, trade-offs), and submit via portal link before deadline.

---

*End of Audit — Ready for your decision on which improvement opportunity to build.*
