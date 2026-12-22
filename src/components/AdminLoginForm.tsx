"use client";

import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { FormEvent, useState } from "react";

export function AdminLoginForm({ authConfigured }: { authConfigured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Unable to sign in.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-border-subtle bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink">
            Issuer Admin Sign In
          </h1>
          <p className="text-xs text-ink-muted">
            Protected with signed HttpOnly session cookies (scrypt + HMAC-SHA256).
          </p>
        </div>
      </div>

      {!authConfigured && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#edd39b] bg-[#fef7e4] p-4 text-xs leading-relaxed text-[#6d4500]"
        >
          <strong>Environment not configured yet:</strong> Set{" "}
          <code className="font-mono">ADMIN_EMAIL</code>,{" "}
          <code className="font-mono">ADMIN_PASSWORD_HASH</code>, and{" "}
          <code className="font-mono">SESSION_SECRET</code> in your{" "}
          <code className="font-mono">.env.local</code> (or Vercel project settings) to enable login.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
          >
            Admin Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@demo.local"
            className="w-full rounded-2xl border border-border-subtle bg-surface px-4 py-3 text-sm text-ink focus:border-brand focus:bg-white"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-muted"
          >
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter administrator password"
            className="w-full rounded-2xl border border-border-subtle bg-surface px-4 py-3 text-sm text-ink focus:border-brand focus:bg-white"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-[#f1c0c0] bg-[#fdf0f0] px-3.5 py-2.5 text-xs font-semibold text-[#8d1d1d]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-65"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing in…</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>
    </div>
  );
}
