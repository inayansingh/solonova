export type SocialDataSource =
  | "creator_submitted"
  | "media_kit"
  | "official_api"
  | "authorised_third_party";

export interface SocialDataProviderStatus {
  providerName: string;
  isConfigured: boolean;
  supportsDirectSync: boolean;
  dataSource: SocialDataSource;
  statusMessage: string;
}

export const DATA_SOURCE_LABELS: Record<
  SocialDataSource,
  { label: string; badgeVariant: "neutral" | "forest" | "champagne" | "success" }
> = {
  official_api: {
    label: "Official Platform API",
    badgeVariant: "success",
  },
  authorised_third_party: {
    label: "Authorised Data Provider",
    badgeVariant: "forest",
  },
  media_kit: {
    label: "Creator Media Kit",
    badgeVariant: "champagne",
  },
  creator_submitted: {
    label: "Creator-Submitted Analytics",
    badgeVariant: "neutral",
  },
};

export function getSocialDataProviderStatus(): SocialDataProviderStatus {
  const hasMetaCreds = Boolean(
    process.env.META_APP_ID && process.env.META_APP_SECRET,
  );

  if (hasMetaCreds) {
    return {
      providerName: "meta_graph_api",
      isConfigured: true,
      supportsDirectSync: true,
      dataSource: "official_api",
      statusMessage:
        "Meta Graph API credentials are configured for creator-authorised OAuth metrics sync.",
    };
  }

  return {
    providerName: "manual_submission",
    isConfigured: false,
    supportsDirectSync: false,
    dataSource: "creator_submitted",
    statusMessage:
      "Meta Official API credentials are not yet configured. Creators can submit verified analytics screenshots, media kits, and self-reported metrics with explicit source attribution.",
  };
}
