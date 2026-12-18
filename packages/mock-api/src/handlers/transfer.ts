import { resolveTransferScenario } from "../scenarios.js";
import type {
  Transaction,
  TransferRequest,
  TransferResponse
} from "../types.js";

/**
 * Deterministic, scenario-driven mock transfer service with idempotency support.
 */
export class MockTransferService {
  private readonly transactions = new Map<string, Transaction>();
  private readonly idempotencyIndex = new Map<string, string>();
  private sequence = 1;

  /**
   * Creates a transfer or returns the existing transaction if the idempotencyKey
   * was already processed.
   */
  createTransfer(request: TransferRequest): TransferResponse {
    if (request.amount <= 0 || !Number.isInteger(request.amount)) {
      throw new Error("Amount must be a positive integer in minor units.");
    }
    if (!request.idempotencyKey.trim()) {
      throw new Error("idempotencyKey is required.");
    }

    const existingId = this.idempotencyIndex.get(request.idempotencyKey);
    if (existingId) {
      const existing = this.transactions.get(existingId)!;
      return {
        transaction: existing,
        deduplicated: true,
        message: "Duplicate request safely handled; returning existing transaction."
      };
    }

    const outcome = resolveTransferScenario(request.scenario ?? "success");
    const seq = this.sequence++;
    const id = `tx_${String(seq).padStart(4, "0")}`;
    const reference = `VNC-${String(seq).padStart(6, "0")}`;

    const transaction: Transaction = {
      id,
      reference,
      amount: request.amount,
      currency: request.currency,
      status: outcome.status,
      createdAt: "2026-12-18T12:00:00.000Z",
      idempotencyKey: request.idempotencyKey,
      recipientAccount: request.recipientAccount,
      recipientBankCode: request.recipientBankCode,
      narration: request.narration
    };

    this.transactions.set(id, transaction);
    this.idempotencyIndex.set(request.idempotencyKey, id);

    return {
      transaction,
      deduplicated: false,
      message: outcome.message
    };
  }

  /**
   * Retrieves a transaction by its ID.
   */
  getTransaction(id: string): Transaction | undefined {
    return this.transactions.get(id);
  }

  /**
   * Reverses a previously successful or pending transaction.
   */
  reverseTransaction(id: string): Transaction {
    const tx = this.transactions.get(id);
    if (!tx) {
      throw new Error(`Transaction ${id} not found.`);
    }
    const reversed: Transaction = { ...tx, status: "reversed" };
    this.transactions.set(id, reversed);
    return reversed;
  }
}
