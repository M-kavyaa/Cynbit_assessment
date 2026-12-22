import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { headers } from "next/headers";
import { CredentialCard } from "@/components/CredentialCard";
import { VerifySearchForm } from "@/components/VerifySearchForm";
import { getSiteUrl } from "@/lib/config";
import { verifyCredentialByCode } from "@/lib/store";
import { credentialCodeSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code: rawCode } = await params;
  const normalized = rawCode.trim().toUpperCase();
  const parsed = credentialCodeSchema.safeParse(normalized);
  if (!parsed.success) {
    return {
      title: "Invalid Credential ID",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Verify ${parsed.data}`,
    description: `Live verification result, issuance details, and SHA-256 integrity status for demonstration credential ${parsed.data}.`,
    alternates: {
      canonical: `/verify/${encodeURIComponent(parsed.data)}`,
    },
    openGraph: {
      title: `Credential Verification: ${parsed.data}`,
      description: `Check live validity and SHA-256 integrity for demo credential ${parsed.data}.`,
    },
  };
}

export default async function VerifyCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code: rawCode } = await params;
  const parsed = credentialCodeSchema.safeParse(rawCode);
  const headerStore = await headers();
  const userAgent = headerStore.get("user-agent");
  const host = headerStore.get("x-forwarded-host") || headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") || "http";
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim()
    ? getSiteUrl()
    : host
    ? `${proto}://${host}`
    : getSiteUrl();

  if (!parsed.success) {
    return (
      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <Link
          href="/verify"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to verification lookup
        </Link>
        <section className="mt-6 rounded-3xl border border-[#f1c0c0] bg-white p-8">
          <h1 className="text-2xl font-bold text-ink">Invalid credential ID format</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {parsed.error.issues[0]?.message ?? "Use letters, numbers, and hyphens only."}
          </p>
          <div className="mt-6 max-w-xl">
            <VerifySearchForm showSamples={false} compact />
          </div>
        </section>
      </main>
    );
  }

  const code = parsed.data;
  const shareUrl = `${baseUrl}/verify/${encodeURIComponent(code)}`;
  const result = await verifyCredentialByCode(code, {
    userAgent,
    logLookup: true,
  });

  return (
    <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
      <div className="no-print mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/verify"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All verification lookups
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Verification Record
          </h1>
        </div>
      </div>

      <CredentialCard result={result} queriedCode={code} shareUrl={shareUrl} />

      <div className="no-print mt-8 rounded-3xl border border-border-subtle bg-white p-6">
        <h2 className="mb-3 text-sm font-bold text-ink">Check another credential ID</h2>
        <VerifySearchForm initialCode={code} showSamples={false} compact />
      </div>
    </main>
  );
}
