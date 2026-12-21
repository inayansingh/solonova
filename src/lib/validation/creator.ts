import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http:// or https:// URL" },
  );

export const personalInfoSchema = z.object({
  fullName: z.string().trim().min(2, "Full legal name is required"),
  displayName: z.string().trim().min(2, "Public display name is required"),
  phone: z
    .string()
    .trim()
    .min(8, "Enter a valid mobile number")
    .max(20, "Mobile number is too long"),
  dateOfBirth: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  country: z.string().trim().min(2, "Country is required").default("India"),
  preferredLanguage: z
    .string()
    .trim()
    .min(2, "Preferred language is required")
    .default("English"),
});

export const creatorProfileInfoSchema = z.object({
  bio: z
    .string()
    .trim()
    .min(20, "Please write a brief bio (at least 20 characters)")
    .max(1000, "Bio must be under 1000 characters"),
  primaryCategory: z.string().trim().min(2, "Select a primary category"),
  mainNiche: z.string().trim().min(2, "Enter your main content niche"),
  primaryPlatforms: z
    .array(z.string().trim().min(1))
    .min(1, "Select at least one platform"),
});

export const socialDetailsSchema = z.object({
  instagramUsername: z
    .string()
    .trim()
    .min(2, "Instagram username is required")
    .transform((v) => v.replace(/^@+/, "")),
  instagramProfileUrl: z
    .string()
    .trim()
    .url("Enter a valid Instagram profile URL")
    .refine(
      (v) => v.toLowerCase().includes("instagram.com"),
      "URL must be an instagram.com profile link",
    ),
  contentLanguage: z.string().trim().min(2, "Content language is required"),
  primaryAudienceLocation: z
    .string()
    .trim()
    .min(2, "Primary audience location is required"),
  mediaKitUrl: optionalUrl.optional().or(z.literal("")),
  previousCollaborationsSummary: z
    .string()
    .trim()
    .max(1000, "Keep summary under 1000 characters")
    .optional()
    .or(z.literal("")),
});

export const verificationConsentSchema = z.object({
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Informed consent is required before starting verification.",
    }),
  }),
});

export const portfolioItemSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  itemType: z.enum([
    "reel",
    "post",
    "story",
    "video",
    "campaign",
    "media_kit",
    "other",
  ]),
  url: z.string().trim().url("Enter a valid http:// or https:// URL"),
  brandName: z.string().trim().max(100).optional().or(z.literal("")),
  description: z.string().trim().max(500).optional().or(z.literal("")),
});

export const adminReviewSchema = z.object({
  kind: z.enum(["identity", "liveness"]),
  recordId: z.string().uuid("Invalid verification record ID"),
  userId: z.string().uuid("Invalid user ID"),
  decision: z.enum(["verified", "failed", "manual_review_required"]),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const SUPPORTED_PLATFORMS = [
  "Instagram",
  "YouTube",
  "LinkedIn",
  "X",
] as const;

export const PORTFOLIO_ITEM_TYPES = [
  { value: "reel", label: "Instagram Reel" },
  { value: "post", label: "Static Post / Carousel" },
  { value: "story", label: "Story Sequence" },
  { value: "video", label: "YouTube / Long-form Video" },
  { value: "campaign", label: "Brand Campaign" },
  { value: "media_kit", label: "Media Kit" },
  { value: "other", label: "Other" },
] as const;
