"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import {
  completeBusinessOnboardingAction,
  saveBusinessContactAction,
  saveBusinessProfileAction,
  submitBusinessGstinAction,
} from "@/app/actions/business-onboarding";
import { evaluateGstinFormat, maskGstin } from "@/lib/validation/business";
import { GSTIN_STATUS_META } from "@/services/verification/types";
import type { GstinStatus } from "@/types/domain";

export interface BusinessOnboardingInitialData {
  initialStep: number;
  onboardingCompleted: boolean;
  profile: {
    brandName: string;
    industry: string;
    companySize: string;
    website: string;
    city: string;
    state: string;
    description: string;
  };
  contact: {
    contactName: string;
    designation: string;
    workEmail: string;
    phone: string;
  };
  gstinVerification: {
    gstin: string;
    legalBusinessName: string;
    tradeName: string;
    status: GstinStatus;
    formatValid: boolean;
    isDemo: boolean;
    providerReferenceId: string | null;
    failureReason: string | null;
    reviewNotes: string | null;
  };
}

const STEPS = [
  { number: 1, title: "Brand Profile" },
  { number: 2, title: "Authorised Contact" },
  { number: 3, title: "Mandatory GSTIN" },
  { number: 4, title: "Review & Complete" },
];

const INDUSTRY_OPTIONS = [
  "D2C & Consumer Goods",
  "Beauty & Personal Care",
  "Fashion & Apparel",
  "Food & Beverage",
  "Consumer Electronics & Tech",
  "Health, Fitness & Wellness",
  "Fintech & Financial Services",
  "EdTech & Learning",
  "Travel & Hospitality",
  "Media, Gaming & Entertainment",
  "B2B SaaS & Enterprise",
  "Other",
];

const COMPANY_SIZE_OPTIONS = [
  "1-10 employees",
  "11-50 employees",
  "51-200 employees",
  "201-500 employees",
  "500+ employees",
];

export function BusinessOnboardingWizard({
  initial,
}: {
  initial: BusinessOnboardingInitialData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState<number>(
    Math.min(Math.max(initial.initialStep, 1), 4),
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [completed, setCompleted] = useState(initial.onboardingCompleted);

  // Step 1: Brand Profile
  const [brandName, setBrandName] = useState(initial.profile.brandName);
  const [industry, setIndustry] = useState(initial.profile.industry);
  const [companySize, setCompanySize] = useState(initial.profile.companySize);
  const [website, setWebsite] = useState(initial.profile.website);
  const [city, setCity] = useState(initial.profile.city);
  const [stateName, setStateName] = useState(initial.profile.state);
  const [description, setDescription] = useState(initial.profile.description);

  // Step 2: Authorised Contact
  const [contactName, setContactName] = useState(initial.contact.contactName);
  const [designation, setDesignation] = useState(initial.contact.designation);
  const [workEmail, setWorkEmail] = useState(initial.contact.workEmail);
  const [phone, setPhone] = useState(initial.contact.phone);

  // Step 3: GSTIN
  const [gstin, setGstin] = useState(initial.gstinVerification.gstin);
  const [legalBusinessName, setLegalBusinessName] = useState(
    initial.gstinVerification.legalBusinessName,
  );
  const [tradeName, setTradeName] = useState(
    initial.gstinVerification.tradeName,
  );
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [gstinStatus, setGstinStatus] = useState<GstinStatus>(
    initial.gstinVerification.status,
  );
  const [gstinIsDemo, setGstinIsDemo] = useState(
    initial.gstinVerification.isDemo,
  );
  const [providerRef, setProviderRef] = useState<string | null>(
    initial.gstinVerification.providerReferenceId,
  );

  const liveFormat = gstin.trim()
    ? evaluateGstinFormat(gstin)
    : null;
  const statusMeta = GSTIN_STATUS_META[gstinStatus];

  function clearFeedback() {
    setError(null);
    setSuccess(null);
  }

  function handleStep1Submit(e: React.FormEvent) {
    e.preventDefault();
    clearFeedback();
    startTransition(async () => {
      const res = await saveBusinessProfileAction({
        brandName,
        industry,
        companySize,
        website,
        city,
        state: stateName,
        description,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSuccess(res.success ?? "Saved");
      if (res.nextStep) setStep(res.nextStep);
    });
  }

  function handleStep2Submit(e: React.FormEvent) {
    e.preventDefault();
    clearFeedback();
    startTransition(async () => {
      const res = await saveBusinessContactAction({
        contactName,
        designation,
        workEmail,
        phone,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
      setSuccess(res.success ?? "Saved");
      if (res.nextStep) setStep(res.nextStep);
    });
  }

  function handleStep3Submit(e: React.FormEvent) {
    e.preventDefault();
    clearFeedback();
    startTransition(async () => {
      const res = await submitBusinessGstinAction({
        gstin,
        legalBusinessName,
        tradeName,
        consentAccepted,
      });
      if (res.data?.status) {
        setGstinStatus(res.data.status as GstinStatus);
      }
      if (typeof res.data?.isDemo === "boolean") {
        setGstinIsDemo(res.data.isDemo);
      }
      if (typeof res.data?.providerReferenceId === "string") {
        setProviderRef(res.data.providerReferenceId);
      }
      if (res.error) {
        setError(res.error);
        return;
      }
      setSuccess(res.success ?? "GSTIN submitted");
      if (res.nextStep) setStep(res.nextStep);
    });
  }

  function handleComplete() {
    clearFeedback();
    startTransition(async () => {
      const res = await completeBusinessOnboardingAction();
      if (res.error) {
        setError(res.error);
        return;
      }
      setCompleted(true);
      setSuccess(res.success ?? "Onboarding completed");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STEPS.map((item) => {
              const isActive = item.number === step;
              const isDone = item.number < step || completed;
              return (
                <button
                  key={item.number}
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setStep(item.number);
                  }}
                  className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? "border-forest-600 bg-forest-50 text-forest-900"
                      : isDone
                        ? "border-forest-200 bg-cream-50 text-ink-primary"
                        : "border-sand-200 bg-white text-ink-muted hover:border-sand-300"
                  }`}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider">
                    Step {item.number}
                  </div>
                  <div className="mt-0.5 text-sm font-medium">{item.title}</div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {error ? (
        <Alert variant="error" title="Action Needed">
          {error}
        </Alert>
      ) : null}
      {success ? (
        <Alert variant="success" title="Saved">
          {success}
        </Alert>
      ) : null}

      {/* Step 1: Brand Profile */}
      {step === 1 ? (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Brand &amp; Company Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field htmlFor="brandName" label="Brand or Trading Name" required>
                  <Input
                    id="brandName"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g., Verdant Botanics"
                    required
                  />
                </Field>

                <Field htmlFor="industry" label="Industry" required>
                  <Select
                    id="industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    required
                  >
                    <option value="">Select industry</option>
                    {INDUSTRY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field htmlFor="companySize" label="Company Size" required>
                  <Select
                    id="companySize"
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    required
                  >
                    <option value="">Select company size</option>
                    {COMPANY_SIZE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field htmlFor="website" label="Official Website (Optional)">
                  <Input
                    id="website"
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://yourbrand.com"
                  />
                </Field>

                <Field htmlFor="city" label="City" required>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    required
                  />
                </Field>

                <Field htmlFor="state" label="State" required>
                  <Input
                    id="state"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="Karnataka"
                    required
                  />
                </Field>
              </div>

              <Field
                htmlFor="description"
                label="Brand Overview & Campaign Goals"
                hint="Briefly describe your products/services and what you look for in creator partnerships (20–1000 chars)."
                required
              >
                <Textarea
                  id="description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell creators about your brand, target audience, and typical campaign objectives..."
                  required
                />
              </Field>

              <div className="flex justify-end">
                <Button type="submit" isLoading={isPending}>
                  Save &amp; Continue
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 2: Authorised Contact */}
      {step === 2 ? (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Authorised Business Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant="info" className="mb-4" title="Restricted Access">
              Authorised contact details are stored separately from your public
              brand profile and are only visible to your account and SoloNova
              administrators.
            </Alert>
            <form onSubmit={handleStep2Submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field htmlFor="contactName" label="Authorised Contact Name" required>
                  <Input
                    id="contactName"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full name"
                    required
                  />
                </Field>

                <Field htmlFor="designation" label="Designation / Role" required>
                  <Input
                    id="designation"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g., Head of Growth, Brand Manager"
                    required
                  />
                </Field>

                <Field htmlFor="workEmail" label="Work Email" required>
                  <Input
                    id="workEmail"
                    type="email"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="name@company.com"
                    required
                  />
                </Field>

                <Field htmlFor="phone" label="Contact Phone" required>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    required
                  />
                </Field>
              </div>

              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    clearFeedback();
                    setStep(1);
                  }}
                >
                  Back
                </Button>
                <Button type="submit" isLoading={isPending}>
                  Save &amp; Continue
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 3: Mandatory GSTIN Verification */}
      {step === 3 ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Step 3: Mandatory GSTIN Verification</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                {gstinIsDemo ? (
                  <Badge variant="champagne">Demo Mode</Badge>
                ) : null}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert
              variant="warning"
              title="Format Check ≠ Authoritative GST Verification"
            >
              SoloNova validates your 15-character GSTIN syntax, state code, and
              check digit immediately. However, format validation alone does not
              confirm active GSTN registration. In Demo Mode, valid-format
              submissions move to <strong>Pending Verification</strong> for
              admin review until an authorised GSTIN API provider is connected.
            </Alert>

            {initial.gstinVerification.failureReason ? (
              <Alert variant="error" title="Previous Review / Format Note">
                {initial.gstinVerification.failureReason}
              </Alert>
            ) : null}

            <form onSubmit={handleStep3Submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  htmlFor="gstin"
                  label="15-Character GSTIN"
                  hint="Example format: 27AAACP1234A1Z5"
                  required
                >
                  <Input
                    id="gstin"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    maxLength={15}
                    placeholder="27AAACP1234A1Z5"
                    className="font-mono uppercase"
                    disabled={gstinStatus === "verified"}
                    required
                  />
                </Field>

                <Field
                  htmlFor="legalBusinessName"
                  label="Legal Business Name (as per GST)"
                  required
                >
                  <Input
                    id="legalBusinessName"
                    value={legalBusinessName}
                    onChange={(e) => setLegalBusinessName(e.target.value)}
                    placeholder="Legal entity name"
                    disabled={gstinStatus === "verified"}
                    required
                  />
                </Field>

                <Field htmlFor="tradeName" label="Trade Name (Optional)">
                  <Input
                    id="tradeName"
                    value={tradeName}
                    onChange={(e) => setTradeName(e.target.value)}
                    placeholder="Registered trade name if different"
                    disabled={gstinStatus === "verified"}
                  />
                </Field>
              </div>

              {liveFormat ? (
                <div
                  className={`rounded-lg border px-4 py-3 text-sm ${
                    liveFormat.isValid
                      ? "border-forest-200 bg-forest-50 text-forest-900"
                      : "border-amber-200 bg-amber-50 text-amber-900"
                  }`}
                >
                  {liveFormat.isValid ? (
                    <span>
                      Format &amp; checksum valid (State Code{" "}
                      <strong>{liveFormat.stateCode}</strong> —{" "}
                      {liveFormat.stateName}). Ready to submit for verification.
                    </span>
                  ) : (
                    <span>{liveFormat.errorMessage}</span>
                  )}
                </div>
              ) : null}

              {gstinStatus !== "verified" ? (
                <label className="flex items-start gap-3 rounded-lg border border-sand-200 bg-cream-50 p-3.5 text-sm text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-sand-300 text-forest-700"
                    required
                  />
                  <span>
                    I confirm I am authorised to submit this business&apos;s
                    GSTIN and consent to format validation and verification
                    lookup (or Demo Mode review) by SoloNova.
                  </span>
                </label>
              ) : null}

              <div className="flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    clearFeedback();
                    setStep(2);
                  }}
                >
                  Back
                </Button>
                {gstinStatus === "verified" ? (
                  <Button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setStep(4);
                    }}
                  >
                    Continue to Review
                  </Button>
                ) : (
                  <Button type="submit" isLoading={isPending}>
                    Submit GSTIN for Verification
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      {/* Step 4: Review & Complete */}
      {step === 4 ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Step 4: Review &amp; Onboarding Status</CardTitle>
              <Badge variant={completed ? "success" : "warning"}>
                {completed ? "Onboarding Complete" : "Ready to Complete"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-sand-200 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Brand Profile
                </div>
                <div className="mt-1 font-medium text-ink-primary">
                  {brandName || "Not set"}
                </div>
                <div className="mt-1 text-xs text-ink-secondary">
                  {industry || "No industry"} · {city || "—"}, {stateName || "—"}
                </div>
              </div>

              <div className="rounded-lg border border-sand-200 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Authorised Contact
                </div>
                <div className="mt-1 font-medium text-ink-primary">
                  {contactName || "Not set"}
                </div>
                <div className="mt-1 text-xs text-ink-secondary">
                  {designation || "—"} · {workEmail || "—"}
                </div>
              </div>

              <div className="rounded-lg border border-sand-200 p-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  GSTIN Verification
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                  {gstinIsDemo ? (
                    <Badge variant="champagne">Demo</Badge>
                  ) : null}
                </div>
                <div className="mt-1.5 font-mono text-xs text-ink-secondary">
                  {maskGstin(gstin)}
                </div>
                {providerRef ? (
                  <div className="mt-1 text-[11px] text-ink-muted">
                    Ref: {providerRef}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  clearFeedback();
                  setStep(3);
                }}
              >
                Back to GSTIN
              </Button>
              <div className="flex items-center gap-3">
                <LinkButton href="/business" variant="outline">
                  Go to Dashboard
                </LinkButton>
                {!completed ? (
                    <Button
                      type="button"
                      onClick={handleComplete}
                      isLoading={isPending}
                    >
                      Complete Business Onboarding
                    </Button>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
