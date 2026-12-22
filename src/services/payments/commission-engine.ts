export interface CommissionConfig {
  businessFeePct: number;
  creatorCommissionPct: number;
  fixedPlatformFeeInr: number;
  minPayoutInr: number;
  gstRatePct: number;
  tdsRatePct: number;
  isLivePaymentsApproved: boolean;
}

export interface CommissionBreakdown {
  grossAmountInr: number;
  businessFeeInr: number;
  creatorDeductionInr: number;
  fixedPlatformFeeInr: number;
  totalPlatformCommissionInr: number;
  gstOnPlatformFeeInr: number;
  tdsAmountInr: number;
  estimatedGatewayFeeInr: number;
  businessTotalPayableInr: number;
  creatorNetPayoutInr: number;
}

export const DEFAULT_ILLUSTRATIVE_COMMISSION_CONFIG: CommissionConfig = {
  businessFeePct: 5,
  creatorCommissionPct: 10,
  fixedPlatformFeeInr: 0,
  minPayoutInr: 500,
  gstRatePct: 18,
  tdsRatePct: 0,
  isLivePaymentsApproved: false,
};

/**
 * Pure, auditable commission & payout calculator.
 * Tax fields (GST on platform service fee, TDS) are configurable and do not
 * imply SoloNova holds a specific tax registration unless configured by the owner.
 */
export function calculateCommissionBreakdown(
  grossAmountInr: number,
  config: CommissionConfig = DEFAULT_ILLUSTRATIVE_COMMISSION_CONFIG,
): CommissionBreakdown {
  const safeGross = Math.max(0, Math.round(grossAmountInr));
  const businessFeeInr = Math.round((safeGross * config.businessFeePct) / 100);
  const creatorDeductionInr = Math.round(
    (safeGross * config.creatorCommissionPct) / 100,
  );
  const fixedPlatformFeeInr = Math.max(0, Math.round(config.fixedPlatformFeeInr));
  const totalPlatformCommissionInr =
    businessFeeInr + creatorDeductionInr + fixedPlatformFeeInr;

  const gstOnPlatformFeeInr = Math.round(
    (totalPlatformCommissionInr * config.gstRatePct) / 100,
  );
  const tdsAmountInr = Math.round((safeGross * config.tdsRatePct) / 100);

  const businessTotalPayableInr =
    safeGross + businessFeeInr + fixedPlatformFeeInr + gstOnPlatformFeeInr;

  // Illustrative ~2.36% Razorpay domestic fee (2% + 18% GST on gateway fee)
  const estimatedGatewayFeeInr = Math.round(businessTotalPayableInr * 0.0236);

  const creatorNetPayoutInr = Math.max(
    0,
    safeGross - creatorDeductionInr - tdsAmountInr,
  );

  return {
    grossAmountInr: safeGross,
    businessFeeInr,
    creatorDeductionInr,
    fixedPlatformFeeInr,
    totalPlatformCommissionInr,
    gstOnPlatformFeeInr,
    tdsAmountInr,
    estimatedGatewayFeeInr,
    businessTotalPayableInr,
    creatorNetPayoutInr,
  };
}
