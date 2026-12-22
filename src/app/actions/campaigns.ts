"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/supabase/auth";
import {
  campaignApplicationSchema,
  campaignFormSchema,
  proposalReviewSchema,
} from "@/lib/validation/campaign";

export interface CampaignActionResult {
  error?: string;
  success?: string;
  campaignId?: string;
  collaborationId?: string;
}

export async function createCampaignAction(
  rawInput: z.input<typeof campaignFormSchema>,
): Promise<CampaignActionResult> {
  const business = await requireRole(["business", "admin"]);
  const parsed = campaignFormSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid campaign data" };
  }

  const supabase = await createClient();
  const data = parsed.data;
  const status = data.publishNow ? "published" : "draft";

  const { data: created, error } = await supabase
    .from("campaigns")
    .insert({
      business_user_id: business.id,
      title: data.title,
      brand_name: data.brandName,
      description: data.description,
      objective: data.objective,
      industry: data.industry,
      target_audience: data.targetAudience,
      preferred_category: data.preferredCategory || "",
      preferred_niche: data.preferredNiche || "",
      preferred_location: data.preferredLocation || "",
      required_platform: data.requiredPlatform,
      deliverable_type: data.deliverableType,
      creators_required: data.creatorsRequired,
      start_date: data.startDate || null,
      end_date: data.endDate || null,
      application_deadline: data.applicationDeadline || null,
      submission_deadline: data.submissionDeadline || null,
      usage_rights: data.usageRights,
      exclusivity: data.exclusivity,
      revision_rounds: data.revisionRounds,
      budget_min: data.budgetMin,
      budget_max: data.budgetMax,
      additional_instructions: data.additionalInstructions || null,
      status,
      published_at: data.publishNow ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  await supabase.from("campaign_deliverables").insert({
    campaign_id: created.id,
    deliverable_type: data.deliverableType,
    quantity: 1,
    usage_rights: data.usageRights,
  });

  revalidatePath("/campaigns");
  revalidatePath("/business");
  return {
    success: data.publishNow
      ? "Campaign published to the SoloNova Marketplace."
      : "Campaign saved as draft.",
    campaignId: created.id,
  };
}

export async function updateCampaignStatusAction(
  campaignId: string,
  nextStatus: "published" | "closed",
): Promise<CampaignActionResult> {
  const business = await requireRole(["business", "admin"]);
  const supabase = await createClient();

  const updateData: Record<string, string | null> = { status: nextStatus };
  if (nextStatus === "published") {
    updateData.published_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("campaigns")
    .update(updateData)
    .eq("id", campaignId)
    .eq("business_user_id", business.id);

  if (error) return { error: error.message };

  revalidatePath("/campaigns");
  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath("/business");
  return {
    success:
      nextStatus === "published"
        ? "Campaign is now live."
        : "Campaign closed to new applications.",
  };
}

export async function submitCampaignApplicationAction(
  rawInput: z.input<typeof campaignApplicationSchema>,
): Promise<CampaignActionResult> {
  const creator = await requireRole(["creator", "admin"]);
  const parsed = campaignApplicationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid application data",
    };
  }

  const supabase = await createClient();
  const data = parsed.data;

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id, title, business_user_id, status")
    .eq("id", data.campaignId)
    .maybeSingle();

  if (!campaign || campaign.status !== "published") {
    return { error: "This campaign is not accepting applications." };
  }

  const { data: existingApp } = await supabase
    .from("campaign_applications")
    .select("id")
    .eq("campaign_id", data.campaignId)
    .eq("creator_user_id", creator.id)
    .maybeSingle();

  if (existingApp) {
    return { error: "You have already submitted an application for this campaign." };
  }

  const { data: application, error: appErr } = await supabase
    .from("campaign_applications")
    .insert({
      campaign_id: data.campaignId,
      creator_user_id: creator.id,
      status: "submitted",
    })
    .select("id")
    .single();

  if (appErr) return { error: appErr.message };

  const links = (data.portfolioLinks ?? "")
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const { error: propErr } = await supabase.from("creator_proposals").insert({
    application_id: application.id,
    campaign_id: data.campaignId,
    creator_user_id: creator.id,
    pitch_summary: data.pitchSummary,
    suggested_approach: data.suggestedApproach,
    proposed_deliverables: data.proposedDeliverables,
    bid_amount: data.bidAmount,
    currency: "INR",
    estimated_timeline_days: data.estimatedTimelineDays,
    portfolio_links: links,
    additional_notes: data.additionalNotes || null,
  });

  if (propErr) return { error: propErr.message };

  await supabase.from("notifications").insert({
    user_id: campaign.business_user_id,
    title: "New Campaign Application",
    message: `A creator submitted a proposal (₹${data.bidAmount.toLocaleString("en-IN")}) for "${campaign.title}".`,
    category: "campaign",
    action_url: `/campaigns/${campaign.id}`,
  });

  revalidatePath(`/campaigns/${data.campaignId}`);
  revalidatePath("/campaigns");
  revalidatePath("/creator");
  revalidatePath("/business");

  return { success: "Application and proposal submitted!" };
}

export async function reviewProposalAction(
  rawInput: z.input<typeof proposalReviewSchema>,
): Promise<CampaignActionResult> {
  const business = await requireRole(["business", "admin"]);
  const parsed = proposalReviewSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review input" };
  }

  const supabase = await createClient();
  const { applicationId, campaignId, decision, feedback } = parsed.data;

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("id, title, business_user_id, deliverable_type, submission_deadline")
    .eq("id", campaignId)
    .maybeSingle();

  if (!campaign || (campaign.business_user_id !== business.id && business.role !== "admin")) {
    return { error: "Only the campaign owner can review proposals." };
  }

  const { data: appRow } = await supabase
    .from("campaign_applications")
    .select("id, creator_user_id")
    .eq("id", applicationId)
    .eq("campaign_id", campaignId)
    .maybeSingle();

  if (!appRow) return { error: "Application not found." };

  const { error: updateErr } = await supabase
    .from("campaign_applications")
    .update({ status: decision })
    .eq("id", applicationId);

  if (updateErr) return { error: updateErr.message };

  const { data: proposal } = await supabase
    .from("creator_proposals")
    .select("id, bid_amount, proposed_deliverables")
    .eq("application_id", applicationId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (feedback && proposal?.id) {
    await supabase
      .from("creator_proposals")
      .update({ business_feedback: feedback })
      .eq("id", proposal.id);
  }

  let collaborationId: string | undefined;

  if (decision === "accepted" && proposal) {
    const { data: existingCollab } = await supabase
      .from("campaign_collaborations")
      .select("id")
      .eq("application_id", applicationId)
      .maybeSingle();

    if (existingCollab) {
      collaborationId = existingCollab.id;
    } else {
      const { data: collab, error: collabErr } = await supabase
        .from("campaign_collaborations")
        .insert({
          campaign_id: campaignId,
          application_id: applicationId,
          business_user_id: campaign.business_user_id,
          creator_user_id: appRow.creator_user_id,
          agreed_deliverables: proposal.proposed_deliverables,
          agreed_price: proposal.bid_amount,
          currency: "INR",
          submission_deadline: campaign.submission_deadline || null,
          status: "active",
        })
        .select("id")
        .single();

      if (collabErr) return { error: collabErr.message };
      collaborationId = collab.id;

      await supabase.from("pricing_history").insert({
        creator_user_id: appRow.creator_user_id,
        business_user_id: campaign.business_user_id,
        deliverable_type: campaign.deliverable_type,
        agreed_amount: proposal.bid_amount,
        currency: "INR",
        source_type: "accepted_proposal",
        campaign_id: campaignId,
      });
    }
  }

  const labelMap: Record<typeof decision, string> = {
    shortlisted: "shortlisted",
    clarification_requested: "marked for clarification",
    accepted: "accepted — collaboration workspace created",
    rejected: "not selected",
  };

  await supabase.from("notifications").insert({
    user_id: appRow.creator_user_id,
    title: `Campaign Update: ${campaign.title}`,
    message: `Your proposal was ${labelMap[decision]}${feedback ? `. Note: ${feedback}` : "."}`,
    category: "campaign",
    action_url: collaborationId
      ? `/collaborations/${collaborationId}`
      : `/campaigns/${campaignId}`,
  });

  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath("/campaigns");
  revalidatePath("/business");
  revalidatePath("/creator");

  return {
    success: `Proposal ${labelMap[decision]}.`,
    collaborationId,
  };
}
