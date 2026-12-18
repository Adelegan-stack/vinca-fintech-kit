import { describe, expect, it } from "vitest";
import { MockAuthService, MockTransferService } from "./index.js";

describe("MockTransferService", () => {
  it("completes a transfer in the success scenario", () => {
    const service = new MockTransferService();
    const res = service.createTransfer({
      amount: 250000,
      currency: "NGN",
      recipientAccount: "0123456789",
      recipientBankCode: "058",
      idempotencyKey: "key-success-1",
      scenario: "success"
    });

    expect(res.deduplicated).toBe(false);
    expect(res.transaction.status).toBe("successful");
    expect(res.transaction.amount).toBe(250000);
    expect(res.transaction.currency).toBe("NGN");
  });

  it("handles pending and failure scenarios deterministically", () => {
    const service = new MockTransferService();

    const pending = service.createTransfer({
      amount: 10000,
      currency: "USD",
      recipientAccount: "9876543210",
      recipientBankCode: "011",
      idempotencyKey: "key-pending-1",
      scenario: "pending"
    });
    expect(pending.transaction.status).toBe("pending");

    const failed = service.createTransfer({
      amount: 10000,
      currency: "USD",
      recipientAccount: "9876543210",
      recipientBankCode: "011",
      idempotencyKey: "key-failure-1",
      scenario: "failure"
    });
    expect(failed.transaction.status).toBe("failed");
  });

  it("reverses a previously created transaction", () => {
    const service = new MockTransferService();
    const created = service.createTransfer({
      amount: 50000,
      currency: "NGN",
      recipientAccount: "0123456789",
      recipientBankCode: "058",
      idempotencyKey: "key-rev-1",
      scenario: "success"
    });

    const reversed = service.reverseTransaction(created.transaction.id);
    expect(reversed.status).toBe("reversed");
  });

  it("deduplicates repeated transfer requests with the same idempotencyKey", () => {
    const service = new MockTransferService();
    const first = service.createTransfer({
      amount: 250000,
      currency: "NGN",
      recipientAccount: "0123456789",
      recipientBankCode: "058",
      idempotencyKey: "key-dup-1",
      scenario: "success"
    });

    const second = service.createTransfer({
      amount: 250000,
      currency: "NGN",
      recipientAccount: "0123456789",
      recipientBankCode: "058",
      idempotencyKey: "key-dup-1",
      scenario: "success"
    });

    expect(second.deduplicated).toBe(true);
    expect(second.transaction.id).toBe(first.transaction.id);
    expect(second.transaction.reference).toBe(first.transaction.reference);
  });
});

describe("MockAuthService", () => {
  it("supports OTP delay scenario and verification states", () => {
    const auth = new MockAuthService();
    const delayed = auth.requestOtp({
      destination: "user@example.com",
      scenario: "otp_delay"
    });

    expect(delayed.delayed).toBe(true);
    expect(delayed.deliveryDelayMs).toBeGreaterThan(0);

    const wrong = auth.verifyOtp({
      challengeId: delayed.challengeId,
      code: "000000"
    });
    expect(wrong.verified).toBe(false);
    expect(wrong.status).toBe("incorrect");

    const right = auth.verifyOtp({
      challengeId: delayed.challengeId,
      code: "123456"
    });
    expect(right.verified).toBe(true);
    expect(right.status).toBe("verified");

    auth.expireChallenge(delayed.challengeId);
    const expired = auth.verifyOtp({
      challengeId: delayed.challengeId,
      code: "123456"
    });
    expect(expired.verified).toBe(false);
    expect(expired.status).toBe("expired");
  });

  it("simulates BVN and NIN verification with fake test values", () => {
    const auth = new MockAuthService();
    const valid = auth.verifyIdentity({ type: "BVN", value: "22222222222" });
    expect(valid.verified).toBe(true);
    expect(valid.simulated).toBe(true);

    const invalid = auth.verifyIdentity({ type: "NIN", value: "123" });
    expect(invalid.verified).toBe(false);
  });
});
