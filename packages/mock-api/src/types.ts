export type Currency = "NGN" | "USD";

export type TransactionStatus =
  | "pending"
  | "successful"
  | "failed"
  | "reversed";

export type Scenario =
  | "success"
  | "pending"
  | "failure"
  | "reversal"
  | "duplicate"
  | "otp_delay";

export interface Transaction {
  id: string;
  reference: string;
  /** Amount in minor units (kobo for NGN, cents for USD). */
  amount: number;
  currency: Currency;
  status: TransactionStatus;
  createdAt: string;
  idempotencyKey?: string;
  recipientAccount?: string;
  recipientBankCode?: string;
  narration?: string;
}

export interface TransferRequest {
  /** Amount in minor units (kobo for NGN, cents for USD). */
  amount: number;
  currency: Currency;
  recipientAccount: string;
  recipientBankCode: string;
  narration?: string;
  idempotencyKey: string;
  scenario?: Scenario;
}

export interface TransferResponse {
  transaction: Transaction;
  deduplicated: boolean;
  message: string;
}

export interface OtpRequest {
  destination: string;
  scenario?: Scenario;
}

export interface OtpResponse {
  challengeId: string;
  expiresInSeconds: number;
  delayed: boolean;
  deliveryDelayMs: number;
  message: string;
}

export interface OtpVerifyRequest {
  challengeId: string;
  code: string;
}

export interface OtpVerifyResponse {
  verified: boolean;
  status: "verified" | "incorrect" | "expired";
  message: string;
}

export interface IdentityVerificationRequest {
  type: "BVN" | "NIN";
  /** Simulated 11-digit test identifier. Never use real BVNs or NINs. */
  value: string;
}

export interface IdentityVerificationResponse {
  verified: boolean;
  simulated: true;
  fullName: string;
  message: string;
}
