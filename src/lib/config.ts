import { StorageMode } from "./types";

export function getStorageMode(): StorageMode {
  return process.env.DATABASE_URL?.trim() ? "postgres" : "local-demo";
}

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    const withProto = vercelUrl.startsWith("http") ? vercelUrl : `https://${vercelUrl}`;
    return withProto.replace(/\/+$/, "");
  }

  return "http://localhost:3000";
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function getCredentialSigningSecret(): string | null {
  const secret = process.env.CREDENTIAL_SIGNING_SECRET?.trim();
  return secret && secret.length >= 16 ? secret : null;
}

export function isDemoAdminLoginEnabled(): boolean {
  return process.env.ALLOW_DEMO_ADMIN_LOGIN === "true";
}
