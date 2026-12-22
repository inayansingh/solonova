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
  Select,
} from "@/components/ui";
import { requestCreatorPayoutAction } from "@/app/actions/payments";

export interface CreatorOrderRow {
  id: string;
  collaboration_id: string;
  gross_amount_inr: number;
  creator_deduction_inr: number;
  tds_amount_inr: number;
  creator_net_inr: number;
  status: string;
  invoice_number: string | null;
  paid_at: string | null;
  created_at: string;
  deliverable_status: string;
  campaign_title: string;
  payout_status: string | null;
}

export function CreatorEarningsPanel({
  orders,
  minPayoutInr,
  creatorCommissionPct,
}: {
  orders: CreatorOrderRow[];
  minPayoutInr: number;
  creatorCommissionPct: number;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [destinationType, setDestinationType] = useState<"upi" | "bank_transfer">("upi");
  const [destinationMasked, setDestinationMasked] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const totalNetEarned = orders
    .filter((o) => o.status === "paid")
    .reduce((sum, o) => sum + o.creator_net_inr, 0);
  const settledTotal = orders
    .filter((o) => o.payout_status === "settled")
    .reduce((sum, o) => sum + o.creator_net_inr, 0);

  function handleRequestPayout(orderId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await requestCreatorPayoutAction({
        paymentOrderId: orderId,
        destinationType,
        destinationMasked,
      });
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error ?? "Unable to request payout." });
        return;
      }
      setFeedback({ ok: true, text: "Payout request submitted for admin settlement." });
      setSelectedOrderId(null);
      setDestinationMasked("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-ink-secondary">Confirmed Net Earnings</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold text-ink-primary">
            ₹{totalNetEarned.toLocaleString("en-IN")}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-ink-secondary">Settled Payouts</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold text-forest">
            ₹{settledTotal.toLocaleString("en-IN")}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-ink-secondary">Commission & Minimum</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-ink-secondary">
            <div>Platform deduction: <strong>{creatorCommissionPct}%</strong></div>
            <div>Min payout: <strong>₹{minPayoutInr.toLocaleString("en-IN")}</strong></div>
          </CardContent>
        </Card>
      </div>

      {feedback ? (
        <Alert variant={feedback.ok ? "success" : "error"} title={feedback.ok ? "Payout Requested" : "Payout Error"}>
          {feedback.text}
        </Alert>
      ) : null}

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink-secondary">
            No funded campaign orders yet. Once a business funds your collaboration, your gross compensation, platform commission, and net payout eligibility will appear here.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isEligible =
              order.status === "paid" &&
              ["approved", "published", "completed"].includes(order.deliverable_status) &&
              order.creator_net_inr >= minPayoutInr &&
              !order.payout_status;

            return (
              <Card key={order.id}>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle className="text-base">{order.campaign_title}</CardTitle>
                    <p className="text-xs text-ink-muted">
                      Order {order.invoice_number ?? order.id.slice(0, 8)} · Deliverable: {order.deliverable_status}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={order.status === "paid" ? "success" : "warning"}>
                      Payment: {order.status}
                    </Badge>
                    {order.payout_status ? (
                      <Badge variant={order.payout_status === "settled" ? "success" : "champagne"}>
                        Payout: {order.payout_status}
                      </Badge>
                    ) : null}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-ink-secondary">
                  <div className="grid gap-2 sm:grid-cols-4">
                    <div>Gross: <strong className="text-ink-primary">₹{order.gross_amount_inr.toLocaleString("en-IN")}</strong></div>
                    <div>Commission: <strong className="text-ink-primary">-₹{order.creator_deduction_inr.toLocaleString("en-IN")}</strong></div>
                    <div>TDS: <strong className="text-ink-primary">-₹{order.tds_amount_inr.toLocaleString("en-IN")}</strong></div>
                    <div>Net Payout: <strong className="text-forest">₹{order.creator_net_inr.toLocaleString("en-IN")}</strong></div>
                  </div>

                  {isEligible ? (
                    selectedOrderId === order.id ? (
                      <div className="mt-3 space-y-3 rounded-lg border border-border-subtle p-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <Field label="Payout Method" htmlFor={`method-${order.id}`}>
                            <Select
                              id={`method-${order.id}`}
                              value={destinationType}
                              onChange={(e) => setDestinationType(e.target.value as "upi" | "bank_transfer")}
                            >
                              <option value="upi">UPI ID (Masked)</option>
                              <option value="bank_transfer">Bank Account (Last 4 + IFSC)</option>
                            </Select>
                          </Field>
                          <Field label="Masked Destination" htmlFor={`dest-${order.id}`}>
                            <Input
                              id={`dest-${order.id}`}
                              value={destinationMasked}
                              onChange={(e) => setDestinationMasked(e.target.value)}
                              placeholder="e.g. creator@okaxis or XXXX1234"
                            />
                          </Field>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" disabled={isPending} onClick={() => handleRequestPayout(order.id)}>
                            {isPending ? "Submitting..." : "Confirm Payout Request"}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setSelectedOrderId(null)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button size="sm" onClick={() => setSelectedOrderId(order.id)}>
                        Request Payout
                      </Button>
                    )
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
