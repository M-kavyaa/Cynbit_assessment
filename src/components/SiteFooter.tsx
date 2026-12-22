import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-semibold text-ink">
            Cynbit Credential Verification Prototype
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Built as an independent Full Stack Developer Intern technical assessment prototype
            addressing the audited HTTP 404 on{" "}
            <span className="font-mono text-ink">/verify</span>. All records shown here are
            fictional demonstration entries and do not represent live Cynbit Technologies certificates.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 text-sm font-medium text-ink-muted">
          <Link href="/" className="hover:text-brand">
            Overview
          </Link>
          <Link href="/verify" className="hover:text-brand">
            Verify
          </Link>
          <Link href="/admin" prefetch={false} className="hover:text-brand">
            Admin
          </Link>
          <a
            href="https://github.com/M-kavyaa/Cynbit_assessment"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-brand"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  );
}
