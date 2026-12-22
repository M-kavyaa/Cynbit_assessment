import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
  console.error("ERROR: DATABASE_URL is required to run db:seed.");
  process.exit(1);
}

const useSsl =
  process.env.DATABASE_SSL === "true" ||
  connectionString.includes("supabase.co") ||
  connectionString.includes("supabase.com") ||
  connectionString.includes("neon.tech");

function computeDigest(item) {
  const payload = JSON.stringify({
    v: 1,
    credentialCode: item.credentialCode.trim().toUpperCase(),
    recipientName: item.recipientName.trim(),
    track: item.track.trim(),
    cohort: item.cohort.trim(),
    credentialType: item.credentialType.trim(),
    issuerName: item.issuerName.trim(),
    issuedAt: new Date(item.issuedAt).toISOString(),
    expiresAt: item.expiresAt ? new Date(item.expiresAt).toISOString() : null,
  });
  return crypto.createHash("sha256").update(payload, "utf8").digest("hex");
}

const seedCredentials = [
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
  {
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
  },
];

const pool = new pg.Pool({
  connectionString,
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
});

try {
  const schemaPath = path.join(process.cwd(), "db", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  await pool.query(schemaSql);
  console.log("Schema ensured.");

  const signingSecret = process.env.CREDENTIAL_SIGNING_SECRET?.trim();
  for (const item of seedCredentials) {
    const digest = computeDigest(item);
    const hmac =
      signingSecret && signingSecret.length >= 16
        ? crypto.createHmac("sha256", signingSecret).update(digest, "utf8").digest("hex")
        : null;

    await pool.query(
      `INSERT INTO credentials (
         id, credential_code, recipient_name, recipient_email, track, cohort,
         credential_type, issuer_name, issued_at, expires_at, status,
         revoked_at, revoked_reason, digest_sha256, hmac_signature, is_demo_record
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,TRUE)
       ON CONFLICT (credential_code) DO NOTHING`,
      [
        item.id,
        item.credentialCode,
        item.recipientName,
        item.recipientEmail,
        item.track,
        item.cohort,
        item.credentialType,
        item.issuerName,
        item.issuedAt,
        item.expiresAt,
        item.status,
        item.revokedAt ?? null,
        item.revokedReason ?? null,
        digest,
        hmac,
      ]
    );
  }
  console.log(`Seeded ${seedCredentials.length} fictional demo credentials (existing rows skipped).`);
} finally {
  await pool.end();
}
