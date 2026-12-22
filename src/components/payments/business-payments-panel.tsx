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
} from "@/components/ui";
import { initiateCollaborationPaymentAction } from "@/app/actions/payments";

export interface BusinessCollaborationPaymentItem {
  collaborationId: string;
  campaignTitle: string;
  agreedPrice: number;
  deliverableStatus: string;
  businessFeeInr: number;
  gstOnFeeInr: number;
  businessTotalInr: number;
  orderStatus: string | null;
  invoiceNumber: string | null;
}

export function BusinessPaymentsPanel({
  items,
  isGatewayConfigured,
  isLiveApproved,
  gatewayMessage,
}: {
  items: BusinessCollaborationPaymentItem[];
  isGatewayConfigured: boolean;
  isLiveApproved: boolean;
  gatewayMessage: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  function handleInitiatePayment(collaborationId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await initiateCollaborationPaymentAction(collaborationId);
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error ?? "Unable to initiate payment." });
        return;
      }
      setFeedback({
        ok: true,
        text: `Payment order ${res.providerOrderId} created for ₹${res.amountInr?.toLocaleString("en-IN")}. Complete checkout via Razorpay.`,
      });
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {!isLiveApproved || !isGatewayConfigured ? (
        <Alert variant="warning" title="Payment Collection Not Yet Active">
          {!isLiveApproved
            ? "Platform commercial commission rules are awaiting owner approval in Admin → Payments."
            : gatewayMessage}
        </Alert>
      ) : null}

      {feedback ? (
        <Alert variant={feedback.ok ? "success" : "error"} title={feedback.ok ? "Order Created" : "Payment Blocked"}>
          {feedback.text}
        </Alert>
      ) : null}

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-ink-secondary">
            No active collaborations with agreed pricing yet. Select a creator on a campaign to see payment breakdowns and invoices here.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.collaborationId}>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base">{item.campaignTitle}</CardTitle>
                  <p className="text-xs text-ink-muted">
                    Deliverable status: {item.deliverableStatus}
                    {item.invoiceNumber ? ` · Invoice: ${item.invoiceNumber}` : ""}
                  </p>
                </div>
                <Badge variant={item.orderStatus === "paid" ? "success" : "warning"}>
                  {item.orderStatus ?? "unpaid"}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-ink-secondary">
                <div className="grid gap-2 sm:grid-cols-4">
                  <div>Creator Compensation: <strong className="text-ink-primary">₹{item.agreedPrice.toLocaleString("en-IN")}</strong></div>
                  <div>Platform Fee: <strong className="text-ink-primary">₹{item.businessFeeInr.toLocaleString("en-IN")}</strong></div>
                  <div>GST on Fee: <strong className="text-ink-primary">₹{item.gstOnFeeInr.toLocaleString("en-IN")}</strong></div>
                  <div>Total Payable: <strong className="text-forest">₹{item.businessTotalInr.toLocaleString("en-IN")}</strong></div>
                </div>
                {!item.orderStatus || item.orderStatus === "failed" ? (
                  <Button
                    size="sm"
                    disabled={isPending || !isLiveApproved || !isGatewayConfigured}
                    onClick={() => handleInitiatePayment(item.collaborationId)}
                  >
                    {isPending ? "Creating Order..." : "Create Payment Order"}
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
