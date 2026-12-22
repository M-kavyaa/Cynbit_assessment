import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { getCredentialSigningSecret, getStorageMode } from "./config";
import {
  computeCredentialDigest,
  computeCredentialHmac,
  generateCredentialCode,
  getEffectiveStatus,
  verifyCredentialIntegrity,
} from "./crypto";
import { DEMO_CREDENTIALS } from "./demo-data";
import {
  CredentialRecord,
  CredentialStats,
  EffectiveCredentialStatus,
  PublicCredentialView,
  StorageMode,
  VerificationLogEntry,
  VerificationOutcome,
  VerifyCredentialResult,
} from "./types";
import { IssueCredentialInput } from "./validation";

const DEMO_STORE_PATH = path.join(process.cwd(), ".data", "demo-store.json");

interface LocalStoreData {
  credentials: CredentialRecord[];
  logs: VerificationLogEntry[];
  nextLogId: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __cynbitPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __cynbitMemoryStore: LocalStoreData | undefined;
}

function getPgPool(): Pool {
  if (!globalThis.__cynbitPgPool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) {
      throw new Error("DATABASE_URL is not configured.");
    }
    const useSsl =
      process.env.DATABASE_SSL === "true" ||
      connectionString.includes("supabase.co") ||
      connectionString.includes("supabase.com") ||
      connectionString.includes("neon.tech");

    const customCa = process.env.DATABASE_SSL_CA?.trim();
    // Supabase's pooler chain returns SELF_SIGNED_CERT_IN_CHAIN against Node's default CA bundle,
    // so strict verification is enabled automatically whenever DATABASE_SSL_CA is supplied.
    const sslConfig = useSsl
      ? customCa
        ? { ca: customCa.replace(/\\n/g, "\n"), rejectUnauthorized: true }
        : { rejectUnauthorized: false }
      : undefined;

    globalThis.__cynbitPgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 15_000,
      connectionTimeoutMillis: 8_000,
      ssl: sslConfig,
    });
  }
  return globalThis.__cynbitPgPool;
}

function mapPgRow(row: Record<string, unknown>): CredentialRecord {
  return {
    id: String(row.id),
    credentialCode: String(row.credential_code),
    recipientName: String(row.recipient_name),
    recipientEmail: row.recipient_email ? String(row.recipient_email) : null,
    track: String(row.track),
    cohort: String(row.cohort),
    credentialType: String(row.credential_type),
    issuerName: String(row.issuer_name),
    issuedAt: new Date(String(row.issued_at)).toISOString(),
    expiresAt: row.expires_at ? new Date(String(row.expires_at)).toISOString() : null,
    status: row.status === "REVOKED" ? "REVOKED" : "VALID",
    revokedAt: row.revoked_at ? new Date(String(row.revoked_at)).toISOString() : null,
    revokedReason: row.revoked_reason ? String(row.revoked_reason) : null,
    digestSha256: String(row.digest_sha256).trim(),
    hmacSignature: row.hmac_signature ? String(row.hmac_signature) : null,
    isDemoRecord: Boolean(row.is_demo_record),
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

function mapPgLogRow(row: Record<string, unknown>): VerificationLogEntry {
  return {
    id: Number(row.id),
    credentialCode: String(row.credential_code),
    outcome: String(row.outcome) as VerificationOutcome,
    checkedAt: new Date(String(row.checked_at)).toISOString(),
    userAgent: row.user_agent ? String(row.user_agent) : null,
  };
}

function createInitialLocalStore(): LocalStoreData {
  return {
    credentials: DEMO_CREDENTIALS.map((item) => ({ ...item })),
    logs: [
      {
        id: 1,
        credentialCode: "CYN-BE-2026-DEMO01",
        outcome: "VALID",
        checkedAt: "2026-12-22T10:15:00.000Z",
        userAgent: "Seeded demo verification check",
      },
      {
        id: 2,
        credentialCode: "CYN-BE-2026-REV003",
        outcome: "REVOKED",
        checkedAt: "2026-12-22T11:30:00.000Z",
        userAgent: "Seeded demo verification check",
      },
    ],
    nextLogId: 3,
  };
}

function readLocalStore(): LocalStoreData {
  try {
    if (fs.existsSync(DEMO_STORE_PATH)) {
      const raw = fs.readFileSync(DEMO_STORE_PATH, "utf8");
      const parsed = JSON.parse(raw) as LocalStoreData;
      if (Array.isArray(parsed.credentials) && Array.isArray(parsed.logs)) {
        globalThis.__cynbitMemoryStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to in-memory seed if filesystem is read-only.
  }

  if (!globalThis.__cynbitMemoryStore) {
    globalThis.__cynbitMemoryStore = createInitialLocalStore();
    writeLocalStore(globalThis.__cynbitMemoryStore);
  }
  return globalThis.__cynbitMemoryStore;
}

function writeLocalStore(data: LocalStoreData): void {
  globalThis.__cynbitMemoryStore = data;
  try {
    fs.mkdirSync(path.dirname(DEMO_STORE_PATH), { recursive: true });
    fs.writeFileSync(DEMO_STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Ignore write errors on read-only serverless filesystems; memory copy remains updated.
  }
}

export function toPublicCredentialView(
  record: CredentialRecord,
  integrity: { digestMatches: boolean; hmacValid: boolean | null; verified: boolean }
): PublicCredentialView {
  return {
    credentialCode: record.credentialCode,
    recipientName: record.recipientName,
    track: record.track,
    cohort: record.cohort,
    credentialType: record.credentialType,
    issuerName: record.issuerName,
    issuedAt: record.issuedAt,
    expiresAt: record.expiresAt,
    status: getEffectiveStatus(record),
    revokedAt: record.revokedAt,
    revokedReason: record.revokedReason,
    digestSha256: record.digestSha256,
    hmacPresent: Boolean(record.hmacSignature),
    isDemoRecord: record.isDemoRecord,
    integrity,
  };
}

function sanitizeUserAgent(userAgent: string | null | undefined): string | null {
  if (!userAgent) return null;
  return userAgent.replace(/[\r\n]+/g, " ").slice(0, 180);
}

export async function recordVerificationLog(
  credentialCode: string,
  outcome: VerificationOutcome,
  userAgent: string | null
): Promise<void> {
  const mode = getStorageMode();
  const cleanUa = sanitizeUserAgent(userAgent);

  if (mode === "postgres") {
    const pool = getPgPool();
    await pool.query(
      `INSERT INTO verification_logs (credential_code, outcome, user_agent) VALUES ($1, $2, $3)`,
      [credentialCode.toUpperCase(), outcome, cleanUa]
    );
    return;
  }

  const store = readLocalStore();
  store.logs.unshift({
    id: store.nextLogId++,
    credentialCode: credentialCode.toUpperCase(),
    outcome,
    checkedAt: new Date().toISOString(),
    userAgent: cleanUa,
  });
  if (store.logs.length > 250) store.logs.length = 250;
  writeLocalStore(store);
}

export async function findCredentialByCode(rawCode: string): Promise<CredentialRecord | null> {
  const code = rawCode.trim().toUpperCase();
  const mode = getStorageMode();

  if (mode === "postgres") {
    const pool = getPgPool();
    const res = await pool.query(
      `SELECT * FROM credentials WHERE credential_code = $1 LIMIT 1`,
      [code]
    );
    return res.rows[0] ? mapPgRow(res.rows[0]) : null;
  }

  const store = readLocalStore();
  return store.credentials.find((item) => item.credentialCode.toUpperCase() === code) ?? null;
}

export async function verifyCredentialByCode(
  rawCode: string,
  options: { userAgent?: string | null; logLookup?: boolean } = {}
): Promise<VerifyCredentialResult> {
  const code = rawCode.trim().toUpperCase();
  const checkedAt = new Date().toISOString();
  const storageMode: StorageMode = getStorageMode();
  const shouldLog = options.logLookup !== false;

  const record = await findCredentialByCode(code);

  if (!record) {
    if (shouldLog) {
      await recordVerificationLog(code, "NOT_FOUND", options.userAgent ?? null);
    }
    return {
      outcome: "NOT_FOUND",
      checkedAt,
      credential: null,
      storageMode,
    };
  }

  const integrity = verifyCredentialIntegrity(record, getCredentialSigningSecret());
  const effectiveStatus = getEffectiveStatus(record);
  const outcome: VerificationOutcome = integrity.verified ? effectiveStatus : "TAMPERED";

  if (shouldLog) {
    await recordVerificationLog(record.credentialCode, outcome, options.userAgent ?? null);
  }

  return {
    outcome,
    checkedAt,
    credential: toPublicCredentialView(record, integrity),
    storageMode,
  };
}

export async function listCredentials(filters?: {
  status?: string;
  query?: string;
}): Promise<{ credentials: CredentialRecord[]; stats: CredentialStats; storageMode: StorageMode }> {
  const storageMode = getStorageMode();
  let all: CredentialRecord[];
  let totalChecks = 0;

  if (storageMode === "postgres") {
    const pool = getPgPool();
    const [credRes, countRes] = await Promise.all([
      pool.query(`SELECT * FROM credentials ORDER BY issued_at DESC, created_at DESC`),
      pool.query(`SELECT COUNT(*)::int AS cnt FROM verification_logs`),
    ]);
    all = credRes.rows.map(mapPgRow);
    totalChecks = Number(countRes.rows[0]?.cnt ?? 0);
  } else {
    const store = readLocalStore();
    all = [...store.credentials].sort(
      (a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
    );
    totalChecks = store.logs.length;
  }

  const stats: CredentialStats = {
    total: all.length,
    valid: 0,
    revoked: 0,
    expired: 0,
    totalChecks,
  };

  for (const c of all) {
    const status = getEffectiveStatus(c);
    if (status === "VALID") stats.valid++;
    else if (status === "REVOKED") stats.revoked++;
    else if (status === "EXPIRED") stats.expired++;
  }

  const statusFilter = filters?.status?.trim().toUpperCase();
  const queryFilter = filters?.query?.trim().toLowerCase();

  const filtered = all.filter((c) => {
    if (statusFilter && statusFilter !== "ALL") {
      const eff: EffectiveCredentialStatus = getEffectiveStatus(c);
      if (eff !== statusFilter) return false;
    }
    if (queryFilter) {
      const haystack = [
        c.credentialCode,
        c.recipientName,
        c.track,
        c.cohort,
        c.credentialType,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(queryFilter)) return false;
    }
    return true;
  });

  return { credentials: filtered, stats, storageMode };
}

export async function issueCredential(input: IssueCredentialInput): Promise<CredentialRecord> {
  const storageMode = getStorageMode();
  const id = crypto.randomUUID();
  const issuedAt = input.issuedAt ? new Date(input.issuedAt).toISOString() : new Date().toISOString();
  const expiresAt = input.expiresAt ? new Date(input.expiresAt).toISOString() : null;
  const credentialCode = generateCredentialCode(new Date(issuedAt).getUTCFullYear());

  const digestSha256 = computeCredentialDigest({
    credentialCode,
    recipientName: input.recipientName,
    track: input.track,
    cohort: input.cohort,
    credentialType: input.credentialType,
    issuerName: input.issuerName,
    issuedAt,
    expiresAt,
  });

  const signingSecret = getCredentialSigningSecret();
  const hmacSignature = signingSecret ? computeCredentialHmac(digestSha256, signingSecret) : null;
  const nowIso = new Date().toISOString();

  const record: CredentialRecord = {
    id,
    credentialCode,
    recipientName: input.recipientName.trim(),
    recipientEmail: input.recipientEmail?.trim() || null,
    track: input.track.trim(),
    cohort: input.cohort.trim(),
    credentialType: input.credentialType.trim(),
    issuerName: input.issuerName.trim(),
    issuedAt,
    expiresAt,
    status: "VALID",
    revokedAt: null,
    revokedReason: null,
    digestSha256,
    hmacSignature,
    isDemoRecord: true,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  if (storageMode === "postgres") {
    const pool = getPgPool();
    const res = await pool.query(
      `INSERT INTO credentials (
         id, credential_code, recipient_name, recipient_email, track, cohort,
         credential_type, issuer_name, issued_at, expires_at, status,
         revoked_at, revoked_reason, digest_sha256, hmac_signature, is_demo_record
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING *`,
      [
        record.id,
        record.credentialCode,
        record.recipientName,
        record.recipientEmail,
        record.track,
        record.cohort,
        record.credentialType,
        record.issuerName,
        record.issuedAt,
        record.expiresAt,
        record.status,
        record.revokedAt,
        record.revokedReason,
        record.digestSha256,
        record.hmacSignature,
        record.isDemoRecord,
      ]
    );
    return mapPgRow(res.rows[0]);
  }

  const store = readLocalStore();
  store.credentials.unshift(record);
  writeLocalStore(store);
  return record;
}

export async function revokeCredential(
  rawCode: string,
  reason: string
): Promise<{ status: "ok"; record: CredentialRecord } | { status: "not_found" } | { status: "already_revoked" }> {
  const code = rawCode.trim().toUpperCase();
  const storageMode = getStorageMode();
  const nowIso = new Date().toISOString();
  const cleanReason = reason.trim();

  if (storageMode === "postgres") {
    const pool = getPgPool();
    const existingRes = await pool.query(
      `SELECT * FROM credentials WHERE credential_code = $1 LIMIT 1`,
      [code]
    );
    if (!existingRes.rows[0]) return { status: "not_found" };
    if (existingRes.rows[0].status === "REVOKED") return { status: "already_revoked" };

    const updatedRes = await pool.query(
      `UPDATE credentials
       SET status = 'REVOKED', revoked_at = $2, revoked_reason = $3, updated_at = $2
       WHERE credential_code = $1
       RETURNING *`,
      [code, nowIso, cleanReason]
    );
    return { status: "ok", record: mapPgRow(updatedRes.rows[0]) };
  }

  const store = readLocalStore();
  const target = store.credentials.find((item) => item.credentialCode.toUpperCase() === code);
  if (!target) return { status: "not_found" };
  if (target.status === "REVOKED") return { status: "already_revoked" };

  target.status = "REVOKED";
  target.revokedAt = nowIso;
  target.revokedReason = cleanReason;
  target.updatedAt = nowIso;
  writeLocalStore(store);
  return { status: "ok", record: target };
}

export async function listAuditLogs(limit: number = 40): Promise<VerificationLogEntry[]> {
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const storageMode = getStorageMode();

  if (storageMode === "postgres") {
    const pool = getPgPool();
    const res = await pool.query(
      `SELECT * FROM verification_logs ORDER BY checked_at DESC LIMIT $1`,
      [safeLimit]
    );
    return res.rows.map(mapPgLogRow);
  }

  const store = readLocalStore();
  return store.logs.slice(0, safeLimit);
}

export async function checkHealth(): Promise<{
  ok: boolean;
  storageMode: StorageMode;
  dbConnected: boolean;
  error?: string;
}> {
  const storageMode = getStorageMode();
  if (storageMode === "postgres") {
    try {
      const pool = getPgPool();
      await pool.query("SELECT 1");
      return { ok: true, storageMode, dbConnected: true };
    } catch (err) {
      return {
        ok: false,
        storageMode,
        dbConnected: false,
        error: err instanceof Error ? err.message : "Database ping failed",
      };
    }
  }

  readLocalStore();
  return { ok: true, storageMode, dbConnected: true };
}
