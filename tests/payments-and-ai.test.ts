import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import {
  calculateCommissionBreakdown,
  DEFAULT_ILLUSTRATIVE_COMMISSION_CONFIG,
} from "../src/services/payments/commission-engine";
import {
  getPaymentGatewayStatus,
  verifyRazorpayWebhookSignature,
} from "../src/services/payments/razorpay";
import { generateGeminiJson, getAiServiceStatus } from "../src/services/ai";
import { z } from "zod";

test("Commission engine calculates business fee, creator deduction, GST, and net payout accurately", () => {
  const b25k = calculateCommissionBreakdown(25000, DEFAULT_ILLUSTRATIVE_COMMISSION_CONFIG);
  assert.equal(b25k.grossAmountInr, 25000);
  assert.equal(b25k.businessFeeInr, 1250); // 5%
  assert.equal(b25k.creatorDeductionInr, 2500); // 10%
  assert.equal(b25k.totalPlatformCommissionInr, 3750);
  assert.equal(b25k.gstOnPlatformFeeInr, 675); // 18% of 3750
  assert.equal(b25k.businessTotalPayableInr, 26925); // 25000 + 1250 + 675
  assert.equal(b25k.creatorNetPayoutInr, 22500); // 25000 - 2500
});

test("Razorpay webhook signature verification rejects tampered payloads and accepts valid HMAC", () => {
  const secret = "test_webhook_secret_123";
  const body = JSON.stringify({ event: "payment.captured", payload: {} });
  const validSig = crypto.createHmac("sha256", secret).update(body).digest("hex");

  assert.equal(verifyRazorpayWebhookSignature(body, validSig, secret), true);
  assert.equal(verifyRazorpayWebhookSignature(body, "invalid_sig", secret), false);
  assert.equal(verifyRazorpayWebhookSignature(body, validSig, ""), false);
});

test("Payment gateway and Gemini AI report missing credentials honestly instead of fabricating live status", async () => {
  const origRzId = process.env.RAZORPAY_KEY_ID;
  const origRzSec = process.env.RAZORPAY_KEY_SECRET;
  const origGemini = process.env.GEMINI_API_KEY;
  const origAiKey = process.env.AI_API_KEY;

  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;
  delete process.env.GEMINI_API_KEY;
  delete process.env.AI_API_KEY;

  const gw = getPaymentGatewayStatus();
  assert.equal(gw.isConfigured, false);
  assert.equal(gw.provider, "unconfigured");

  const ai = getAiServiceStatus();
  assert.equal(ai.isLiveProviderConfigured, false);
  assert.equal(ai.provider, "none");

  const geminiRes = await generateGeminiJson({
    systemPrompt: "test",
    userPrompt: "test",
    schema: z.object({ ok: z.boolean() }),
  });
  assert.equal(geminiRes.ok, false);
  if (!geminiRes.ok) {
    assert.equal(geminiRes.reason, "missing_key");
  }

  if (origRzId !== undefined) process.env.RAZORPAY_KEY_ID = origRzId;
  if (origRzSec !== undefined) process.env.RAZORPAY_KEY_SECRET = origRzSec;
  if (origGemini !== undefined) process.env.GEMINI_API_KEY = origGemini;
  if (origAiKey !== undefined) process.env.AI_API_KEY = origAiKey;
});
