import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SoloNovaLogo } from "@/components/layout";
import { RoleSelector } from "@/components/auth/role-selector";
import { Container } from "@/components/ui";
import {
  getHomePathForRole,
  requireAuthenticatedProfile,
} from "@/lib/supabase/auth";

export const metadata: Metadata = {
  title: "Select Account Type",
  description: "Choose your SoloNova account role to continue.",
};

export default async function RoleOnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ suggested?: string }>;
}) {
  const profile = await requireAuthenticatedProfile();
  if (profile.role) {
    redirect(getHomePathForRole(profile.role));
  }

  const params = await searchParams;
  const suggested =
    params.suggested === "creator" || params.suggested === "business"
      ? params.suggested
      : undefined;

  return (
    <div className="min-h-screen bg-surface-secondary py-14">
      <Container className="max-w-3xl">
        <SoloNovaLogo href="/" />
        <h1 className="mt-8 font-serif text-3xl font-medium text-forest-deep sm:text-4xl">
          Confirm your account type
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
          Your role determines your onboarding workflow and permissions. This is
          stored securely on the server and enforced by database policies.
        </p>
        <div className="mt-8">
          <RoleSelector suggestedRole={suggested} />
        </div>
      </Container>
    </div>
  );
}
