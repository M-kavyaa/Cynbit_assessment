import crypto from "node:crypto";
import { CredentialImmutableFields, CredentialRecord, EffectiveCredentialStatus } from "./types";

/**
 * Canonical versioned serialization of immutable credential issuance fields.
 * Mutable lifecycle fields (status, revokedAt, revokedReason) are excluded so
 * revoking a credential preserves proof of the original issued payload.
 */
export function buildCanonicalPayload(fields: CredentialImmutableFields): string {
  const normalized = {
    v: 1,
    credentialCode: fields.credentialCode.trim().toUpperCase(),
    recipientName: fields.recipientName.trim(),
    track: fields.track.trim(),
    cohort: fields.cohort.trim(),
    credentialType: fields.credentialType.trim(),
    issuerName: fields.issuerName.trim(),
    issuedAt: new Date(fields.issuedAt).toISOString(),
    expiresAt: fields.expiresAt ? new Date(fields.expiresAt).toISOString() : null,
  };
  return JSON.stringify(normalized);
}

export function computeCredentialDigest(fields: CredentialImmutableFields): string {
  const payload = buildCanonicalPayload(fields);
  return crypto.createHash("sha256").update(payload, "utf8").digest("hex");
}

export function computeCredentialHmac(digestSha256: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(digestSha256, "utf8").digest("hex");
}

export function timingSafeHexEqual(a: string, b: string): boolean {
  const normalizedA = a.trim().toLowerCase();
  const normalizedB = b.trim().toLowerCase();
  if (normalizedA.length !== normalizedB.length || normalizedA.length === 0) {
    return false;
  }
  const bufA = Buffer.from(normalizedA, "utf8");
  const bufB = Buffer.from(normalizedB, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyCredentialIntegrity(
  record: CredentialRecord,
  signingSecret: string | null
): { digestMatches: boolean; hmacValid: boolean | null; verified: boolean } {
  const recomputedDigest = computeCredentialDigest({
    credentialCode: record.credentialCode,
    recipientName: record.recipientName,
    track: record.track,
    cohort: record.cohort,
    credentialType: record.credentialType,
    issuerName: record.issuerName,
    issuedAt: record.issuedAt,
    expiresAt: record.expiresAt,
  });

  const digestMatches = timingSafeHexEqual(recomputedDigest, record.digestSha256);

  let hmacValid: boolean | null = null;
  if (record.hmacSignature && signingSecret) {
    const expectedHmac = computeCredentialHmac(record.digestSha256, signingSecret);
    hmacValid = timingSafeHexEqual(expectedHmac, record.hmacSignature);
  }

  return {
    digestMatches,
    hmacValid,
    verified: digestMatches && hmacValid !== false,
  };
}

export function getEffectiveStatus(
  record: Pick<CredentialRecord, "status" | "expiresAt">,
  now: Date = new Date()
): EffectiveCredentialStatus {
  if (record.status === "REVOKED") return "REVOKED";
  if (record.expiresAt && new Date(record.expiresAt).getTime() <= now.getTime()) {
    return "EXPIRED";
  }
  return "VALID";
}

/**
 * Generates a unique, human-readable credential code like CYN-BE-2026-4821.
 */
export function generateCredentialCode(year: number = new Date().getUTCFullYear()): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // avoids ambiguous O/0/I/1
  const bytes = crypto.randomBytes(6);
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `CYN-BE-${year}-${suffix}`;
}

/**
 * Password hashing using Node built-in scrypt (no native bcrypt build issues on Windows/Vercel).
 * Format: scrypt$<saltHex>$<derivedHex>
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
