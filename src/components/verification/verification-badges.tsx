import {
  CheckCircle2,
  CircleDashed,
  Info,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui";
import {
  CREATOR_BADGE_DEFINITIONS,
  type CreatorVerificationBadgeState,
} from "@/services/verification/types";

interface VerificationBadgesProps {
  badges: CreatorVerificationBadgeState;
  compact?: boolean;
}

export function VerificationBadges({
  badges,
  compact = false,
}: VerificationBadgesProps) {
  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {CREATOR_BADGE_DEFINITIONS.map((def) => {
          const active = badges[def.key];
          return (
            <Badge
              key={def.key}
              variant={
                active
                  ? def.key === "solonovaCreatorVerified"
                    ? "champagne"
                    : "success"
                  : "neutral"
              }
              title={def.explanation}
            >
              {def.label}
            </Badge>
          );
        })}
        {badges.isDemoVerification ? (
          <Badge variant="warning">Demo Mode</Badge>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {badges.isDemoVerification ? (
        <div className="flex items-start gap-2 rounded-lg border border-status-warning/30 bg-status-warning/5 px-3 py-2 text-xs text-ink-secondary">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-warning" />
          <span>
            Verification is currently running in{" "}
            <strong className="text-ink-primary">Demo Mode</strong> until an
            authorised live provider is connected. Demo reviews do not represent
            live Aadhaar or biometric verification.
          </span>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {CREATOR_BADGE_DEFINITIONS.map((def) => {
          const active = badges[def.key];
          const isMaster = def.key === "solonovaCreatorVerified";

          return (
            <div
              key={def.key}
              className="flex items-start gap-3 rounded-lg border border-border-default bg-white p-3.5"
            >
              {active ? (
                isMaster ? (
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-status-success" />
                )
              ) : (
                <CircleDashed className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-ink-primary">
                    {def.label}
                  </span>
                  <Badge
                    variant={
                      active ? (isMaster ? "champagne" : "success") : "neutral"
                    }
                  >
                    {active ? "Active" : "Pending"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {def.explanation}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
