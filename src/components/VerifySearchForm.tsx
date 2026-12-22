"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Search } from "lucide-react";
import { FormEvent, useState } from "react";

const SAMPLE_CODES = [
  { code: "CYN-BE-2026-DEMO01", label: "Valid" },
  { code: "CYN-BE-2026-REV003", label: "Revoked" },
  { code: "CYN-BE-2025-EXP004", label: "Expired" },
  { code: "CYN-BE-0000-NONE99", label: "Not found" },
];

export function VerifySearchForm({
  initialCode = "",
  showSamples = true,
  compact = false,
}: {
  initialCode?: string;
  showSamples?: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function navigateToCode(raw: string) {
    const cleaned = raw.trim().toUpperCase();
    if (cleaned.length < 4) {
      setError("Enter a credential ID with at least 4 characters.");
      return;
    }
    if (!/^[A-Z0-9-]+$/.test(cleaned)) {
      setError("Credential ID may only contain letters, numbers, and hyphens.");
      return;
    }
    setError(null);
    setSubmitting(true);
    router.push(`/verify/${encodeURIComponent(cleaned)}`);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    navigateToCode(code);
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} noValidate className="w-full">
        <label
          htmlFor="credential-id-input"
          className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2"
        >
          Credential ID
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="credential-id-input"
              name="credentialCode"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                if (error) setError(null);
              }}
              placeholder="e.g. CYN-BE-2026-DEMO01"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "credential-id-error" : "credential-id-hint"}
              className={`w-full rounded-2xl border bg-white pl-11 pr-4 font-mono text-sm text-ink placeholder:text-[#6f8387] transition-colors ${
                compact ? "py-3" : "py-3.5"
              } ${
                error
                  ? "border-[#c43a3a] focus:border-[#a02929]"
                  : "border-border-subtle focus:border-brand"
              }`}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-65 ${
              compact ? "py-3" : "py-3.5"
            }`}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Checking…</span>
              </>
            ) : (
              <>
                <span>Verify</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        {error ? (
          <p
            id="credential-id-error"
            role="alert"
            className="mt-2 text-xs font-semibold text-[#9a2222]"
          >
            {error}
          </p>
        ) : (
          <p id="credential-id-hint" className="mt-2 text-xs text-ink-muted">
            Format: uppercase letters, numbers, and hyphens (demo IDs start with <span className="font-mono">CYN-BE-</span>).
          </p>
        )}
      </form>

      {showSamples && (
        <div className="mt-5">
          <p className="text-xs font-semibold text-ink-muted mb-2">
            Try a fictional demo ID:
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_CODES.map((sample) => (
              <button
                key={sample.code}
                type="button"
                onClick={() => {
                  setCode(sample.code);
                  navigateToCode(sample.code);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-brand-soft"
              >
                <span className="font-mono font-semibold text-brand">{sample.code}</span>
                <span className="text-ink-muted">({sample.label})</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
