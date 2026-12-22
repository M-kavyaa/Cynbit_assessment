import { z } from "zod";

export const credentialCodeSchema = z
  .string()
  .trim()
  .min(4, "Enter a credential ID (minimum 4 characters).")
  .max(40, "Credential ID is too long.")
  .transform((val) => val.toUpperCase())
  .refine(
    (val) => /^[A-Z0-9-]+$/.test(val),
    "Credential ID may only contain letters, numbers, and hyphens."
  );

export const issueCredentialSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(2, "Recipient name must be at least 2 characters.")
    .max(120, "Recipient name must be 120 characters or fewer."),
  recipientEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(180)
    .optional()
    .or(z.literal("")),
  track: z
    .string()
    .trim()
    .min(2, "Select or enter an engineering track.")
    .max(120),
  cohort: z
    .string()
    .trim()
    .min(2, "Enter a cohort or batch label.")
    .max(80),
  credentialType: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .default("Internship Experience Certificate"),
  issuerName: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .default("BitElevate Program (Demo Issuer)"),
  issuedAt: z
    .string()
    .trim()
    .refine((val) => !Number.isNaN(Date.parse(val)), "Provide a valid issue date.")
    .optional(),
  expiresAt: z
    .string()
    .trim()
    .refine((val) => val === "" || !Number.isNaN(Date.parse(val)), "Provide a valid expiry date.")
    .optional()
    .or(z.literal("")),
});

export const revokeCredentialSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(8, "Provide a clear revocation reason (at least 8 characters).")
    .max(400, "Revocation reason must be 400 characters or fewer."),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid administrator email."),
  password: z.string().min(1, "Enter your password."),
});

export type IssueCredentialInput = z.infer<typeof issueCredentialSchema>;
export type RevokeCredentialInput = z.infer<typeof revokeCredentialSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
