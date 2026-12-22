import Link from "next/link";
import { ShieldQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main-content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <ShieldQuestion className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-brand">HTTP 404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
        The route you requested does not exist in this verification portal prototype.
        Try looking up a demo credential ID instead.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/verify"
          className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Open Verification Lookup
        </Link>
        <Link
          href="/"
          className="rounded-full border border-border-subtle bg-white px-6 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
