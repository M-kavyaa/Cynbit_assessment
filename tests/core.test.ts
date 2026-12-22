import assert from "node:assert/strict";
import test from "node:test";
import {
  createSessionToken,
  verifySessionToken,
} from "../src/lib/auth";
import {
  buildCanonicalPayload,
  computeCredentialDigest,
  computeCredentialHmac,
  generateCredentialCode,
  getEffectiveStatus,
  hashPassword,
  verifyCredentialIntegrity,
  verifyPassword,
} from "../src/lib/crypto";
import { DEMO_CREDENTIALS } from "../src/lib/demo-data";
import { checkRateLimit } from "../src/lib/rate-limit";
import {
  credentialCodeSchema,
  issueCredentialSchema,
  revokeCredentialSchema,
} from "../src/lib/validation";

test("canonical payload and SHA-256 digest are deterministic", () => {
  const sample = DEMO_CREDENTIALS[0];
  const payloadA = buildCanonicalPayload(sample);
  const payloadB = buildCanonicalPayload({
    ...sample,
    recipientName: `  ${sample.recipientName}  `,
    credentialCode: sample.credentialCode.toLowerCase(),
  });
  assert.equal(payloadA, payloadB);
  assert.equal(computeCredentialDigest(sample), sample.digestSha256);
});

test("integrity check detects tampered database fields", () => {
  const valid = { ...DEMO_CREDENTIALS[0] };
  assert.equal(verifyCredentialIntegrity(valid, null).verified, true);

  const tampered = { ...valid, recipientName: "Modified Attacker Name" };
  const result = verifyCredentialIntegrity(tampered, null);
  assert.equal(result.digestMatches, false);
  assert.equal(result.verified, false);
});

test("integrity check preserves original issuance digest when revoked", () => {
  const revoked = { ...DEMO_CREDENTIALS[2] };
  assert.equal(revoked.status, "REVOKED");
  assert.equal(verifyCredentialIntegrity(revoked, null).verified, true);
  assert.equal(getEffectiveStatus(revoked), "REVOKED");
});

test("HMAC signing verifies validly and fails on mismatch", () => {
  const secret = "test-signing-secret-long-enough-123456";
  const base = { ...DEMO_CREDENTIALS[0] };
  const hmacSignature = computeCredentialHmac(base.digestSha256, secret);
  const signed = { ...base, hmacSignature };

  assert.equal(verifyCredentialIntegrity(signed, secret).verified, true);
  assert.equal(verifyCredentialIntegrity(signed, "wrong-secret-000000000000").verified, false);
});

test("expired status is derived correctly from expiresAt", () => {
  const expired = DEMO_CREDENTIALS[3];
  assert.equal(getEffectiveStatus(expired, new Date("2026-12-22T00:00:00.000Z")), "EXPIRED");
  assert.equal(getEffectiveStatus(expired, new Date("2025-12-01T00:00:00.000Z")), "VALID");
});

test("credential code generator follows expected format", () => {
  const code = generateCredentialCode(2026);
  assert.match(code, /^CYN-BE-2026-[A-HJ-NP-Z2-9]{6}$/);
});

test("scrypt password hashing and verification work reliably", () => {
  const hash = hashPassword("StrongPass!2026");
  assert.ok(hash.startsWith("scrypt$"));
  assert.equal(verifyPassword("StrongPass!2026", hash), true);
  assert.equal(verifyPassword("WrongPass", hash), false);
  assert.equal(verifyPassword("StrongPass!2026", "invalid-format"), false);
});

test("signed session token validates and rejects tampering or expiry", () => {
  const secret = "session-secret-for-unit-tests-123456789";
  const now = Date.now();
  const token = createSessionToken("admin@demo.local", secret, now);
  const verified = verifySessionToken(token, secret, now + 1000);
  assert.equal(verified?.email, "admin@demo.local");

  const tampered = `${token.slice(0, -1)}${token.endsWith("a") ? "b" : "a"}`;
  assert.equal(verifySessionToken(tampered, secret, now + 1000), null);
  assert.equal(verifySessionToken(token, "different-secret-00000000000000", now), null);
  assert.equal(verifySessionToken(token, secret, now + 1000 * 60 * 60 * 10), null);
});

test("Zod schemas normalize and reject bad inputs", () => {
  assert.equal(credentialCodeSchema.parse("  cyn-be-2026-demo01 "), "CYN-BE-2026-DEMO01");
  assert.equal(credentialCodeSchema.safeParse("bad id!").success, false);
  assert.equal(issueCredentialSchema.safeParse({ recipientName: "A", track: "X", cohort: "Y" }).success, false);
  assert.equal(revokeCredentialSchema.safeParse({ reason: "short" }).success, false);
  assert.equal(
    revokeCredentialSchema.safeParse({ reason: "Re-issued after legal name correction." }).success,
    true
  );
});

test("rate limiter blocks requests over limit within window", () => {
  const key = `test-${Date.now()}`;
  const t0 = 1_000_000;
  assert.equal(checkRateLimit(key, 2, 10_000, t0).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10_000, t0 + 100).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10_000, t0 + 200).allowed, false);
  assert.equal(checkRateLimit(key, 2, 10_000, t0 + 10_500).allowed, true);
});
