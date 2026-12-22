import Link from "next/link";
import {
  ArrowRight,
  Fingerprint,
  Lock,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { VerifySearchForm } from "@/components/VerifySearchForm";

const AUDIT_FIXES = [
  {
    issue: "HTTP 404 on /verify",
    detail: "Implemented the public verification route advertised in cynbit.in/llms.txt with VALID, REVOKED, EXPIRED, and NOT FOUND states.",
  },
  {
    issue: "Accessibility & HTML semantics",
    detail: "Single <main> landmark, styled <Link> CTAs (no nested <a><button>), explicit <label htmlFor> bindings, skip link, and dialog ARIA roles.",
  },
  {
    issue: "Mobile drawer & overlap bugs",
    detail: "Responsive header drawer with scroll locking, Escape close, single scrollbar, and zero floating bar overlapping hero actions.",
  },
  {
    issue: "SEO & security headers",
    detail: "Single title suffix via title.template, canonical URLs, Open Graph tags, disabled X-Powered-By, CSP, HSTS, X-Frame-Options, and nosniff.",
  },
];

export default function HomePage() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
      {/* Hero section */}
      <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#eddca8] bg-[#fdf6e2] px-3.5 py-1 text-xs font-semibold text-[#5c3d00]">
            Assessment Prototype • Fictional Demo Records
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Verify credentials{" "}
            <span className="italic text-brand">in seconds.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
            During our technical audit of <span className="font-mono text-ink">cynbit.in</span>,
            we found that <span className="font-mono text-ink">/verify</span>—advertised in{" "}
            <span className="font-mono text-ink">llms.txt</span> for certificate verification—returns{" "}
            <strong>HTTP 404</strong>. This standalone prototype demonstrates a tamper-evident,
            full-stack replacement.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/verify"
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              <span>Open Verification Portal</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/admin"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-white px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              <Lock className="h-4 w-4 text-brand" aria-hidden="true" />
              <span>Issuer Admin Console</span>
            </Link>
          </div>
        </div>

        {/* Instant lookup card */}
        <div className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-7">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">Quick Credential Lookup</h2>
              <p className="text-xs text-ink-muted">Test with pre-seeded fictional records</p>
            </div>
          </div>
          <VerifySearchForm showSamples compact />
        </div>
      </section>

      {/* Capabilities */}
      <section aria-labelledby="capabilities-heading" className="mt-16">
        <h2 id="capabilities-heading" className="text-xl font-bold tracking-tight text-ink">
          Core Engineering Capabilities
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Fingerprint,
              title: "Server-Side SHA-256 Integrity",
              desc: "Canonical issuance payload digests are computed server-side and recomputed live on every lookup to detect record tampering.",
            },
            {
              icon: QrCode,
              title: "Shareable URLs & QR Codes",
              desc: "Every credential has a canonical /verify/[code] permalink, SVG QR endpoint, copy-link action, and print-friendly layout.",
            },
            {
              icon: Lock,
              title: "Protected Issue & Revoke Flow",
              desc: "Authorized admins sign in via scrypt + signed HttpOnly session cookies to issue certificates, revoke with reason, and inspect lookup logs.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-border-subtle bg-white p-5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Audit issues addressed */}
      <section aria-labelledby="audit-heading" className="mt-14 rounded-3xl border border-border-subtle bg-white p-6 sm:p-8">
        <h2 id="audit-heading" className="text-xl font-bold tracking-tight text-ink">
          Audited Issues Addressed Naturally in This Prototype
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          Supporting fixes from <span className="font-mono text-ink">CYNBIT_WEBSITE_AUDIT.md</span> are built directly into this portal&apos;s architecture rather than bolted on as unrelated features.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {AUDIT_FIXES.map((fix) => (
            <div key={fix.issue} className="rounded-2xl border border-border-subtle bg-surface p-4">
              <h3 className="text-sm font-bold text-ink">{fix.issue}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{fix.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
