import crypto from "node:crypto";

export interface PaymentGatewayStatus {
  provider: "razorpay" | "unconfigured";
  isConfigured: boolean;
  isTestMode: boolean;
  webhookConfigured: boolean;
  statusMessage: string;
}

export function getPaymentGatewayStatus(): PaymentGatewayStatus {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();

  if (!keyId || !keySecret) {
    return {
      provider: "unconfigured",
      isConfigured: false,
      isTestMode: true,
      webhookConfigured: Boolean(webhookSecret),
      statusMessage:
        "Payment gateway credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured. Live payment collection is disabled.",
    };
  }

  const isTestMode = keyId.startsWith("rzp_test_");

  return {
    provider: "razorpay",
    isConfigured: true,
    isTestMode,
    webhookConfigured: Boolean(webhookSecret),
    statusMessage: isTestMode
      ? "Razorpay Test Mode is configured."
      : "Razorpay Live Mode is configured.",
  };
}

export async function createRazorpayOrder({
  amountInr,
  receipt,
  notes,
}: {
  amountInr: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<
  | { ok: true; orderId: string; amountPaise: number; currency: "INR" }
  | { ok: false; error: string }
> {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) {
    return {
      ok: false,
      error:
        "Payment gateway is not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
    };
  }

  const amountPaise = Math.round(amountInr * 100);
  const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  try {
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: receipt.slice(0, 40),
        notes: notes ?? {},
      }),
    });

    if (!response.ok) {
      return {
        ok: false,
        error: `Razorpay order creation failed with HTTP ${response.status}.`,
      };
    }

    const data = (await response.json()) as { id?: string; amount?: number };
    if (!data.id) {
      return {
        ok: false,
        error: "Razorpay returned an invalid order response.",
      };
    }

    return {
      ok: true,
      orderId: data.id,
      amountPaise: data.amount ?? amountPaise,
      currency: "INR",
    };
  } catch {
    return {
      ok: false,
      error: "Unable to reach Razorpay API.",
    };
  }
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string | null,
  secret: string | undefined = process.env.RAZORPAY_WEBHOOK_SECRET,
): boolean {
  if (!signature || !secret?.trim()) return false;

  const expected = crypto
    .createHmac("sha256", secret.trim())
    .update(rawBody)
    .digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}
