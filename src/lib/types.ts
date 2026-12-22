export type StoredCredentialStatus = "VALID" | "REVOKED";
export type EffectiveCredentialStatus = "VALID" | "REVOKED" | "EXPIRED";
export type VerificationOutcome =
  | "VALID"
  | "REVOKED"
  | "EXPIRED"
  | "NOT_FOUND"
  | "TAMPERED";

export interface CredentialImmutableFields {
  credentialCode: string;
  recipientName: string;
  track: string;
  cohort: string;
  credentialType: string;
  issuerName: string;
  issuedAt: string; // ISO-8601 UTC string
  expiresAt: string | null; // ISO-8601 UTC string or null
}

export interface CredentialRecord extends CredentialImmutableFields {
  id: string;
  recipientEmail: string | null;
  status: StoredCredentialStatus;
  revokedAt: string | null;
  revokedReason: string | null;
  digestSha256: string;
  hmacSignature: string | null;
  isDemoRecord: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicCredentialView {
  credentialCode: string;
  recipientName: string;
  track: string;
  cohort: string;
  credentialType: string;
  issuerName: string;
  issuedAt: string;
  expiresAt: string | null;
  status: EffectiveCredentialStatus;
  revokedAt: string | null;
  revokedReason: string | null;
  digestSha256: string;
  hmacPresent: boolean;
  isDemoRecord: boolean;
  integrity: {
    digestMatches: boolean;
    hmacValid: boolean | null;
    verified: boolean;
  };
}

export interface VerifyCredentialResult {
  outcome: VerificationOutcome;
  checkedAt: string;
  credential: PublicCredentialView | null;
  storageMode: StorageMode;
}

export interface VerificationLogEntry {
  id: number;
  credentialCode: string;
  outcome: VerificationOutcome;
  checkedAt: string;
  userAgent: string | null;
}

export type StorageMode = "postgres" | "local-demo";

export interface CredentialStats {
  total: number;
  valid: number;
  revoked: number;
  expired: number;
  totalChecks: number;
}
