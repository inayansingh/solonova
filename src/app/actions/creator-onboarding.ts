"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import {
  creatorProfileInfoSchema,
  personalInfoSchema,
  portfolioItemSchema,
  socialDetailsSchema,
  verificationConsentSchema,
} from "@/lib/validation/creator";
import {
  getIdentityVerificationProvider,
  getLivenessVerificationProvider,
} from "@/services/verification";

export interface OnboardingActionResult {
  error?: string;
  success?: string;
  nextStep?: number;
  data?: Record<string, unknown>;
}

const IDENTITY_CONSENT_TEXT =
  "I give informed consent to initiate SoloNova identity verification through an authorised verification provider (or Demo Mode when no live provider is configured). I understand SoloNova does not capture or store raw Aadhaar biometrics.";

const LIVENESS_CONSENT_TEXT =
  "I give informed consent to initiate a separate face and liveness verification check through an authorised provider (or Demo Mode when no live provider is configured).";

async function ensureCreatorProfile(userId: string) {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("creator_profiles")
    .select("id, onboarding_step")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) return existing;

  const { data: created, error } = await supabase
    .from("creator_profiles")
    .insert({ user_id: userId, onboarding_step: 1 })
    .select("id, onboarding_step")
    .single();

  if (error) {
    throw new Error(error.message);
  }
  return created;
}

export async function savePersonalInfoAction(input: {
  fullName: string;
  displayName: string;
  phone: string;
  dateOfBirth?: string;
  city: string;
  state: string;
  country: string;
  preferredLanguage: string;
}): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = personalInfoSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    fullName,
    displayName,
    phone,
    dateOfBirth,
    city,
    state,
    country,
    preferredLanguage,
  } = parsed.data;

  const { error: userError } = await supabase
    .from("users")
    .update({
      full_name: fullName,
      phone,
      city,
      state,
      country,
      preferred_language: preferredLanguage,
    })
    .eq("id", profile.id);

  if (userError) {
    return { error: userError.message };
  }

  const { error: cpError } = await supabase.from("creator_profiles").upsert(
    {
      user_id: profile.id,
      display_name: displayName,
      city,
      state,
      country,
      onboarding_step: 2,
    },
    { onConflict: "user_id" },
  );

  if (cpError) {
    return { error: cpError.message };
  }

  // Keep legal name & DOB strictly in private identity_verifications table.
  const { data: existingIdentity } = await supabase
    .from("identity_verifications")
    .select("id, status")
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!existingIdentity) {
    await supabase.from("identity_verifications").insert({
      user_id: profile.id,
      legal_name_for_verification: fullName,
      date_of_birth: dateOfBirth || null,
      status: "not_started",
      is_demo: true,
    });
  } else if (existingIdentity.status !== "verified") {
    await supabase
      .from("identity_verifications")
      .update({
        legal_name_for_verification: fullName,
        date_of_birth: dateOfBirth || null,
      })
      .eq("id", existingIdentity.id);
  }

  revalidatePath("/creator/onboarding");
  revalidatePath("/creator");
  return {
    success: "Personal information saved securely.",
    nextStep: 2,
  };
}

export async function saveCreatorProfileInfoAction(input: {
  bio: string;
  primaryCategory: string;
  mainNiche: string;
  primaryPlatforms: string[];
}): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = creatorProfileInfoSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("creator_profiles").upsert(
    {
      user_id: profile.id,
      bio: parsed.data.bio,
      primary_category: parsed.data.primaryCategory,
      main_niche: parsed.data.mainNiche,
      primary_platforms: parsed.data.primaryPlatforms,
      onboarding_step: 3,
    },
    { onConflict: "user_id" },
  );

  if (error) return { error: error.message };

  revalidatePath("/creator/onboarding");
  revalidatePath("/creator");
  return { success: "Creator profile details saved.", nextStep: 3 };
}

export async function saveSocialDetailsAction(input: {
  instagramUsername: string;
  instagramProfileUrl: string;
  contentLanguage: string;
  primaryAudienceLocation: string;
  mediaKitUrl?: string;
  previousCollaborationsSummary?: string;
}): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = socialDetailsSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  let cp: { id: string };
  try {
    cp = await ensureCreatorProfile(profile.id);
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Could not save profile.",
    };
  }

  const { error: cpError } = await supabase
    .from("creator_profiles")
    .update({
      content_language: parsed.data.contentLanguage,
      primary_audience_location: parsed.data.primaryAudienceLocation,
      media_kit_url: parsed.data.mediaKitUrl || null,
      previous_collaborations_summary:
        parsed.data.previousCollaborationsSummary || null,
      onboarding_step: 4,
    })
    .eq("id", cp.id);

  if (cpError) return { error: cpError.message };

  const { error: socialError } = await supabase
    .from("creator_social_accounts")
    .upsert(
      {
        creator_profile_id: cp.id,
        user_id: profile.id,
        platform: "instagram",
        username: parsed.data.instagramUsername,
        profile_url: parsed.data.instagramProfileUrl,
        connection_status: "submitted",
        data_source: "creator_submitted",
      },
      { onConflict: "user_id,platform" },
    );

  if (socialError) return { error: socialError.message };

  revalidatePath("/creator/onboarding");
  revalidatePath("/creator");
  return { success: "Instagram and social details saved.", nextStep: 4 };
}

export async function initiateIdentityVerificationAction(input: {
  consentAccepted: boolean;
}): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = verificationConsentSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Consent required" };
  }

  const supabase = await createClient();
  const provider = getIdentityVerificationProvider();

  const { data: consentRow, error: consentError } = await supabase
    .from("consent_records")
    .insert({
      user_id: profile.id,
      consent_type: "identity_verification",
      policy_version: "v1.0",
      consent_text: IDENTITY_CONSENT_TEXT,
      metadata: {
        provider: provider.name,
        is_demo: provider.isDemo,
      },
    })
    .select("id")
    .single();

  if (consentError) return { error: consentError.message };

  const session = await provider.createSession({
    userId: profile.id,
    legalName: profile.fullName || undefined,
  });

  const { error } = await supabase.from("identity_verifications").upsert(
    {
      user_id: profile.id,
      provider_name: session.providerName,
      is_demo: session.isDemo,
      provider_reference_id: session.providerReferenceId,
      status: session.status,
      consent_record_id: consentRow.id,
      failure_reason: null,
      submitted_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) return { error: error.message };

  await supabase
    .from("creator_profiles")
    .update({ onboarding_step: 5 })
    .eq("user_id", profile.id);

  revalidatePath("/creator/onboarding");
  revalidatePath("/creator");
  revalidatePath("/admin/verifications");

  return {
    success: session.message,
    data: {
      providerReferenceId: session.providerReferenceId,
      status: session.status,
      isDemo: session.isDemo,
    },
  };
}

export async function initiateLivenessVerificationAction(input: {
  consentAccepted: boolean;
}): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = verificationConsentSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Consent required" };
  }

  const supabase = await createClient();
  const provider = getLivenessVerificationProvider();

  const { data: consentRow, error: consentError } = await supabase
    .from("consent_records")
    .insert({
      user_id: profile.id,
      consent_type: "liveness_verification",
      policy_version: "v1.0",
      consent_text: LIVENESS_CONSENT_TEXT,
      metadata: {
        provider: provider.name,
        is_demo: provider.isDemo,
      },
    })
    .select("id")
    .single();

  if (consentError) return { error: consentError.message };

  const session = await provider.createSession({ userId: profile.id });

  const { error } = await supabase.from("liveness_verifications").upsert(
    {
      user_id: profile.id,
      provider_name: session.providerName,
      is_demo: session.isDemo,
      provider_reference_id: session.providerReferenceId,
      status: session.status,
      consent_record_id: consentRow.id,
      failure_reason: null,
      submitted_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) return { error: error.message };

  await supabase
    .from("creator_profiles")
    .update({ onboarding_step: 6 })
    .eq("user_id", profile.id);

  revalidatePath("/creator/onboarding");
  revalidatePath("/creator");
  revalidatePath("/admin/verifications");

  return {
    success: session.message,
    data: {
      providerReferenceId: session.providerReferenceId,
      status: session.status,
      isDemo: session.isDemo,
    },
  };
}

export async function addPortfolioItemAction(input: {
  title: string;
  itemType: "reel" | "post" | "story" | "video" | "campaign" | "media_kit" | "other";
  url: string;
  brandName?: string;
  description?: string;
}): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const parsed = portfolioItemSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid portfolio item" };
  }

  const supabase = await createClient();
  let cp: { id: string };
  try {
    cp = await ensureCreatorProfile(profile.id);
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Could not load profile.",
    };
  }

  const { error } = await supabase.from("creator_portfolios").insert({
    creator_profile_id: cp.id,
    user_id: profile.id,
    title: parsed.data.title,
    item_type: parsed.data.itemType,
    url: parsed.data.url,
    brand_name: parsed.data.brandName || null,
    description: parsed.data.description || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/creator/onboarding");
  revalidatePath("/creator");
  return { success: "Portfolio item added." };
}

export async function deletePortfolioItemAction(
  itemId: string,
): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("creator_portfolios")
    .delete()
    .eq("id", itemId)
    .eq("user_id", profile.id);

  if (error) return { error: error.message };

  revalidatePath("/creator/onboarding");
  revalidatePath("/creator");
  return { success: "Portfolio item removed." };
}

export async function setOnboardingStepAction(
  step: number,
): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const safeStep = Math.max(1, Math.min(7, Math.round(step)));
  const supabase = await createClient();

  const { error } = await supabase
    .from("creator_profiles")
    .upsert(
      { user_id: profile.id, onboarding_step: safeStep },
      { onConflict: "user_id" },
    );

  if (error) return { error: error.message };
  revalidatePath("/creator/onboarding");
  return { nextStep: safeStep };
}

export async function completeCreatorOnboardingAction(): Promise<OnboardingActionResult> {
  const profile = await requireRole(["creator", "admin"]);
  const supabase = await createClient();

  const { data: cp } = await supabase
    .from("creator_profiles")
    .select("display_name, primary_category, main_niche")
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!cp?.display_name || !cp?.primary_category || !cp?.main_niche) {
    return {
      error:
        "Please complete your personal info and creator profile details before finishing onboarding.",
    };
  }

  const now = new Date().toISOString();
  const [{ error: cpError }, { error: userError }] = await Promise.all([
    supabase
      .from("creator_profiles")
      .update({
        onboarding_step: 7,
        onboarding_completed: true,
        onboarding_completed_at: now,
      })
      .eq("user_id", profile.id),
    supabase
      .from("users")
      .update({ onboarding_completed: true })
      .eq("id", profile.id),
  ]);

  if (cpError) return { error: cpError.message };
  if (userError) return { error: userError.message };

  revalidatePath("/creator/onboarding");
  revalidatePath("/creator");
  return {
    success: "Creator onboarding completed. Your profile is now saved.",
  };
}
