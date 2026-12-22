-- Credential Verification Portal Schema (PostgreSQL / Supabase compatible)
-- Run directly in Supabase SQL Editor or via: npm run db:seed

CREATE TABLE IF NOT EXISTS credentials (
  id                UUID PRIMARY KEY,
  credential_code   VARCHAR(40) UNIQUE NOT NULL,
  recipient_name    VARCHAR(120) NOT NULL,
  recipient_email   VARCHAR(180),
  track             VARCHAR(120) NOT NULL,
  cohort            VARCHAR(80) NOT NULL,
  credential_type   VARCHAR(80) NOT NULL DEFAULT 'Internship Experience Certificate',
  issuer_name       VARCHAR(120) NOT NULL DEFAULT 'BitElevate Program (Demo Issuer)',
  issued_at         TIMESTAMPTZ NOT NULL,
  expires_at        TIMESTAMPTZ,
  status            VARCHAR(16) NOT NULL CHECK (status IN ('VALID', 'REVOKED')),
  revoked_at        TIMESTAMPTZ,
  revoked_reason    VARCHAR(400),
  digest_sha256     CHAR(64) NOT NULL,
  hmac_signature    VARCHAR(128),
  is_demo_record    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_credentials_status ON credentials (status);
CREATE INDEX IF NOT EXISTS idx_credentials_issued_at ON credentials (issued_at DESC);

CREATE TABLE IF NOT EXISTS verification_logs (
  id                BIGSERIAL PRIMARY KEY,
  credential_code   VARCHAR(40) NOT NULL,
  outcome           VARCHAR(24) NOT NULL CHECK (outcome IN ('VALID', 'REVOKED', 'EXPIRED', 'NOT_FOUND', 'TAMPERED')),
  checked_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_agent        VARCHAR(200)
);

CREATE INDEX IF NOT EXISTS idx_verification_logs_checked_at ON verification_logs (checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_verification_logs_code ON verification_logs (credential_code);
