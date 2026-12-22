import { computeCredentialDigest } from "./crypto";
import { CredentialRecord } from "./types";

function buildDemoRecord(input: {
  id: string;
  credentialCode: string;
  recipientName: string;
  recipientEmail: string;
  track: string;
  cohort: string;
  credentialType: string;
  issuerName: string;
  issuedAt: string;
  expiresAt: string | null;
  status: "VALID" | "REVOKED";
  revokedAt?: string | null;
  revokedReason?: string | null;
}): CredentialRecord {
  const digestSha256 = computeCredentialDigest({
    credentialCode: input.credentialCode,
    recipientName: input.recipientName,
    track: input.track,
    cohort: input.cohort,
    credentialType: input.credentialType,
    issuerName: input.issuerName,
    issuedAt: input.issuedAt,
    expiresAt: input.expiresAt,
  });

  return {
    id: input.id,
    credentialCode: input.credentialCode,
    recipientName: input.recipientName,
    recipientEmail: input.recipientEmail,
    track: input.track,
    cohort: input.cohort,
    credentialType: input.credentialType,
    issuerName: input.issuerName,
    issuedAt: input.issuedAt,
    expiresAt: input.expiresAt,
    status: input.status,
    revokedAt: input.revokedAt ?? null,
    revokedReason: input.revokedReason ?? null,
    digestSha256,
    hmacSignature: null,
    isDemoRecord: true,
    createdAt: input.issuedAt,
    updatedAt: input.revokedAt ?? input.issuedAt,
  };
}

export const DEMO_CREDENTIALS: CredentialRecord[] = [
  buildDemoRecord({
    id: "11111111-1111-4111-8111-111111111001",
    credentialCode: "CYN-BE-2026-DEMO01",
    recipientName: "Aarav Sharma (Demo)",
    recipientEmail: "aarav.demo@example.invalid",
    track: "Full Stack Web Development",
    cohort: "BitElevate Cohort 04 • 2026",
    credentialType: "Internship Experience Certificate",
    issuerName: "BitElevate Program (Demo Issuer)",
    issuedAt: "2026-10-15T10:00:00.000Z",
    expiresAt: null,
    status: "VALID",
  }),
  buildDemoRecord({
    id: "11111111-1111-4111-8111-111111111002",
    credentialCode: "CYN-BE-2026-DEMO02",
    recipientName: "Meera Nair (Demo)",
    recipientEmail: "meera.demo@example.invalid",
    track: "AI Automation & Vector Search",
    cohort: "BitElevate Cohort 04 • 2026",
    credentialType: "Internship Experience Certificate",
    issuerName: "BitElevate Program (Demo Issuer)",
    issuedAt: "2026-11-01T09:30:00.000Z",
    expiresAt: "2028-11-01T09:30:00.000Z",
    status: "VALID",
  }),
  buildDemoRecord({
    id: "11111111-1111-4111-8111-111111111003",
    credentialCode: "CYN-BE-2026-REV003",
    recipientName: "Rohan Verma (Demo)",
    recipientEmail: "rohan.demo@example.invalid",
    track: "Python Backend Engineering",
    cohort: "BitElevate Cohort 03 • 2026",
    credentialType: "Internship Experience Certificate",
    issuerName: "BitElevate Program (Demo Issuer)",
    issuedAt: "2026-08-20T12:00:00.000Z",
    expiresAt: null,
    status: "REVOKED",
    revokedAt: "2026-09-12T15:45:00.000Z",
    revokedReason: "Demo revocation: superseded after name correction and re-issue.",
  }),
  buildDemoRecord({
    id: "11111111-1111-4111-8111-111111111004",
    credentialCode: "CYN-BE-2025-EXP004",
    recipientName: "Ananya Joshi (Demo)",
    recipientEmail: "ananya.demo@example.invalid",
    track: "Cloud Architecture & DevOps",
    cohort: "BitElevate Cohort 01 • 2025",
    credentialType: "Temporary Verification Pass",
    issuerName: "BitElevate Program (Demo Issuer)",
    issuedAt: "2025-05-10T08:00:00.000Z",
    expiresAt: "2026-05-10T08:00:00.000Z",
    status: "VALID",
  }),
  buildDemoRecord({
    id: "11111111-1111-4111-8111-111111111005",
    credentialCode: "CYN-BE-2026-DEMO05",
    recipientName: "Kabir Patel (Demo)",
    recipientEmail: "kabir.demo@example.invalid",
    track: "UI/UX & Frontend Engineering",
    cohort: "BitElevate Cohort 04 • 2026",
    credentialType: "Internship Experience Certificate",
    issuerName: "BitElevate Program (Demo Issuer)",
    issuedAt: "2026-11-20T11:15:00.000Z",
    expiresAt: null,
    status: "VALID",
  }),
];
