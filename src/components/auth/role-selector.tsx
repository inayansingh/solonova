"use client";

import { useState } from "react";
import { Briefcase, Users } from "lucide-react";
import { selectInitialRoleAction } from "@/app/actions/auth";
import { Alert, Badge, Button, Card, CardContent } from "@/components/ui";

export function RoleSelector({
  suggestedRole,
}: {
  suggestedRole?: "business" | "creator";
}) {
  const [selected, setSelected] = useState<"business" | "creator">(
    suggestedRole ?? "business",
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setError(null);
    setLoading(true);
    const result = await selectInitialRoleAction(selected);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {error ? (
        <Alert variant="error" title="Could not save account type">
          {error}
        </Alert>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Card
          className={`cursor-pointer transition-colors ${
            selected === "business"
              ? "border-forest bg-forest-soft/50 ring-1 ring-forest"
              : "hover:bg-surface-hover"
          }`}
          onClick={() => setSelected("business")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-forest-soft text-forest">
                <Briefcase className="h-5 w-5" />
              </div>
              <Badge variant="forest">GSTIN Required</Badge>
            </div>
            <h2 className="mt-4 font-serif text-xl font-medium text-forest-deep">
              Business or Brand
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Verify your GSTIN, discover creators, compare bids and manage
              influencer campaigns.
            </p>
          </CardContent>
        </Card>

        <Card
          className={`cursor-pointer transition-colors ${
            selected === "creator"
              ? "border-champagne bg-champagne-soft/60 ring-1 ring-champagne"
              : "hover:bg-surface-hover"
          }`}
          onClick={() => setSelected("creator")}
        >
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-champagne-soft text-forest-deep">
                <Users className="h-5 w-5" />
              </div>
              <Badge variant="champagne">Identity Verified</Badge>
            </div>
            <h2 className="mt-4 font-serif text-xl font-medium text-forest-deep">
              Creator or Influencer
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              Complete verification, build a creator profile, review pricing
              guidance and apply to campaigns.
            </p>
          </CardContent>
        </Card>
      </div>

      <Alert variant="info">
        Freelancer / Marketing Professional accounts are supported in the
        database schema and will be enabled in a future stage. Admin roles can
        only be granted internally.
      </Alert>

      <Button onClick={handleConfirm} size="lg" isLoading={loading}>
        Continue as {selected === "business" ? "Business" : "Creator"}
      </Button>
    </div>
  );
}
