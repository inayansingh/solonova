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
} from "@/components/ui";
import {
  adminProcessPayoutAction,
  adminUpdateCommissionConfigAction,
} from "@/app/actions/payments";
import type { CommissionConfig } from "@/services/payments/commission-engine";

export interface AdminPaymentOrderRow {
  id: string;
  gross_amount_inr: number;
  platform_commission_inr: number;
  business_total_inr: number;
  creator_net_inr: number;
  status: string;
  provider_order_id: string | null;
  invoice_number: string | null;
  created_at: string;
}

export interface AdminPayoutRow {
  id: string;
  creator_user_id: string;
  amount_inr: number;
  destination_type: string;
  destination_masked: string;
  status: string;
  provider_payout_id: string | null;
  created_at: string;
}

export function AdminPaymentsManager({
  config,
  orders,
  payouts,
  gatewayConfigured,
  gatewayMessage,
}: {
  config: CommissionConfig;
  orders: AdminPaymentOrderRow[];
  payouts: AdminPayoutRow[];
  gatewayConfigured: boolean;
  gatewayMessage: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [businessFeePct, setBusinessFeePct] = useState(String(config.businessFeePct));
  const [creatorCommissionPct, setCreatorCommissionPct] = useState(
    String(config.creatorCommissionPct),
  );
  const [fixedPlatformFeeInr, setFixedPlatformFeeInr] = useState(
    String(config.fixedPlatformFeeInr),
  );
  const [minPayoutInr, setMinPayoutInr] = useState(String(config.minPayoutInr));
  const [gstRatePct, setGstRatePct] = useState(String(config.gstRatePct));
  const [tdsRatePct, setTdsRatePct] = useState(String(config.tdsRatePct));
  const [isLiveApproved, setIsLiveApproved] = useState(config.isLivePaymentsApproved);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  function handleSaveConfig() {
    setFeedback(null);
    startTransition(async () => {
      const res = await adminUpdateCommissionConfigAction({
        businessFeePct: Number(businessFeePct),
        creatorCommissionPct: Number(creatorCommissionPct),
        fixedPlatformFeeInr: Number(fixedPlatformFeeInr),
        minPayoutInr: Number(minPayoutInr),
        gstRatePct: Number(gstRatePct),
        tdsRatePct: Number(tdsRatePct),
        isLivePaymentsApproved: isLiveApproved,
      });
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error ?? "Failed to update commission config." });
        return;
      }
      setFeedback({ ok: true, text: "Commission & payment policy saved and audited." });
      router.refresh();
    });
  }

  function handlePayoutStatus(payoutId: string, status: "processing" | "settled" | "rejected") {
    setFeedback(null);
    startTransition(async () => {
      const res = await adminProcessPayoutAction({ payoutId, status });
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error ?? "Could not update payout." });
        return;
      }
      setFeedback({ ok: true, text: `Payout marked as ${status}.` });
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <Alert variant={gatewayConfigured ? "info" : "warning"} title="Payment Gateway Status">
        {gatewayMessage}
      </Alert>

      {feedback ? (
        <Alert variant={feedback.ok ? "success" : "error"} title={feedback.ok ? "Updated" : "Error"}>
          {feedback.text}
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">Configurable Commission & Fee Engine</CardTitle>
            <Badge variant={isLiveApproved ? "success" : "warning"}>
              {isLiveApproved ? "Owner Approved" : "Awaiting Owner Approval"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Business Fee (%)" htmlFor="cfg-biz-fee">
              <Input
                id="cfg-biz-fee"
                type="number"
                step="0.5"
                value={businessFeePct}
                onChange={(e) => setBusinessFeePct(e.target.value)}
              />
            </Field>
            <Field label="Creator Commission (%)" htmlFor="cfg-creator-fee">
              <Input
                id="cfg-creator-fee"
                type="number"
                step="0.5"
                value={creatorCommissionPct}
                onChange={(e) => setCreatorCommissionPct(e.target.value)}
              />
            </Field>
            <Field label="Fixed Platform Fee (₹)" htmlFor="cfg-fixed-fee">
              <Input
                id="cfg-fixed-fee"
                type="number"
                value={fixedPlatformFeeInr}
                onChange={(e) => setFixedPlatformFeeInr(e.target.value)}
              />
            </Field>
            <Field label="Minimum Payout (₹)" htmlFor="cfg-min-payout">
              <Input
                id="cfg-min-payout"
                type="number"
                value={minPayoutInr}
                onChange={(e) => setMinPayoutInr(e.target.value)}
              />
            </Field>
            <Field label="GST on Platform Fee (%)" htmlFor="cfg-gst">
              <Input
                id="cfg-gst"
                type="number"
                step="0.5"
                value={gstRatePct}
                onChange={(e) => setGstRatePct(e.target.value)}
              />
            </Field>
            <Field label="TDS Deduction (%)" htmlFor="cfg-tds">
              <Input
                id="cfg-tds"
                type="number"
                step="0.5"
                value={tdsRatePct}
                onChange={(e) => setTdsRatePct(e.target.value)}
              />
            </Field>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink-primary">
            <input
              type="checkbox"
              checked={isLiveApproved}
              onChange={(e) => setIsLiveApproved(e.target.checked)}
            />
            Owner approved commercial rates & live payment initiation
          </label>

          <Button size="sm" disabled={isPending} onClick={handleSaveConfig}>
            {isPending ? "Saving..." : "Save Commission Configuration"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Creator Payout Requests ({payouts.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {payouts.length === 0 ? (
            <p className="text-sm text-ink-secondary">No payout requests submitted yet.</p>
          ) : (
            payouts.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle p-3 text-sm"
              >
                <div>
                  <div className="font-medium text-ink-primary">
                    ₹{p.amount_inr.toLocaleString("en-IN")} · {p.destination_type.toUpperCase()} ({p.destination_masked})
                  </div>
                  <div className="text-xs text-ink-muted">
                    {new Date(p.created_at).toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={p.status === "settled" ? "success" : "warning"}>{p.status}</Badge>
                  {p.status === "requested" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handlePayoutStatus(p.id, "processing")}
                    >
                      Mark Processing
                    </Button>
                  ) : null}
                  {p.status === "requested" || p.status === "processing" ? (
                    <>
                      <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => handlePayoutStatus(p.id, "settled")}
                      >
                        Mark Settled
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={isPending}
                        onClick={() => handlePayoutStatus(p.id, "rejected")}
                      >
                        Reject
                      </Button>
                    </>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment Orders Ledger ({orders.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-sm text-ink-secondary">No payment orders recorded yet.</p>
          ) : (
            orders.map((o) => (
              <div
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle p-3 text-sm"
              >
                <div>
                  <div className="font-medium text-ink-primary">
                    Gross ₹{o.gross_amount_inr.toLocaleString("en-IN")} · Commission ₹{o.platform_commission_inr.toLocaleString("en-IN")} · Net Creator ₹{o.creator_net_inr.toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs text-ink-muted">
                    {o.invoice_number ?? o.provider_order_id ?? o.id.slice(0, 8)} · {new Date(o.created_at).toLocaleString("en-IN")}
                  </div>
                </div>
                <Badge variant={o.status === "paid" ? "success" : "warning"}>{o.status}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
