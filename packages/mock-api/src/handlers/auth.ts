import type {
  IdentityVerificationRequest,
  IdentityVerificationResponse,
  OtpRequest,
  OtpResponse,
  OtpVerifyRequest,
  OtpVerifyResponse
} from "../types.js";

const DEFAULT_TEST_OTP = "123456";

/**
 * Simulated authentication and identity verification service.
 * Strictly uses fake test data; never accepts or stores real BVNs or NINs.
 */
export class MockAuthService {
  private readonly challenges = new Map<
    string,
    { code: string; expired: boolean }
  >();
  private sequence = 1;

  requestOtp(request: OtpRequest): OtpResponse {
    const challengeId = `otp_${String(this.sequence++).padStart(4, "0")}`;
    const delayed = request.scenario === "otp_delay";

    this.challenges.set(challengeId, {
      code: DEFAULT_TEST_OTP,
      expired: false
    });

    return {
      challengeId,
      expiresInSeconds: 300,
      delayed,
      deliveryDelayMs: delayed ? 5000 : 0,
      message: delayed
        ? "OTP delivery is delayed. Please wait before requesting a resend."
        : `OTP sent to ${request.destination}.`
    };
  }

  verifyOtp(request: OtpVerifyRequest): OtpVerifyResponse {
    const challenge = this.challenges.get(request.challengeId);
    if (!challenge || challenge.expired) {
      return {
        verified: false,
        status: "expired",
        message: "OTP has expired. Please request a new code."
      };
    }

    if (request.code !== challenge.code) {
      return {
        verified: false,
        status: "incorrect",
        message: "The OTP code entered is incorrect."
      };
    }

    return {
      verified: true,
      status: "verified",
      message: "OTP verified successfully."
    };
  }

  expireChallenge(challengeId: string): void {
    const challenge = this.challenges.get(challengeId);
    if (challenge) {
      challenge.expired = true;
    }
  }

  /**
   * Simulates BVN/NIN verification using fake 11-digit test values.
   */
  verifyIdentity(
    request: IdentityVerificationRequest
  ): IdentityVerificationResponse {
    const isValidFormat = /^\d{11}$/.test(request.value);
    if (!isValidFormat) {
      return {
        verified: false,
        simulated: true,
        fullName: "",
        message: `${request.type} must be an 11-digit simulated test value.`
      };
    }

    return {
      verified: true,
      simulated: true,
      fullName: "Adebayo Test User",
      message: `Simulated ${request.type} verification succeeded.`
    };
  }
}
