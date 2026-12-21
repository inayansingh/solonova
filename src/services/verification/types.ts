import type { VerificationStatus } from "@/types/domain";

export interface VerificationSessionRequest {
  userId: string;
  legalName?: string;
  dateOfBirth?: string;
  callbackUrl?: string;
}

export interface VerificationSessionResult {
  providerName: string;
  isDemo: boolean;
  providerReferenceId: string;
  status: VerificationStatus;
  redirectUrl: string | null;
  message: string;
}

export interface VerificationCallbackPayload {
  providerReferenceId: string;
  status: VerificationStatus;
  eventType: string;
  failureReason?: string;
  rawPayload: Record<string, unknown>;
}

export interface IdentityVerificationProvider {
  readonly name: string;
  readonly isDemo: boolean;
  createSession(
    input: VerificationSessionRequest,
  ): Promise<VerificationSessionResult>;
  parseCallback(
    headers: Headers,
    body: Record<string, unknown>,
  ): Promise<VerificationCallbackPayload | null>;
}

export interface LivenessVerificationProvider {
  readonly name: string;
  readonly isDemo: boolean;
  createSession(
    input: VerificationSessionRequest,
  ): Promise<VerificationSessionResult>;
  parseCallback(
    headers: Headers,
    body: Record<string, unknown>,
  ): Promise<VerificationCallbackPayload | null>;
}

export interface CreatorVerificationBadgeState {
  identityVerified: boolean;
  livenessVerified: boolean;
  instagramConnected: boolean;
  metricsConnected: boolean;
  solonovaCreatorVerified: boolean;
  isDemoVerification?: boolean;
}

export const VERIFICATION_STATUS_META: Record<
  VerificationStatus,
  {
    label: string;
    variant: "neutral" | "forest" | "warning" | "success" | "error" | "champagne";
    description: string;
  }
> = {
  not_started: {
    label: "Not Started",
    variant: "neutral",
    description: "You have not initiated this verification step yet.",
  },
  pending: {
    label: "Pending",
    variant: "warning",
    description: "Request submitted and awaiting provider or admin review.",
  },
  in_progress: {
    label: "In Progress",
    variant: "forest",
    description: "Verification session is currently underway.",
  },
  verified: {
    label: "Verified",
    variant: "success",
    description: "Verification completed and recorded.",
  },
  failed: {
    label: "Failed",
    variant: "error",
    description: "Verification did not succeed. Review the reason and retry.",
  },
  manual_review_required: {
    label: "Manual Review Required",
    variant: "champagne",
    description: "Flagged for review by an authorised SoloNova administrator.",
  },
};

export const CREATOR_BADGE_DEFINITIONS = [
  {
    key: "identityVerified" as const,
    label: "Identity Verified",
    explanation:
      "Confirms identity verification status through an authorised provider workflow (or clearly labelled demo review). Does not confirm genuine followers or audience quality.",
  },
  {
    key: "livenessVerified" as const,
    label: "Face / Liveness Verified",
    explanation:
      "Confirms a separate face and liveness check was completed. Does not evaluate content performance or audience authenticity.",
  },
  {
    key: "instagramConnected" as const,
    label: "Instagram Profile Connected",
    explanation:
      "Creator has submitted and linked an Instagram profile handle for brand discovery.",
  },
  {
    key: "metricsConnected" as const,
    label: "Social Metrics Connected",
    explanation:
      "Authorised API or verified analytics data source is connected for creator performance metrics.",
  },
  {
    key: "solonovaCreatorVerified" as const,
    label: "SoloNova Creator Verified",
    explanation:
      "Indicates Identity, Face/Liveness, and Instagram profile steps are all completed. Still does not guarantee follower authenticity or campaign outcomes.",
  },
];
