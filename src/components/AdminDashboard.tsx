"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Database,
  ExternalLink,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  CredentialRecord,
  CredentialStats,
  EffectiveCredentialStatus,
  StorageMode,
  VerificationLogEntry,
} from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

function computeClientStatus(c: CredentialRecord): EffectiveCredentialStatus {
  if (c.status === "REVOKED") return "REVOKED";
  if (c.expiresAt && new Date(c.expiresAt).getTime() <= Date.now()) return "EXPIRED";
  return "VALID";
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso));
}

const TRACK_OPTIONS = [
  "Full Stack Web Development",
  "AI Automation & Vector Search",
  "Python Backend Engineering",
  "Cloud Architecture & DevOps",
  "UI/UX & Frontend Engineering",
  "QA Automation Engineering",
];

export function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [credentials, setCredentials] = useState<CredentialRecord[]>([]);
  const [logs, setLogs] = useState<VerificationLogEntry[]>([]);
  const [stats, setStats] = useState<CredentialStats>({
    total: 0,
    valid: 0,
    revoked: 0,
    expired: 0,
    totalChecks: 0,
  });
  const [storageMode, setStorageMode] = useState<StorageMode>("local-demo");
  const [activeTab, setActiveTab] = useState<"credentials" | "audit">("credentials");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [flashMessage, setFlashMessage] = useState<{
    type: "success" | "error";
    text: string;
    code?: string;
  } | null>(null);

  // Issue credential form state
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [track, setTrack] = useState(TRACK_OPTIONS[0]);
  const [cohort, setCohort] = useState("BitElevate Cohort 05 • 2026");
  const [credentialType, setCredentialType] = useState("Internship Experience Certificate");
  const [expiresAt, setExpiresAt] = useState("");
  const [issuing, setIssuing] = useState(false);

  // Revoke modal state
  const [revokeTarget, setRevokeTarget] = useState<CredentialRecord | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [revoking, setRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const [credRes, auditRes] = await Promise.all([
        fetch(`/api/admin/credentials?${params.toString()}`, { cache: "no-store" }),
        fetch("/api/admin/audit?limit=40", { cache: "no-store" }),
      ]);

      if (credRes.status === 401 || auditRes.status === 401) {
        router.push("/admin/login");
        return;
      }

      if (!credRes.ok) {
        throw new Error("Failed to load credentials.");
      }
      const credData = await credRes.json();
      setCredentials(credData.credentials ?? []);
      setStats(credData.stats ?? stats);
      setStorageMode(credData.storageMode ?? "local-demo");

      if (auditRes.ok) {
        const auditData = await auditRes.json();
        setLogs(auditData.logs ?? []);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchQuery, router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!revokeTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setRevokeTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revokeTarget]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  async function handleIssue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIssuing(true);
    setFlashMessage(null);
    try {
      const res = await fetch("/api/admin/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName,
          recipientEmail,
          track,
          cohort,
          credentialType,
          issuerName: "BitElevate Program (Demo Issuer)",
          expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59.000Z`).toISOString() : "",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFlashMessage({ type: "error", text: data.error ?? "Failed to issue credential." });
        return;
      }
      const created = data.credential as CredentialRecord;
      setRecipientName("");
      setRecipientEmail("");
      setExpiresAt("");
      setShowIssueForm(false);
      setFlashMessage({
        type: "success",
        text: `Issued demo credential ${created.credentialCode} with server-side SHA-256 digest.`,
        code: created.credentialCode,
      });
      await loadData();
    } catch {
      setFlashMessage({ type: "error", text: "Network error while issuing credential." });
    } finally {
      setIssuing(false);
    }
  }

  async function handleRevokeSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!revokeTarget) return;
    setRevokeError(null);
    setRevoking(true);
    try {
      const res = await fetch(
        `/api/admin/credentials/${encodeURIComponent(revokeTarget.credentialCode)}/revoke`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: revokeReason }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRevokeError(data.error ?? "Unable to revoke credential.");
        return;
      }
      const code = revokeTarget.credentialCode;
      setRevokeTarget(null);
      setRevokeReason("");
      setFlashMessage({
        type: "success",
        text: `Revoked credential ${code}. Public verification now displays REVOKED.`,
        code,
      });
      await loadData();
    } catch {
      setRevokeError("Network error while revoking credential.");
    } finally {
      setRevoking(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-border-subtle bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              Credential Issuer Console
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
              <Database className="h-3 w-3 text-brand" aria-hidden="true" />
              {storageMode === "postgres" ? "PostgreSQL" : "Local Demo Store"}
            </span>
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Signed in as <span className="font-medium text-ink">{adminEmail}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowIssueForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{showIssueForm ? "Close Form" : "Issue Credential"}</span>
          </button>
          <button
            type="button"
            onClick={loadData}
            aria-label="Refresh credential records"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-white text-ink hover:bg-surface-muted"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-white px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-muted"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Compact operational counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Issued", value: stats.total },
          { label: "Active (Valid)", value: stats.valid },
          { label: "Revoked", value: stats.revoked },
          { label: "Verification Checks", value: stats.totalChecks },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-border-subtle bg-white px-5 py-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              {item.label}
            </p>
            <p className="mt-1 text-2xl font-bold text-ink">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Flash message */}
      {flashMessage && (
        <div
          role={flashMessage.type === "error" ? "alert" : "status"}
          className={`flex flex-col gap-2 rounded-2xl border px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between ${
            flashMessage.type === "success"
              ? "border-[#b5dfc8] bg-[#eaf7f0] text-[#115e38]"
              : "border-[#f1c0c0] bg-[#fdf0f0] text-[#8d1d1d]"
          }`}
        >
          <p className="font-medium">{flashMessage.text}</p>
          <div className="flex items-center gap-3 shrink-0">
            {flashMessage.code && (
              <Link
                href={`/verify/${encodeURIComponent(flashMessage.code)}`}
                className="inline-flex items-center gap-1 font-semibold underline"
              >
                Open verification
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setFlashMessage(null)}
              aria-label="Dismiss notification"
              className="opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Issue credential form */}
      {showIssueForm && (
        <section
          aria-labelledby="issue-form-heading"
          className="rounded-3xl border border-brand/30 bg-white p-6 shadow-sm"
        >
          <h2 id="issue-form-heading" className="text-lg font-bold text-ink">
            Issue New Fictional Demo Credential
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Generates a unique <code className="font-mono">CYN-BE-YYYY-XXXXXX</code> ID and computes a canonical SHA-256 integrity digest on the server.
          </p>

          <form onSubmit={handleIssue} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="issue-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Recipient Name *
              </label>
              <input
                id="issue-name"
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="e.g. Priya Deshmukh (Demo)"
                className="w-full rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-sm text-ink focus:border-brand focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="issue-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Recipient Email (Private / Optional)
              </label>
              <input
                id="issue-email"
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="priya.demo@example.invalid"
                className="w-full rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-sm text-ink focus:border-brand focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="issue-track" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Engineering Track *
              </label>
              <select
                id="issue-track"
                value={track}
                onChange={(e) => setTrack(e.target.value)}
                className="w-full rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-sm text-ink focus:border-brand focus:bg-white"
              >
                {TRACK_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="issue-cohort" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Cohort / Batch *
              </label>
              <input
                id="issue-cohort"
                type="text"
                required
                value={cohort}
                onChange={(e) => setCohort(e.target.value)}
                className="w-full rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-sm text-ink focus:border-brand focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="issue-type" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Credential Type *
              </label>
              <input
                id="issue-type"
                type="text"
                required
                value={credentialType}
                onChange={(e) => setCredentialType(e.target.value)}
                className="w-full rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-sm text-ink focus:border-brand focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="issue-expiry" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted">
                Expiry Date (Optional)
              </label>
              <input
                id="issue-expiry"
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full rounded-2xl border border-border-subtle bg-surface px-4 py-2.5 text-sm text-ink focus:border-brand focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2 sm:col-span-2">
              <button
                type="submit"
                disabled={issuing}
                className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-65"
              >
                {issuing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Issue Credential</span>
              </button>
              <button
                type="button"
                onClick={() => setShowIssueForm(false)}
                className="rounded-full border border-border-subtle bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tabs + table container */}
      <section className="rounded-3xl border border-border-subtle bg-white overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border-subtle px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div role="tablist" aria-label="Admin sections" className="flex gap-2">
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "credentials"}
              onClick={() => setActiveTab("credentials")}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                activeTab === "credentials"
                  ? "bg-brand text-white"
                  : "bg-surface-muted text-ink-muted hover:text-ink"
              }`}
            >
              Credentials ({credentials.length})
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "audit"}
              onClick={() => setActiveTab("audit")}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                activeTab === "audit"
                  ? "bg-brand text-white"
                  : "bg-surface-muted text-ink-muted hover:text-ink"
              }`}
            >
              Verification Log ({logs.length})
            </button>
          </div>

          {activeTab === "credentials" && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <label htmlFor="admin-search" className="sr-only">
                  Search credentials
                </label>
                <input
                  id="admin-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by ID, name, track…"
                  className="w-full rounded-full border border-border-subtle bg-surface pl-9 pr-3 py-1.5 text-xs text-ink focus:border-brand focus:bg-white sm:w-56"
                />
              </div>
              <label htmlFor="admin-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="admin-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-full border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-ink focus:border-brand"
              >
                <option value="ALL">All statuses</option>
                <option value="VALID">Valid</option>
                <option value="REVOKED">Revoked</option>
                <option value="EXPIRED">Expired</option>
              </select>
            </div>
          )}
        </div>

        {loadError && (
          <p role="alert" className="p-6 text-sm font-semibold text-[#8d1d1d]">
            {loadError}
          </p>
        )}

        {!loadError && activeTab === "credentials" && (
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center gap-2 p-10 text-sm text-ink-muted">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Loading credentials…</span>
              </div>
            ) : credentials.length === 0 ? (
              <div className="p-10 text-center text-sm text-ink-muted">
                No credentials match your current filter.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border-subtle bg-surface text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-5 py-3">ID & Recipient</th>
                    <th className="px-5 py-3">Track / Cohort</th>
                    <th className="px-5 py-3">Issued</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {credentials.map((cred) => {
                    const eff = computeClientStatus(cred);
                    return (
                      <tr key={cred.id} className="hover:bg-surface/60">
                        <td className="px-5 py-3.5 align-top">
                          <Link
                            href={`/verify/${encodeURIComponent(cred.credentialCode)}`}
                            className="font-mono text-xs font-bold text-brand hover:underline"
                          >
                            {cred.credentialCode}
                          </Link>
                          <p className="mt-0.5 font-medium text-ink">{cred.recipientName}</p>
                        </td>
                        <td className="px-5 py-3.5 align-top text-xs text-ink-muted">
                          <p className="font-medium text-ink">{cred.track}</p>
                          <p className="mt-0.5">{cred.cohort}</p>
                        </td>
                        <td className="px-5 py-3.5 align-top text-xs text-ink-muted whitespace-nowrap">
                          {formatDate(cred.issuedAt)}
                        </td>
                        <td className="px-5 py-3.5 align-top whitespace-nowrap">
                          <StatusBadge status={eff} size="sm" />
                        </td>
                        <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/verify/${encodeURIComponent(cred.credentialCode)}`}
                              className="rounded-full border border-border-subtle bg-white px-3 py-1 text-xs font-semibold text-ink hover:bg-surface-muted"
                            >
                              View
                            </Link>
                            {cred.status !== "REVOKED" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setRevokeTarget(cred);
                                  setRevokeReason("");
                                  setRevokeError(null);
                                }}
                                className="inline-flex items-center gap-1 rounded-full border border-[#f1c0c0] bg-[#fdf0f0] px-3 py-1 text-xs font-semibold text-[#8d1d1d] hover:bg-[#fae2e2]"
                              >
                                <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                                Revoke
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {!loadError && activeTab === "audit" && (
          <div className="overflow-x-auto">
            {logs.length === 0 ? (
              <p className="p-10 text-center text-sm text-ink-muted">
                No verification lookups logged yet.
              </p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border-subtle bg-surface text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <tr>
                    <th className="px-5 py-3">Timestamp (UTC)</th>
                    <th className="px-5 py-3">Credential ID</th>
                    <th className="px-5 py-3">Outcome</th>
                    <th className="px-5 py-3">Client Hint</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {logs.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-5 py-3 text-xs text-ink-muted whitespace-nowrap">
                        {formatDateTime(entry.checkedAt)}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs font-semibold text-ink">
                        {entry.credentialCode}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={entry.outcome} size="sm" />
                      </td>
                      <td className="px-5 py-3 text-xs text-ink-muted truncate max-w-xs">
                        {entry.userAgent ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>

      {/* Accessible revoke modal */}
      {revokeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setRevokeTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="revoke-dialog-title"
            className="w-full max-w-md rounded-3xl border border-border-subtle bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="revoke-dialog-title" className="text-lg font-bold text-ink">
                  Revoke Credential
                </h2>
                <p className="mt-1 font-mono text-xs font-semibold text-brand">
                  {revokeTarget.credentialCode} • {revokeTarget.recipientName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                aria-label="Close revoke dialog"
                className="rounded-full p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleRevokeSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="revoke-reason-input"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
                >
                  Revocation Reason *
                </label>
                <textarea
                  id="revoke-reason-input"
                  required
                  minLength={8}
                  rows={3}
                  value={revokeReason}
                  onChange={(e) => setRevokeReason(e.target.value)}
                  placeholder="Explain why this credential is being revoked (shown publicly on lookup)."
                  className="w-full rounded-2xl border border-border-subtle bg-surface p-3 text-sm text-ink focus:border-brand focus:bg-white"
                />
              </div>

              {revokeError && (
                <p role="alert" className="text-xs font-semibold text-[#8d1d1d]">
                  {revokeError}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRevokeTarget(null)}
                  className="rounded-full border border-border-subtle bg-white px-5 py-2 text-sm font-semibold text-ink hover:bg-surface-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={revoking}
                  className="inline-flex items-center gap-2 rounded-full bg-[#9a2222] px-5 py-2 text-sm font-semibold text-white hover:bg-[#7d1818] disabled:opacity-65"
                >
                  {revoking && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Confirm Revocation</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
