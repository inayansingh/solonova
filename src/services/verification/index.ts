import {
  DemoIdentityVerificationProvider,
  DemoLivenessVerificationProvider,
} from "./demo-providers";
import type {
  IdentityVerificationProvider,
  LivenessVerificationProvider,
} from "./types";

export function getIdentityVerificationProvider(): IdentityVerificationProvider {
  const configured = process.env.IDENTITY_VERIFICATION_PROVIDER?.toLowerCase();

  // Authorised live provider adapters will plug in here once credentials are configured.
  if (configured && configured !== "demo") {
    console.warn(
      `[SoloNova Verification] Provider "${configured}" is not yet configured; falling back to DemoIdentityVerificationProvider.`,
    );
  }

  return new DemoIdentityVerificationProvider();
}

export function getLivenessVerificationProvider(): LivenessVerificationProvider {
  const configured = process.env.LIVENESS_VERIFICATION_PROVIDER?.toLowerCase();

  if (configured && configured !== "demo") {
    console.warn(
      `[SoloNova Verification] Provider "${configured}" is not yet configured; falling back to DemoLivenessVerificationProvider.`,
    );
  }

  return new DemoLivenessVerificationProvider();
}

export * from "./types";
