import { NextRequest, NextResponse } from "next/server";
import {
  getIdentityVerificationProvider,
  getLivenessVerificationProvider,
} from "@/services/verification";

/**
 * Provider-independent verification webhook/callback endpoint.
 *
 * Security note: When connecting an authorised live verification provider,
 * HMAC signature verification and service-role DB updates must be configured
 * before accepting external status mutations.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 },
    );
  }

  const kind = request.nextUrl.searchParams.get("kind") ?? "identity";
  if (kind !== "identity" && kind !== "liveness") {
    return NextResponse.json(
      { error: "Unsupported verification kind" },
      { status: 400 },
    );
  }

  const provider =
    kind === "identity"
      ? getIdentityVerificationProvider()
      : getLivenessVerificationProvider();

  if (provider.isDemo) {
    return NextResponse.json(
      {
        accepted: false,
        mode: "demo",
        message:
          "Demo Mode is active. External webhook callbacks are disabled until an authorised verification provider and signing secret are configured.",
      },
      { status: 202 },
    );
  }

  const parsed = await provider.parseCallback(request.headers, body);
  if (!parsed) {
    return NextResponse.json(
      { error: "Unable to validate provider callback payload" },
      { status: 400 },
    );
  }

  return NextResponse.json({
    accepted: true,
    kind,
    provider: provider.name,
    referenceId: parsed.providerReferenceId,
    status: parsed.status,
  });
}
