"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import {
  businessContactSchema,
  businessGstinSchema,
  businessProfileSchema,
} from "@/lib/validation/business";
import { getGstinVerificationProvider } from "@/services/verification";

export interface BusinessOnboardingResult {
  error?: string;
  success?: string;
  nextStep?: number;
  data?: Record<string, unknown>;
}

const GSTIN_CONSENT_TEXT =
  "I confirm that I am an authorised representative of this business and give informed consent for SoloNova to validate the submitted GSTIN format and verify business registration details via an authorised GSTIN verification provider (or Demo Mode when no live provider is configured).";

async function ensureBusinessProfile(userId: string) {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("business_profiles")
    .select("id, onboarding_step")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("business_profiles")
    .insert({ user_id: userId, onboarding_step: 1 })
    .select("id, onboarding_step")
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return created;
}

export async function saveBusinessProfileAction(input: {
  brandName: string;
  industry: string;
  companySize: string;
  website?: string;
  city: string;
  state: string;
  description: string;
}): Promise<BusinessOnboardingResult> {
  const profile = await requireRole(["business", "admin"]);
  const parsed = businessProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const existing = await ensureBusinessProfile(profile.id);

  const { error } = await supabase
    .from("business_profiles")
    .update({
      brand_name: parsed.data.brandName,
      industry: parsed.data.industry,
      company_size: parsed.data.companySize,
      website: parsed.data.website || null,
      city: parsed.data.city,
      state: parsed.data.state,
      description: parsed.data.description,
      onboarding_step: Math.max(existing.onboarding_step ?? 1, 2),
    })
    .eq("user_id", profile.id);

  if (error) {
    return { error: error.message };
  }

  await supabase
    .from("users")
    .update({
      city: parsed.data.city,
      state: parsed.data.state,
    })
    .eq("id", profile.id);

  revalidatePath("/business");
  revalidatePath("/business/onboarding");
  return {
    success: "Brand and company details saved.",
    nextStep: 2,
  };
}

export async function saveBusinessContactAction(input: {
  contactName: string;
  designation: string;
  workEmail: string;
  phone: string;
}): Promise<BusinessOnboardingResult> {
  const profile = await requireRole(["business", "admin"]);
  const parsed = businessContactSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid contact details" };
  }

  const supabase = await createClient();
  const bp = await ensureBusinessProfile(profile.id);

  const { data: existingContact } = await supabase
    .from("business_contacts")
    .select("id")
    .eq("business_profile_id", bp.id)
    .eq("is_primary", true)
    .maybeSingle();

  if (existingContact) {
    const { error } = await supabase
      .from("business_contacts")
      .update({
        contact_name: parsed.data.contactName,
        designation: parsed.data.designation,
        work_email: parsed.data.workEmail,
        phone: parsed.data.phone,
      })
      .eq("id", existingContact.id)
      .eq("user_id", profile.id);

    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("business_contacts").insert({
      business_profile_id: bp.id,
      user_id: profile.id,
      contact_name: parsed.data.contactName,
      designation: parsed.data.designation,
      work_email: parsed.data.workEmail,
      phone: parsed.data.phone,
      is_primary: true,
    });

    if (error) return { error: error.message };
  }

  await supabase
    .from("business_profiles")
    .update({
      onboarding_step: Math.max(bp.onboarding_step ?? 1, 3),
    })
    .eq("user_id", profile.id);

  revalidatePath("/business");
  revalidatePath("/business/onboarding");
  return {
    success: "Authorised business contact saved.",
    nextStep: 3,
  };
}

export async function submitBusinessGstinAction(input: {
  gstin: string;
  legalBusinessName: string;
  tradeName?: string;
  consentAccepted: boolean;
}): Promise<BusinessOnboardingResult> {
  const profile = await requireRole(["business", "admin"]);
  const parsed = businessGstinSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid GSTIN submission" };
  }

  const supabase = await createClient();
  const bp = await ensureBusinessProfile(profile.id);

  // Check if already verified — prevent accidental overwrite
  const { data: existingVerification } = await supabase
    .from("business_verifications")
    .select("status")
    .eq("user_id", profile.id)
    .maybeSingle();

  if (existingVerification?.status === "verified") {
    return {
      success: "Your GSTIN is already verified.",
      nextStep: 4,
      data: { status: "verified", isDemo: false },
    };
  }

  await supabase.from("consent_records").insert({
    user_id: profile.id,
    consent_type: "business_gstin_verification",
    policy_version: "v1.0",
    consent_text: GSTIN_CONSENT_TEXT,
    metadata: { source: "business_onboarding" },
  });

  const provider = getGstinVerificationProvider();
  const result = await provider.verifyOrInitiate({
    userId: profile.id,
    gstin: parsed.data.gstin,
    legalBusinessName: parsed.data.legalBusinessName,
    tradeName: parsed.data.tradeName,
  });

  const now = new Date().toISOString();
  const { error } = await supabase.from("business_verifications").upsert(
    {
      user_id: profile.id,
      gstin: parsed.data.gstin,
      legal_business_name: parsed.data.legalBusinessName,
      trade_name: parsed.data.tradeName || null,
      state_code: result.stateCode,
      format_valid: result.formatValid,
      status: result.status,
      provider_name: result.providerName,
      is_demo: result.isDemo,
      provider_reference_id: result.providerReferenceId,
      provider_legal_name: result.providerLegalName,
      provider_trade_name: result.providerTradeName,
      provider_gst_status: result.providerGstStatus,
      failure_reason: result.failureReason,
      submitted_at: now,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    return { error: error.message };
  }

  if (result.status === "format_invalid") {
    return {
      error: result.message,
      data: {
        status: result.status,
        formatValid: false,
        isDemo: result.isDemo,
      },
    };
  }

  await supabase
    .from("business_profiles")
    .update({
      onboarding_step: Math.max(bp.onboarding_step ?? 1, 4),
    })
    .eq("user_id", profile.id);

  await supabase.from("notifications").insert({
    user_id: profile.id,
    title: "GSTIN Submitted for Verification",
    message: result.message,
    category: "verification",
    action_url: "/business/onboarding",
  });

  revalidatePath("/business");
  revalidatePath("/business/onboarding");
  revalidatePath("/admin");
  revalidatePath("/admin/verifications");

  return {
    success: result.message,
    nextStep: 4,
    data: {
      status: result.status,
      formatValid: result.formatValid,
      isDemo: result.isDemo,
      providerReferenceId: result.providerReferenceId,
    },
  };
}

export async function completeBusinessOnboardingAction(): Promise<BusinessOnboardingResult> {
  const profile = await requireRole(["business", "admin"]);
  const supabase = await createClient();

  const [{ data: bp }, { data: contact }, { data: gstin }] = await Promise.all([
    supabase
      .from("business_profiles")
      .select("id, brand_name, industry, description")
      .eq("user_id", profile.id)
      .maybeSingle(),
    supabase
      .from("business_contacts")
      .select("id")
      .eq("user_id", profile.id)
      .eq("is_primary", true)
      .maybeSingle(),
    supabase
      .from("business_verifications")
      .select("status, format_valid")
      .eq("user_id", profile.id)
      .maybeSingle(),
  ]);

  if (!bp || !bp.brand_name || !bp.industry || !bp.description) {
    return {
      error: "Please complete your Brand & Company Profile (Step 1) first.",
    };
  }

  if (!contact) {
    return {
      error: "Please save your Authorised Business Contact (Step 2) first.",
    };
  }

  if (
    !gstin ||
    gstin.status === "not_submitted" ||
    gstin.status === "format_invalid"
  ) {
    return {
      error:
        "Mandatory GSTIN submission with a valid format is required before completing business onboarding.",
    };
  }

  const { error } = await supabase
    .from("business_profiles")
    .update({
      onboarding_step: 4,
      onboarding_completed: true,
      onboarding_completed_at: new Date().toISOString(),
    })
    .eq("user_id", profile.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/business");
  revalidatePath("/business/onboarding");
  return {
    success: "Business onboarding completed! You can track GSTIN review status from your dashboard.",
  };
}
