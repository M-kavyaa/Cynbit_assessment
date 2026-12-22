import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { VerifySearchForm } from "@/components/VerifySearchForm";

export const metadata: Metadata = {
  title: "Verify Credential",
  description:
    "Look up a fictional demonstration credential ID to verify status (VALID, REVOKED, EXPIRED, or NOT FOUND), SHA-256 digest integrity, and QR verification link.",
  alternates: {
    canonical: "/verify",
  },
};

export default function VerifyIndexPage() {
  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <div className="text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Credential Verification Lookup
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">
          Enter a certificate ID below to confirm authenticity, current status, and live
          SHA-256 integrity verification against this prototype&apos;s record store.
        </p>
      </div>

      <div className="mt-8 rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
        <VerifySearchForm showSamples />
      </div>

      <section aria-labelledby="how-it-works-heading" className="mt-10 rounded-2xl border border-border-subtle bg-white p-6">
        <h2 id="how-it-works-heading" className="text-sm font-bold uppercase tracking-wider text-brand">
          How verification works
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-muted">
          <li>
            The server normalizes the submitted credential ID and logs the verification lookup outcome.
          </li>
          <li>
            If found, it recomputes the <span className="font-mono text-ink">SHA-256</span> digest from the canonical issuance payload and compares it with the stored digest in constant time.
          </li>
          <li>
            Current lifecycle status (<span className="font-semibold text-ink">VALID</span>, <span className="font-semibold text-ink">REVOKED</span>, <span className="font-semibold text-ink">EXPIRED</span>, or <span className="font-semibold text-ink">INTEGRITY FAILED</span>) is returned with a shareable URL and QR code.
          </li>
        </ol>
      </section>
    </main>
  );
}
