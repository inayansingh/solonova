import { randomUUID } from "crypto";
import { evaluateGstinFormat } from "@/lib/validation/business";
import type {
  GstinVerificationProvider,
  GstinVerificationRequest,
  GstinVerificationResult,
  IdentityVerificationProvider,
  LivenessVerificationProvider,
  VerificationCallbackPayload,
  VerificationSessionRequest,
  VerificationSessionResult,
} from "./types";

/**
 * Clearly labelled Demo Mode identity verification adapter.
 *
 * IMPORTANT:
 * - Does NOT perform real Aadhaar authentication or capture biometrics.
 * - Never auto-approves users to `verified`; marks sessions as `pending`
 *   so authorised admins can test the review workflow safely.
 */
export class DemoIdentityVerificationProvider
  implements IdentityVerificationProvider {
  readonly name = "demo_identity";
  readonly isDemo = true;

  async createSession(
    input: VerificationSessionRequest,
  ): Promise<VerificationSessionResult> {
    const reference = `DEMO-ID-${input.userId.slice(0, 8)}-${randomUUID().slice(0, 6).toUpperCase()}`;

    return {
      providerName: this.name,
      isDemo: true,
      providerReferenceId: reference,
      status: "pending",
      redirectUrl: null,
      message:
        "Demo Mode session created. No real Aadhaar authentication was performed. An authorised administrator can review this demo request in the Admin Verification Queue.",
    };
  }

  async parseCallback(
    _headers: Headers,
    body: Record<string, unknown>,
  ): Promise<VerificationCallbackPayload | null> {
    if (typeof body.provider_reference_id !== "string") return null;
    return {
      providerReferenceId: body.provider_reference_id,
      status: "manual_review_required",
      eventType:
        typeof body.event_type === "string"
          ? body.event_type
          : "demo_callback",
      rawPayload: body,
    };
  }
}

/**
 * Clearly labelled Demo Mode face & liveness verification adapter.
 *
 * Separate workflow from identity verification. Never fabricates a
 * real liveness pass without an authorised provider response.
 */
export class DemoLivenessVerificationProvider
  implements LivenessVerificationProvider {
  readonly name = "demo_liveness";
  readonly isDemo = true;

  async createSession(
    input: VerificationSessionRequest,
  ): Promise<VerificationSessionResult> {
    const reference = `DEMO-LIVE-${input.userId.slice(0, 8)}-${randomUUID().slice(0, 6).toUpperCase()}`;

    return {
      providerName: this.name,
      isDemo: true,
      providerReferenceId: reference,
      status: "pending",
      redirectUrl: null,
      message:
        "Demo Mode liveness session created. No real biometric or liveness check was performed. Status remains Pending until reviewed or connected to an authorised provider.",
    };
  }

  async parseCallback(
    _headers: Headers,
    body: Record<string, unknown>,
  ): Promise<VerificationCallbackPayload | null> {
    if (typeof body.provider_reference_id !== "string") return null;
    return {
      providerReferenceId: body.provider_reference_id,
      status: "manual_review_required",
      eventType:
        typeof body.event_type === "string"
          ? body.event_type
          : "demo_liveness_callback",
      rawPayload: body,
    };
  }
}

/**
 * Clearly labelled Demo Mode GSTIN verification adapter.
 *
 * IMPORTANT:
 * - Runs real syntax, state code, and base-36 mod-36 check-digit validation.
 * - Explicitly distinguishes format validation from authoritative GSTN verification.
 * - Never auto-approves to `verified`; sets valid-format submissions to
 *   `pending_verification` for admin review until a live GSTIN provider is connected.
 */
export class DemoGstinVerificationProvider
  implements GstinVerificationProvider
{
  readonly name = "demo_gstin";
  readonly isDemo = true;

  async verifyOrInitiate(
    input: GstinVerificationRequest,
  ): Promise<GstinVerificationResult> {
    const evaluation = evaluateGstinFormat(input.gstin);
    const reference = `DEMO-GSTIN-${input.userId.slice(0, 8)}-${randomUUID().slice(0, 6).toUpperCase()}`;

    if (!evaluation.isValid) {
      return {
        providerName: this.name,
        isDemo: true,
        providerReferenceId: reference,
        formatValid: false,
        stateCode: evaluation.stateCode,
        status: "format_invalid",
        providerLegalName: null,
        providerTradeName: null,
        providerGstStatus: null,
        failureReason:
          evaluation.errorMessage ?? "GSTIN format validation failed.",
        message:
          evaluation.errorMessage ??
          "GSTIN format is invalid. Format validation failed before provider lookup.",
      };
    }

    return {
      providerName: this.name,
      isDemo: true,
      providerReferenceId: reference,
      formatValid: true,
      stateCode: evaluation.stateCode,
      status: "pending_verification",
      providerLegalName: input.legalBusinessName.trim(),
      providerTradeName: input.tradeName?.trim() || null,
      providerGstStatus: "Demo Mode — Format Valid (Awaiting Authoritative Check)",
      failureReason: null,
      message:
        "GSTIN format and check digit are valid. Demo Mode is active: no live GSTN API lookup was performed, so status is Pending Verification for admin review.",
    };
  }
}
