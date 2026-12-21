import { z } from "zod";

const optionalPositiveInt = z.preprocess(
  (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
  z
    .number()
    .int()
    .nonnegative("Must be 0 or greater")
    .nullable()
    .optional(),
);

const optionalPositiveFloat = z.preprocess(
  (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
  z
    .number()
    .nonnegative("Must be 0 or greater")
    .nullable()
    .optional(),
);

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

export const socialAccountSchema = z.object({
  platform: z.enum(["instagram", "youtube", "linkedin", "x", "other"]),
  username: z
    .string()
    .trim()
    .min(2, "Username / handle is required")
    .transform((v) => v.replace(/^@+/, "")),
  profileUrl: z
    .string()
    .trim()
    .refine(
      (val) => {
        try {
          const parsed = new URL(val);
          return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
          return false;
        }
      },
      { message: "Enter a valid http:// or https:// profile URL" },
    ),
});

export const socialMetricsSchema = z.object({
  platform: z.enum(["instagram", "youtube", "linkedin", "x", "other"]),
  dataSource: z.enum([
    "creator_submitted",
    "media_kit",
    "official_api",
    "authorised_third_party",
  ]),
  followersCount: optionalPositiveInt,
  avgReelViews: optionalPositiveInt,
  avgStoryViews: optionalPositiveInt,
  avgPostReach: optionalPositiveInt,
  avgLikes: optionalPositiveInt,
  avgComments: optionalPositiveInt,
  avgShares: optionalPositiveInt,
  avgSaves: optionalPositiveInt,
  engagementRate: optionalPositiveFloat,
  postsPerWeek: optionalPositiveFloat,
  topAudienceLocations: z.string().trim().max(300).optional().or(z.literal("")),
  audienceAgeSummary: z.string().trim().max(120).optional().or(z.literal("")),
  audienceGenderSummary: z
    .string()
    .trim()
    .max(120)
    .optional()
    .or(z.literal("")),
  evidenceUrl: optionalUrl.optional().or(z.literal("")),
});

export const collaborationEntrySchema = z.object({
  brandName: z.string().trim().min(2, "Brand name is required").max(120),
  campaignTitle: z
    .string()
    .trim()
    .min(2, "Campaign title is required")
    .max(160),
  deliverableType: z.string().trim().min(2).max(80),
  collaborationYear: z.preprocess(
    (val) => (val === "" || val === null || val === undefined ? null : Number(val)),
    z.number().int().min(2015).max(2030).nullable().optional(),
  ),
  outcomeSummary: z.string().trim().max(500).optional().or(z.literal("")),
  proofUrl: optionalUrl.optional().or(z.literal("")),
});
