import { z } from "zod";

export const campaignFormSchema = z
  .object({
    title: z.string().trim().min(4, "Campaign title is required").max(160),
    brandName: z.string().trim().min(2, "Brand name is required").max(120),
    description: z
      .string()
      .trim()
      .min(25, "Describe your campaign brief (at least 25 characters)")
      .max(3000),
    objective: z.string().trim().min(2, "Select a campaign objective"),
    industry: z.string().trim().min(2, "Industry is required"),
    targetAudience: z
      .string()
      .trim()
      .min(4, "Describe your target audience")
      .max(300),
    preferredCategory: z.string().trim().optional().or(z.literal("")),
    preferredNiche: z.string().trim().optional().or(z.literal("")),
    preferredLocation: z.string().trim().optional().or(z.literal("")),
    requiredPlatform: z.enum([
      "instagram",
      "youtube",
      "linkedin",
      "x",
      "multi_platform",
    ]),
    deliverableType: z.string().trim().min(2, "Select primary deliverable"),
    creatorsRequired: z.coerce.number().int().min(1).max(100),
    startDate: z.string().trim().optional().or(z.literal("")),
    endDate: z.string().trim().optional().or(z.literal("")),
    applicationDeadline: z.string().trim().optional().or(z.literal("")),
    submissionDeadline: z.string().trim().optional().or(z.literal("")),
    usageRights: z.enum([
      "organic_only",
      "30_days",
      "90_days",
      "6_months",
      "12_months_perpetual",
    ]),
    exclusivity: z.enum(["none", "30_days", "60_days", "90_days"]),
    revisionRounds: z.coerce.number().int().min(0).max(10),
    budgetMin: z.coerce.number().int().min(0),
    budgetMax: z.coerce.number().int().min(0),
    additionalInstructions: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .or(z.literal("")),
    publishNow: z.boolean().default(false),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: "Maximum budget must be greater than or equal to minimum budget",
    path: ["budgetMax"],
  });

export const campaignApplicationSchema = z.object({
  campaignId: z.string().uuid(),
  pitchSummary: z
    .string()
    .trim()
    .min(20, "Provide a short proposal pitch (at least 20 characters)")
    .max(1500),
  suggestedApproach: z
    .string()
    .trim()
    .min(20, "Describe your suggested campaign approach (at least 20 chars)")
    .max(2000),
  proposedDeliverables: z
    .string()
    .trim()
    .min(4, "Specify your proposed deliverables")
    .max(500),
  bidAmount: z.coerce.number().int().min(500, "Enter a valid bid amount (INR)"),
  estimatedTimelineDays: z.coerce.number().int().min(1).max(180),
  portfolioLinks: z.string().trim().max(1000).optional().or(z.literal("")),
  additionalNotes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const proposalReviewSchema = z.object({
  applicationId: z.string().uuid(),
  campaignId: z.string().uuid(),
  decision: z.enum([
    "shortlisted",
    "clarification_requested",
    "accepted",
    "rejected",
  ]),
  feedback: z.string().trim().max(1000).optional().or(z.literal("")),
});
