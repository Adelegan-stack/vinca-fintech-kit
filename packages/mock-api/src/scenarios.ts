import type { Scenario, TransactionStatus } from "./types.js";

export interface ScenarioOutcome {
  status: TransactionStatus;
  message: string;
}

const SCENARIO_OUTCOMES: Record<
  Exclude<Scenario, "otp_delay">,
  ScenarioOutcome
> = {
  success: {
    status: "successful",
    message: "Transfer completed successfully."
  },
  pending: {
    status: "pending",
    message: "Transfer is awaiting confirmation."
  },
  failure: {
    status: "failed",
    message: "Transfer failed due to simulated processor decline."
  },
  reversal: {
    status: "reversed",
    message: "Previously debited transfer has been reversed."
  },
  duplicate: {
    status: "successful",
    message: "Duplicate request safely handled via idempotency."
  }
};

/**
 * Resolves a deterministic transaction outcome for a given scenario.
 */
export function resolveTransferScenario(
  scenario: Scenario = "success"
): ScenarioOutcome {
  if (scenario === "otp_delay") {
    return SCENARIO_OUTCOMES.success;
  }
  return SCENARIO_OUTCOMES[scenario];
}
