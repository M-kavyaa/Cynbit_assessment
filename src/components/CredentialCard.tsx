"use client";

import Link from "next/link";
import {
  Check,
  Copy,
  Fingerprint,
  Printer,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import { useState } from "react";
import { VerifyCredentialResult } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

function formatDate(iso: string | null): string {
  if (!iso) return "No expiration";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso)) + " UTC";
}

function formatTimestamp(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso)) + " UTC";
}

export function CredentialCard({
  result,
  queriedCode,
  shareUrl,
}: {
  result: VerifyCredentialResult;
  queriedCode: string;
  shareUrl: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (result.outcome === "NOT_FOUND" || !result.credential) {
    return (
      <section
        aria-live="polite"
        className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <StatusBadge status="NOT_FOUND" />
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-ink">
              No matching credential found
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
              We could not find a record for{" "}
              <span className="font-mono font-semibold text-ink">{queriedCode}</span> in this
              prototype&apos;s {result.storageMode === "postgres" ? "PostgreSQL database" : "local demo store"}.
              Double-check the ID or remember that this independent portal only holds fictional demo records.
            </p>
          </div>
          <p className="text-xs text-ink-muted shrink-0">
            Checked {formatTimestamp(result.checkedAt)}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/verify"
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Try another ID
          </Link>
        </div>
      </section>
    );
  }

  const cred = result.credential;
  const integrityOk = cred.integrity.verified;

  return (
    <section
      aria-live="polite"
      className="print-card overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-sm"
    >
      {/* Top status strip */}
      <div
        className={`flex flex-col gap-3 border-b px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 ${
          result.outcome === "VALID"
            ? "border-[#cde9da] bg-[#f3fbf7]"
            : result.outcome === "REVOKED" || result.outcome === "TAMPERED"
            ? "border-[#f3d1d1] bg-[#fef5f5]"
            : "border-[#f1e1b6] bg-[#fffaf0]"
        }`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={result.outcome} />
          <span className="font-mono text-sm font-semibold text-ink">
            {cred.credentialCode}
          </span>
        </div>
        <p className="text-xs font-medium text-ink-muted">
          Verified live • {formatTimestamp(result.checkedAt)}
        </p>
      </div>

      {/* Main credential details */}
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_236px] lg:items-start">
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand">
              {cred.credentialType}
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {cred.recipientName}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {cred.track} — {cred.cohort}
            </p>
          </div>

          {result.outcome === "REVOKED" && (
            <div
              role="alert"
              className="rounded-2xl border border-[#f1c0c0] bg-[#fdf0f0] p-4 text-sm text-[#7f1313]"
            >
              <p className="font-bold">This credential has been revoked.</p>
              {cred.revokedAt && (
                <p className="mt-1 text-xs">Revoked on {formatTimestamp(cred.revokedAt)}</p>
              )}
              {cred.revokedReason && (
                <p className="mt-1 text-xs leading-relaxed">
                  <strong>Reason:</strong> {cred.revokedReason}
                </p>
              )}
            </div>
          )}

          {result.outcome === "EXPIRED" && (
            <div
              role="alert"
              className="rounded-2xl border border-[#edd39b] bg-[#fef7e4] p-4 text-sm text-[#6d4500]"
            >
              <p className="font-bold">This credential expired on {formatDate(cred.expiresAt)}.</p>
              <p className="mt-1 text-xs">
                Its historical issuance record remains intact, but it is no longer currently active.
              </p>
            </div>
          )}

          {result.outcome === "TAMPERED" && (
            <div
              role="alert"
              className="rounded-2xl border border-[#f1b5b5] bg-[#fceaea] p-4 text-sm text-[#7f1313]"
            >
              <p className="font-bold">Integrity check failed.</p>
              <p className="mt-1 text-xs">
                The recomputed SHA-256 digest does not match the stored issuance digest. Do not rely on this record.
              </p>
            </div>
          )}

          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Issued By
              </dt>
              <dd className="mt-1 text-sm font-medium text-ink">{cred.issuerName}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Issue Date
              </dt>
              <dd className="mt-1 text-sm font-medium text-ink">{formatDate(cred.issuedAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Expiration
              </dt>
              <dd className="mt-1 text-sm font-medium text-ink">{formatDate(cred.expiresAt)}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Record Scope
              </dt>
              <dd className="mt-1 text-sm font-medium text-ink">
                {cred.isDemoRecord ? "Fictional Demo Record" : "Standard Record"}
              </dd>
            </div>
          </dl>

          {/* Cryptographic integrity proof */}
          <div className="rounded-2xl border border-border-subtle bg-surface p-4">
            <div className="flex items-start gap-2.5">
              {integrityOk ? (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#115e38]" aria-hidden="true" />
              ) : (
                <ShieldX className="mt-0.5 h-4 w-4 shrink-0 text-[#8d1d1d]" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-ink">
                  {integrityOk
                    ? "Server-side SHA-256 digest verified"
                    : "SHA-256 digest mismatch detected"}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Recomputed from the canonical issuance payload (v1) on each lookup.
                  {cred.hmacPresent && cred.integrity.hmacValid !== null && (
                    <> HMAC signature: {cred.integrity.hmacValid ? "valid" : "invalid"}.</>
                  )}
                </p>
                <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-border-subtle bg-white px-3 py-2">
                  <Fingerprint className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                  <code className="block overflow-x-auto text-[11px] font-mono text-ink whitespace-nowrap">
                    {cred.digestSha256}
                  </code>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="no-print flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy verification link</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Print summary</span>
            </button>
          </div>
        </div>

        {/* QR Code column */}
        <aside className="flex flex-col items-center self-start rounded-2xl border border-border-subtle bg-surface p-4 text-center">
          <div className="shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-white p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/credentials/${encodeURIComponent(cred.credentialCode)}/qr`}
              alt={`QR code linking to verification page for ${cred.credentialCode}`}
              width={180}
              height={180}
              className="block aspect-square h-[180px] w-[180px] max-w-none"
            />
          </div>
          <p className="mt-3 text-xs font-semibold text-ink">Scan to verify</p>
          <p className="mt-1 text-[11px] leading-snug text-ink-muted">
            Opens this canonical verification URL directly on any device.
          </p>
        </aside>
      </div>
    </section>
  );
}
