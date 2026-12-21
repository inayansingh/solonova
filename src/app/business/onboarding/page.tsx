import type { Metadata } from "next";
import { AppShell } from "@/components/auth/app-shell";
import {
  BusinessOnboardingWizard,
  type BusinessOnboardingInitialData,
} from "@/components/business/onboarding-wizard";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import type { GstinStatus } from "@/types/domain";

export const metadata: Metadata = {
  title: "Business Onboarding & GSTIN Verification",
  description:
    "Complete your SoloNova business profile, authorised contact, and mandatory GSTIN verification.",
};

export default async function BusinessOnboardingPage() {
  const profile = await requireRole(["business", "admin"]);
  const supabase = await createClient();

  const [{ data: bp }, { data: contact }, { data: gstin }] = await Promise.all([
    supabase
      .from("business_profiles")
      .select(
        "brand_name, industry, company_size, website, city, state, description, onboarding_step, onboarding_completed",
      )
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("business_contacts")
      .select("contact_name, designation, work_email, phone")
      .eq("user_id", profile.id)
      .eq("is_primary", true)
      .maybeSingle(),
    supabase
      .from("business_verifications")
      .select(
        "gstin, legal_business_name, trade_name, status, format_valid, is_demo, provider_reference_id, failure_reason, review_notes",
      )
      .eq("user_id", profile.id)
      .maybeSingle(),
  ]);

  const initial: BusinessOnboardingInitialData = {
    initialStep: bp?.onboarding_step ?? 1,
    onboardingCompleted: Boolean(bp?.onboarding_completed),
    profile: {
      brandName: bp?.brand_name ?? "",
      industry: bp?.industry ?? "",
      companySize: bp?.company_size ?? "",
      website: bp?.website ?? "",
      city: bp?.city ?? "",
      state: bp?.state ?? "",
      description: bp?.description ?? "",
    },
    contact: {
      contactName: contact?.contact_name ?? profile.fullName ?? "",
      designation: contact?.designation ?? "",
      workEmail: contact?.work_email ?? profile.email ?? "",
      phone: contact?.phone ?? "",
    },
    gstinVerification: {
      gstin: gstin?.gstin ?? "",
      legalBusinessName: gstin?.legal_business_name ?? "",
      tradeName: gstin?.trade_name ?? "",
      status: (gstin?.status as GstinStatus | undefined) ?? "not_submitted",
      formatValid: Boolean(gstin?.format_valid),
      isDemo: gstin?.is_demo ?? true,
      providerReferenceId: gstin?.provider_reference_id ?? null,
      failureReason: gstin?.failure_reason ?? null,
      reviewNotes: gstin?.review_notes ?? null,
    },
  };

  return (
    <AppShell
      role={profile.role}
      email={profile.email}
      title="Business Onboarding &amp; GSTIN Verification"
      subtitle="Complete your brand profile, authorised contact, and mandatory GSTIN submission."
      navItems={[
        { label: "Dashboard", href: "/business" },
        { label: "Onboarding & GSTIN", href: "/business/onboarding" },
        { label: "Account Settings", href: "/account" },
      ]}
    >
      <div className="max-w-4xl">
        <BusinessOnboardingWizard initial={initial} />
      </div>
    </AppShell>
  );
}
