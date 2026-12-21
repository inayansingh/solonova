"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import {
  addPortfolioItemAction,
  completeCreatorOnboardingAction,
  deletePortfolioItemAction,
  initiateIdentityVerificationAction,
  initiateLivenessVerificationAction,
  saveCreatorProfileInfoAction,
  savePersonalInfoAction,
  saveSocialDetailsAction,
  setOnboardingStepAction,
} from "@/app/actions/creator-onboarding";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  LinkButton,
  Select,
  Textarea,
} from "@/components/ui";
import { VerificationBadges } from "@/components/verification/verification-badges";
import {
  PORTFOLIO_ITEM_TYPES,
  SUPPORTED_PLATFORMS,
} from "@/lib/validation/creator";
import { VERIFICATION_STATUS_META } from "@/services/verification/types";
import type { VerificationStatus } from "@/types/domain";

export interface OnboardingCategory {
  slug: string;
  name: string;
}

export interface OnboardingPortfolioItem {
  id: string;
  title: string;
  item_type: string;
  url: string;
  brand_name: string | null;
  description: string | null;
}

export interface OnboardingInitialData {
  user: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    state: string;
    country: string;
    preferredLanguage: string;
  };
  profile: {
    displayName: string;
    bio: string;
    primaryCategory: string;
    mainNiche: string;
    primaryPlatforms: string[];
    contentLanguage: string;
    primaryAudienceLocation: string;
    mediaKitUrl: string;
    previousCollaborationsSummary: string;
    onboardingStep: number;
    onboardingCompleted: boolean;
  };
  instagram: {
    username: string;
    profileUrl: string;
    connectionStatus: string;
    metricsConnected: boolean;
  };
  identity: {
    status: VerificationStatus;
    isDemo: boolean;
    providerName: string;
    providerReferenceId: string | null;
    dateOfBirth: string;
    failureReason: string | null;
    reviewNotes: string | null;
    submittedAt: string | null;
  };
  liveness: {
    status: VerificationStatus;
    isDemo: boolean;
    providerName: string;
    providerReferenceId: string | null;
    failureReason: string | null;
    reviewNotes: string | null;
    submittedAt: string | null;
  };
  portfolio: OnboardingPortfolioItem[];
  categories: OnboardingCategory[];
}

const STEPS = [
  { number: 1, title: "Personal Info" },
  { number: 2, title: "Creator Profile" },
  { number: 3, title: "Social Details" },
  { number: 4, title: "Identity Check" },
  { number: 5, title: "Face / Liveness" },
  { number: 6, title: "Portfolio" },
  { number: 7, title: "Final Review" },
] as const;

export function CreatorOnboardingWizard({
  initialData,
}: {
  initialData: OnboardingInitialData;
}) {
  const router = useRouter();
  const [step, setStep] = React.useState<number>(
    Math.max(1, Math.min(7, initialData.profile.onboardingStep || 1)),
  );
  const [saving, setSaving] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Step 1 state
  const [personal, setPersonal] = React.useState({
    fullName: initialData.user.fullName,
    displayName: initialData.profile.displayName,
    phone: initialData.user.phone,
    dateOfBirth: initialData.identity.dateOfBirth,
    city: initialData.user.city,
    state: initialData.user.state,
    country: initialData.user.country || "India",
    preferredLanguage: initialData.user.preferredLanguage || "English",
  });

  // Step 2 state
  const [creatorProfile, setCreatorProfile] = React.useState({
    bio: initialData.profile.bio,
    primaryCategory: initialData.profile.primaryCategory,
    mainNiche: initialData.profile.mainNiche,
    primaryPlatforms:
      initialData.profile.primaryPlatforms.length > 0
        ? initialData.profile.primaryPlatforms
        : ["Instagram"],
  });

  // Step 3 state
  const [social, setSocial] = React.useState({
    instagramUsername: initialData.instagram.username,
    instagramProfileUrl: initialData.instagram.profileUrl,
    contentLanguage: initialData.profile.contentLanguage || "English",
    primaryAudienceLocation:
      initialData.profile.primaryAudienceLocation || "",
    mediaKitUrl: initialData.profile.mediaKitUrl || "",
    previousCollaborationsSummary:
      initialData.profile.previousCollaborationsSummary || "",
  });

  // Step 4 & 5 consent state
  const [identityConsent, setIdentityConsent] = React.useState(false);
  const [livenessConsent, setLivenessConsent] = React.useState(false);
  const [identityState, setIdentityState] = React.useState(initialData.identity);
  const [livenessState, setLivenessState] = React.useState(initialData.liveness);

  // Step 6 portfolio state
  const [portfolioItems, setPortfolioItems] = React.useState<
    OnboardingPortfolioItem[]
  >(initialData.portfolio);
  const [newItem, setNewItem] = React.useState({
    title: "",
    itemType: "reel" as
      | "reel"
      | "post"
      | "story"
      | "video"
      | "campaign"
      | "media_kit"
      | "other",
    url: "",
    brandName: "",
    description: "",
  });

  const [completed, setCompleted] = React.useState(
    initialData.profile.onboardingCompleted,
  );

  function goToStep(target: number) {
    setFeedback(null);
    setStep(target);
    void setOnboardingStepAction(target);
  }

  function togglePlatform(platform: string) {
    setCreatorProfile((prev) => {
      const exists = prev.primaryPlatforms.includes(platform);
      if (exists) {
        return {
          ...prev,
          primaryPlatforms: prev.primaryPlatforms.filter((p) => p !== platform),
        };
      }
      return {
        ...prev,
        primaryPlatforms: [...prev.primaryPlatforms, platform],
      };
    });
  }

  async function handleSaveStep1(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await savePersonalInfoAction(personal);
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Saved." });
    if (res.nextStep) setStep(res.nextStep);
    router.refresh();
  }

  async function handleSaveStep2(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await saveCreatorProfileInfoAction(creatorProfile);
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Saved." });
    if (res.nextStep) setStep(res.nextStep);
    router.refresh();
  }

  async function handleSaveStep3(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await saveSocialDetailsAction(social);
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setFeedback({ type: "success", text: res.success ?? "Saved." });
    if (res.nextStep) setStep(res.nextStep);
    router.refresh();
  }

  async function handleInitiateIdentity() {
    setSaving(true);
    setFeedback(null);
    const res = await initiateIdentityVerificationAction({
      consentAccepted: identityConsent,
    });
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setIdentityState((prev) => ({
      ...prev,
      status: (res.data?.status as VerificationStatus) ?? "pending",
      isDemo: Boolean(res.data?.isDemo ?? true),
      providerReferenceId:
        typeof res.data?.providerReferenceId === "string"
          ? res.data.providerReferenceId
          : prev.providerReferenceId,
      submittedAt: new Date().toISOString(),
    }));
    setFeedback({
      type: "success",
      text: res.success ?? "Identity verification initiated.",
    });
    router.refresh();
  }

  async function handleInitiateLiveness() {
    setSaving(true);
    setFeedback(null);
    const res = await initiateLivenessVerificationAction({
      consentAccepted: livenessConsent,
    });
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setLivenessState((prev) => ({
      ...prev,
      status: (res.data?.status as VerificationStatus) ?? "pending",
      isDemo: Boolean(res.data?.isDemo ?? true),
      providerReferenceId:
        typeof res.data?.providerReferenceId === "string"
          ? res.data.providerReferenceId
          : prev.providerReferenceId,
      submittedAt: new Date().toISOString(),
    }));
    setFeedback({
      type: "success",
      text: res.success ?? "Liveness verification initiated.",
    });
    router.refresh();
  }

  async function handleAddPortfolio(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await addPortfolioItemAction(newItem);
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setPortfolioItems((prev) => [
      ...prev,
      {
        id: `temp-${Date.now()}`,
        title: newItem.title,
        item_type: newItem.itemType,
        url: newItem.url,
        brand_name: newItem.brandName || null,
        description: newItem.description || null,
      },
    ]);
    setNewItem({
      title: "",
      itemType: "reel",
      url: "",
      brandName: "",
      description: "",
    });
    setFeedback({ type: "success", text: "Portfolio item added." });
    router.refresh();
  }

  async function handleDeletePortfolio(itemId: string) {
    if (itemId.startsWith("temp-")) {
      setPortfolioItems((prev) => prev.filter((item) => item.id !== itemId));
      return;
    }
    setSaving(true);
    const res = await deletePortfolioItemAction(itemId);
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setPortfolioItems((prev) => prev.filter((item) => item.id !== itemId));
    router.refresh();
  }

  async function handleComplete() {
    setSaving(true);
    setFeedback(null);
    const res = await completeCreatorOnboardingAction();
    setSaving(false);
    if (res.error) {
      setFeedback({ type: "error", text: res.error });
      return;
    }
    setCompleted(true);
    setFeedback({
      type: "success",
      text: res.success ?? "Onboarding completed.",
    });
    router.refresh();
  }

  const identityMeta = VERIFICATION_STATUS_META[identityState.status];
  const livenessMeta = VERIFICATION_STATUS_META[livenessState.status];

  const badgeState = {
    identityVerified: identityState.status === "verified",
    livenessVerified: livenessState.status === "verified",
    instagramConnected: Boolean(social.instagramUsername),
    metricsConnected: initialData.instagram.metricsConnected,
    solonovaCreatorVerified:
      identityState.status === "verified" &&
      livenessState.status === "verified" &&
      Boolean(social.instagramUsername),
    isDemoVerification: identityState.isDemo || livenessState.isDemo,
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Progress Bar & Step Pills */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-ink-primary">
              Step {step} of {STEPS.length}: {STEPS[step - 1]?.title}
            </span>
            <span className="text-xs text-ink-secondary">
              {Math.round((step / STEPS.length) * 100)}% progress • Auto-saved
              per step
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-forest transition-all duration-300"
              style={{ width: `${(step / STEPS.length) * 100}%` }}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {STEPS.map((s) => {
              const active = s.number === step;
              const done = s.number < step || completed;
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => goToStep(s.number)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-forest bg-forest text-white"
                      : done
                        ? "border-forest/30 bg-surface-hover text-forest"
                        : "border-border-default bg-white text-ink-secondary hover:bg-surface-hover"
                  }`}
                >
                  <span>{s.number}.</span>
                  <span>{s.title}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {feedback ? (
        <Alert variant={feedback.type === "error" ? "error" : "success"}>
          {feedback.text}
        </Alert>
      ) : null}

      {/* Step 1: Personal Information */}
      {step === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle>1. Personal Information</CardTitle>
            <p className="text-sm text-ink-secondary">
              Your legal name is stored privately for verification only. Brands
              will only see your public display name.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveStep1} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full Legal Name" htmlFor="onb-full-name" required>
                  <Input
                    id="onb-full-name"
                    value={personal.fullName}
                    onChange={(e) =>
                      setPersonal({ ...personal, fullName: e.target.value })
                    }
                    placeholder="As per government ID"
                    required
                  />
                </Field>
                <Field
                  label="Public Display Name"
                  htmlFor="onb-display-name"
                  required
                >
                  <Input
                    id="onb-display-name"
                    value={personal.displayName}
                    onChange={(e) =>
                      setPersonal({ ...personal, displayName: e.target.value })
                    }
                    placeholder="Name shown to businesses"
                    required
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Mobile Number" htmlFor="onb-phone" required>
                  <Input
                    id="onb-phone"
                    value={personal.phone}
                    onChange={(e) =>
                      setPersonal({ ...personal, phone: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                    required
                  />
                </Field>
                <Field
                  label="Date of Birth (Optional)"
                  htmlFor="onb-dob"
                  hint="Only stored privately if required by verification."
                >
                  <Input
                    id="onb-dob"
                    type="date"
                    value={personal.dateOfBirth}
                    onChange={(e) =>
                      setPersonal({ ...personal, dateOfBirth: e.target.value })
                    }
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="City" htmlFor="onb-city" required>
                  <Input
                    id="onb-city"
                    value={personal.city}
                    onChange={(e) =>
                      setPersonal({ ...personal, city: e.target.value })
                    }
                    required
                  />
                </Field>
                <Field label="State" htmlFor="onb-state" required>
                  <Input
                    id="onb-state"
                    value={personal.state}
                    onChange={(e) =>
                      setPersonal({ ...personal, state: e.target.value })
                    }
                    required
                  />
                </Field>
                <Field label="Country" htmlFor="onb-country" required>
                  <Input
                    id="onb-country"
                    value={personal.country}
                    onChange={(e) =>
                      setPersonal({ ...personal, country: e.target.value })
                    }
                    required
                  />
                </Field>
              </div>

              <Field
                label="Preferred Language"
                htmlFor="onb-language"
                required
              >
                <Input
                  id="onb-language"
                  value={personal.preferredLanguage}
                  onChange={(e) =>
                    setPersonal({
                      ...personal,
                      preferredLanguage: e.target.value,
                    })
                  }
                  placeholder="English, Hindi, Punjabi, etc."
                  required
                />
              </Field>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save & Continue"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 2: Public Creator Profile */}
      {step === 2 ? (
        <Card>
          <CardHeader>
            <CardTitle>2. Public Creator Profile</CardTitle>
            <p className="text-sm text-ink-secondary">
              Help businesses understand your content style, niche, and
              platforms.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveStep2} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Primary Creator Category"
                  htmlFor="onb-category"
                  required
                >
                  <Select
                    id="onb-category"
                    value={creatorProfile.primaryCategory}
                    onChange={(e) =>
                      setCreatorProfile({
                        ...creatorProfile,
                        primaryCategory: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="">Select category</option>
                    {initialData.categories.map((cat) => (
                      <option key={cat.slug} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Main Content Niche" htmlFor="onb-niche" required>
                  <Input
                    id="onb-niche"
                    value={creatorProfile.mainNiche}
                    onChange={(e) =>
                      setCreatorProfile({
                        ...creatorProfile,
                        mainNiche: e.target.value,
                      })
                    }
                    placeholder="e.g. Budget travel, skincare routines, street food"
                    required
                  />
                </Field>
              </div>

              <Field
                label="Primary Social Platforms"
                htmlFor="onb-platforms"
                required
              >
                <div id="onb-platforms" className="flex flex-wrap gap-2 pt-1">
                  {SUPPORTED_PLATFORMS.map((platform) => {
                    const selected =
                      creatorProfile.primaryPlatforms.includes(platform);
                    return (
                      <button
                        key={platform}
                        type="button"
                        onClick={() => togglePlatform(platform)}
                        className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                          selected
                            ? "border-forest bg-forest text-white"
                            : "border-border-default bg-white text-ink-secondary hover:bg-surface-hover"
                        }`}
                      >
                        {platform}
                      </button>
                    );
                  })}
                </div>
              </Field>

              <Field
                label="Creator Biography"
                htmlFor="onb-bio"
                required
                hint="Describe your voice, audience, and what brands you enjoy collaborating with."
              >
                <Textarea
                  id="onb-bio"
                  rows={4}
                  value={creatorProfile.bio}
                  onChange={(e) =>
                    setCreatorProfile({
                      ...creatorProfile,
                      bio: e.target.value,
                    })
                  }
                  placeholder="Share a concise professional bio..."
                  required
                />
              </Field>

              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => goToStep(1)}
                >
                  Back
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save & Continue"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 3: Social Media Details */}
      {step === 3 ? (
        <Card>
          <CardHeader>
            <CardTitle>3. Instagram &amp; Social Media Details</CardTitle>
            <p className="text-sm text-ink-secondary">
              Submitted profiles are clearly labelled as creator-submitted until
              official API metrics are connected in Phase 6.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveStep3} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Instagram Username"
                  htmlFor="onb-ig-username"
                  required
                >
                  <Input
                    id="onb-ig-username"
                    value={social.instagramUsername}
                    onChange={(e) =>
                      setSocial({
                        ...social,
                        instagramUsername: e.target.value,
                      })
                    }
                    placeholder="@yourhandle"
                    required
                  />
                </Field>
                <Field
                  label="Instagram Profile URL"
                  htmlFor="onb-ig-url"
                  required
                >
                  <Input
                    id="onb-ig-url"
                    type="url"
                    value={social.instagramProfileUrl}
                    onChange={(e) =>
                      setSocial({
                        ...social,
                        instagramProfileUrl: e.target.value,
                      })
                    }
                    placeholder="https://www.instagram.com/yourhandle/"
                    required
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Content Language"
                  htmlFor="onb-content-lang"
                  required
                >
                  <Input
                    id="onb-content-lang"
                    value={social.contentLanguage}
                    onChange={(e) =>
                      setSocial({ ...social, contentLanguage: e.target.value })
                    }
                    required
                  />
                </Field>
                <Field
                  label="Primary Audience Location"
                  htmlFor="onb-audience-loc"
                  required
                >
                  <Input
                    id="onb-audience-loc"
                    value={social.primaryAudienceLocation}
                    onChange={(e) =>
                      setSocial({
                        ...social,
                        primaryAudienceLocation: e.target.value,
                      })
                    }
                    placeholder="e.g. Delhi NCR, Mumbai, Pan-India"
                    required
                  />
                </Field>
              </div>

              <Field
                label="Media Kit URL (Optional)"
                htmlFor="onb-media-kit"
                hint="Link to your PDF or Drive media kit if available."
              >
                <Input
                  id="onb-media-kit"
                  type="url"
                  value={social.mediaKitUrl}
                  onChange={(e) =>
                    setSocial({ ...social, mediaKitUrl: e.target.value })
                  }
                  placeholder="https://..."
                />
              </Field>

              <Field
                label="Previous Brand Collaborations (Optional)"
                htmlFor="onb-prev-collabs"
              >
                <Textarea
                  id="onb-prev-collabs"
                  rows={3}
                  value={social.previousCollaborationsSummary}
                  onChange={(e) =>
                    setSocial({
                      ...social,
                      previousCollaborationsSummary: e.target.value,
                    })
                  }
                  placeholder="Briefly mention past collaborations or campaign types."
                />
              </Field>

              <div className="flex flex-wrap justify-between gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => goToStep(2)}
                >
                  Back
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save & Continue"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 4: Identity Verification */}
      {step === 4 ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>4. Identity Verification</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={identityMeta.variant}>
                  {identityMeta.label}
                </Badge>
                {identityState.isDemo ? (
                  <Badge variant="warning">Demo Mode</Badge>
                ) : null}
              </div>
            </div>
            <p className="text-sm text-ink-secondary">
              Provider-independent identity verification workflow designed for
              authorised Aadhaar-based verification partners.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="warning" title="Demo Mode Active — Compliance Notice">
              No live Aadhaar verification provider is connected yet. SoloNova
              never collects raw Aadhaar biometrics, biometric templates, or
              presents simulated workflows as live Aadhaar authentication.
              Initiating verification creates a <strong>Demo Mode</strong>{" "}
              request marked <code>Pending</code> for admin review testing.
            </Alert>

            <div className="rounded-lg border border-border-default bg-surface-secondary p-4 text-sm">
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-ink-muted">Current Status:</span>{" "}
                  <strong className="text-ink-primary">
                    {identityMeta.label}
                  </strong>
                </div>
                <div>
                  <span className="text-ink-muted">Reference ID:</span>{" "}
                  <code className="text-xs text-ink-primary">
                    {identityState.providerReferenceId ?? "Not initiated"}
                  </code>
                </div>
              </div>
              {identityState.failureReason ? (
                <p className="mt-2 text-xs text-status-error">
                  Reason: {identityState.failureReason}
                </p>
              ) : null}
              {identityState.reviewNotes ? (
                <p className="mt-2 text-xs text-ink-secondary">
                  Review Notes: {identityState.reviewNotes}
                </p>
              ) : null}
            </div>

            {identityState.status !== "verified" ? (
              <div className="space-y-4">
                <label className="flex items-start gap-2.5 text-sm text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={identityConsent}
                    onChange={(e) => setIdentityConsent(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-border-default text-forest focus:ring-forest"
                  />
                  <span>
                    I provide informed consent to initiate identity verification
                    through an authorised provider (or Demo Mode while live
                    credentials are pending). I understand identity verification
                    does not guarantee follower authenticity.
                  </span>
                </label>

                <Button
                  type="button"
                  onClick={handleInitiateIdentity}
                  disabled={saving || !identityConsent}
                >
                  {saving
                    ? "Initiating..."
                    : identityState.status === "not_started"
                      ? "Start Identity Verification (Demo Mode)"
                      : "Retry / Re-submit Identity Request"}
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-status-success">
                <CheckCircle2 className="h-4 w-4" />
                Identity verification recorded as verified.
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-2 border-t border-border-default pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(3)}
              >
                Back
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => goToStep(5)}
              >
                Continue to Face / Liveness
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 5: Face & Liveness Verification */}
      {step === 5 ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>5. Face &amp; Liveness Verification</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={livenessMeta.variant}>
                  {livenessMeta.label}
                </Badge>
                {livenessState.isDemo ? (
                  <Badge variant="warning">Demo Mode</Badge>
                ) : null}
              </div>
            </div>
            <p className="text-sm text-ink-secondary">
              Kept completely separate from identity verification to establish
              applicant presence through an authorised provider.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="info" title="Separate Liveness Workflow (Demo Mode)">
              No live biometric/liveness provider is currently connected.
              Submitting creates a clearly labelled <strong>Demo Mode</strong>{" "}
              liveness request that remains <code>Pending</code> until reviewed.
            </Alert>

            <div className="rounded-lg border border-border-default bg-surface-secondary p-4 text-sm">
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <span className="text-ink-muted">Current Status:</span>{" "}
                  <strong className="text-ink-primary">
                    {livenessMeta.label}
                  </strong>
                </div>
                <div>
                  <span className="text-ink-muted">Reference ID:</span>{" "}
                  <code className="text-xs text-ink-primary">
                    {livenessState.providerReferenceId ?? "Not initiated"}
                  </code>
                </div>
              </div>
              {livenessState.failureReason ? (
                <p className="mt-2 text-xs text-status-error">
                  Reason: {livenessState.failureReason}
                </p>
              ) : null}
              {livenessState.reviewNotes ? (
                <p className="mt-2 text-xs text-ink-secondary">
                  Review Notes: {livenessState.reviewNotes}
                </p>
              ) : null}
            </div>

            {livenessState.status !== "verified" ? (
              <div className="space-y-4">
                <label className="flex items-start gap-2.5 text-sm text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={livenessConsent}
                    onChange={(e) => setLivenessConsent(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-border-default text-forest focus:ring-forest"
                  />
                  <span>
                    I provide informed consent to initiate a separate face and
                    liveness check through an authorised provider (or Demo Mode
                    during development).
                  </span>
                </label>

                <Button
                  type="button"
                  onClick={handleInitiateLiveness}
                  disabled={saving || !livenessConsent}
                >
                  {saving
                    ? "Initiating..."
                    : livenessState.status === "not_started"
                      ? "Start Liveness Check (Demo Mode)"
                      : "Retry / Re-submit Liveness Request"}
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-status-success">
                <CheckCircle2 className="h-4 w-4" />
                Face / liveness verification recorded as verified.
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-2 border-t border-border-default pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(4)}
              >
                Back
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => goToStep(6)}
              >
                Continue to Portfolio
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 6: Portfolio */}
      {step === 6 ? (
        <Card>
          <CardHeader>
            <CardTitle>6. Portfolio &amp; Work Samples</CardTitle>
            <p className="text-sm text-ink-secondary">
              Add links to Reels, videos, posts, campaigns, or media kits that
              represent your work.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <form
              onSubmit={handleAddPortfolio}
              className="space-y-4 rounded-lg border border-border-default bg-surface-secondary p-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title" htmlFor="onb-port-title" required>
                  <Input
                    id="onb-port-title"
                    value={newItem.title}
                    onChange={(e) =>
                      setNewItem({ ...newItem, title: e.target.value })
                    }
                    placeholder="e.g. Summer Skincare Launch Reel"
                    required
                  />
                </Field>
                <Field label="Content Type" htmlFor="onb-port-type" required>
                  <Select
                    id="onb-port-type"
                    value={newItem.itemType}
                    onChange={(e) =>
                      setNewItem({
                        ...newItem,
                        itemType: e.target.value as typeof newItem.itemType,
                      })
                    }
                  >
                    {PORTFOLIO_ITEM_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="URL" htmlFor="onb-port-url" required>
                  <Input
                    id="onb-port-url"
                    type="url"
                    value={newItem.url}
                    onChange={(e) =>
                      setNewItem({ ...newItem, url: e.target.value })
                    }
                    placeholder="https://..."
                    required
                  />
                </Field>
                <Field
                  label="Brand Name (Optional)"
                  htmlFor="onb-port-brand"
                >
                  <Input
                    id="onb-port-brand"
                    value={newItem.brandName}
                    onChange={(e) =>
                      setNewItem({ ...newItem, brandName: e.target.value })
                    }
                    placeholder="e.g. Local Cafe / Brand"
                  />
                </Field>
              </div>
              <Field
                label="Short Description (Optional)"
                htmlFor="onb-port-desc"
              >
                <Input
                  id="onb-port-desc"
                  value={newItem.description}
                  onChange={(e) =>
                    setNewItem({ ...newItem, description: e.target.value })
                  }
                  placeholder="Brief context about the deliverable."
                />
              </Field>
              <Button type="submit" size="sm" disabled={saving}>
                <Plus className="mr-1.5 h-4 w-4" />
                Add Portfolio Item
              </Button>
            </form>

            {portfolioItems.length === 0 ? (
              <p className="text-sm text-ink-muted">
                No portfolio items added yet. You can add them now or later.
              </p>
            ) : (
              <div className="space-y-3">
                {portfolioItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-border-default bg-white p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-ink-primary">
                          {item.title}
                        </span>
                        <Badge variant="neutral">{item.item_type}</Badge>
                        {item.brand_name ? (
                          <span className="text-xs text-ink-muted">
                            for {item.brand_name}
                          </span>
                        ) : null}
                      </div>
                      {item.description ? (
                        <p className="mt-1 text-xs text-ink-secondary">
                          {item.description}
                        </p>
                      ) : null}
                      <Link
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-xs text-forest hover:underline"
                      >
                        Open link <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeletePortfolio(item.id)}
                      disabled={saving}
                    >
                      <Trash2 className="h-4 w-4 text-status-error" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-2 border-t border-border-default pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(5)}
              >
                Back
              </Button>
              <Button type="button" onClick={() => goToStep(7)}>
                Continue to Final Review
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 7: Final Review */}
      {step === 7 ? (
        <Card>
          <CardHeader>
            <CardTitle>7. Final Review &amp; Verification Summary</CardTitle>
            <p className="text-sm text-ink-secondary">
              Review your public profile details and separate verification badge
              statuses before completing onboarding.
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 rounded-lg border border-border-default bg-surface-secondary p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-ink-muted">Public Display Name</p>
                <p className="font-medium text-ink-primary">
                  {personal.displayName || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Category &amp; Niche</p>
                <p className="font-medium text-ink-primary">
                  {creatorProfile.primaryCategory || "—"}
                  {creatorProfile.mainNiche
                    ? ` • ${creatorProfile.mainNiche}`
                    : ""}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Location</p>
                <p className="font-medium text-ink-primary">
                  {[personal.city, personal.state, personal.country]
                    .filter(Boolean)
                    .join(", ") || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Instagram Handle</p>
                <p className="font-medium text-ink-primary">
                  {social.instagramUsername
                    ? `@${social.instagramUsername}`
                    : "Not submitted"}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Portfolio Items</p>
                <p className="font-medium text-ink-primary">
                  {portfolioItems.length} saved
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Data Attribution</p>
                <p className="font-medium text-ink-primary">
                  Creator-submitted profile details
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold text-ink-primary">
                Separate Verification Badges
              </h3>
              <VerificationBadges badges={badgeState} />
            </div>

            {!badgeState.identityVerified || !badgeState.livenessVerified ? (
              <div className="flex items-start gap-2 rounded-lg border border-border-default bg-white p-3.5 text-xs text-ink-secondary">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  You can finish onboarding now while identity or liveness
                  verification remains <strong>Pending</strong>. Your badges
                  will update automatically once reviewed or verified by an
                  authorised provider.
                </span>
              </div>
            ) : null}

            <div className="flex flex-wrap justify-between gap-2 border-t border-border-default pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(6)}
              >
                Back
              </Button>
              <div className="flex flex-wrap gap-2">
                {completed ? (
                  <LinkButton href="/creator" variant="secondary">
                    Go to Creator Dashboard
                  </LinkButton>
                ) : null}
                <Button
                  type="button"
                  onClick={handleComplete}
                  disabled={saving}
                >
                  {saving
                    ? "Completing..."
                    : completed
                      ? "Save & Re-confirm Onboarding"
                      : "Complete Onboarding"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
