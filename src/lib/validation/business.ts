import { z } from "zod";

const GSTIN_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const INDIAN_STATE_CODES: Record<string, string> = {
  "01": "Jammu and Kashmir",
  "02": "Himachal Pradesh",
  "03": "Punjab",
  "04": "Chandigarh",
  "05": "Uttarakhand",
  "06": "Haryana",
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "10": "Bihar",
  "11": "Sikkim",
  "12": "Arunachal Pradesh",
  "13": "Nagaland",
  "14": "Manipur",
  "15": "Mizoram",
  "16": "Tripura",
  "17": "Meghalaya",
  "18": "Assam",
  "19": "West Bengal",
  "20": "Jharkhand",
  "21": "Odisha",
  "22": "Chhattisgarh",
  "23": "Madhya Pradesh",
  "24": "Gujarat",
  "26": "Dadra and Nagar Haveli and Daman and Diu",
  "27": "Maharashtra",
  "29": "Karnataka",
  "30": "Goa",
  "31": "Lakshadweep",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "34": "Puducherry",
  "35": "Andaman and Nicobar Islands",
  "36": "Telangana",
  "37": "Andhra Pradesh",
  "38": "Ladakh",
  "97": "Other Territory",
  "99": "Centre Jurisdiction",
};

export interface GstinFormatEvaluation {
  normalized: string;
  regexValid: boolean;
  stateCodeValid: boolean;
  checksumValid: boolean;
  isValid: boolean;
  stateCode: string | null;
  stateName: string | null;
  errorMessage: string | null;
}

/**
 * Validates Indian GSTIN syntax, state code, and base-36 mod-36 check digit.
 * NOTE: Passing this check ONLY confirms format validity — it does NOT confirm
 * active registration or ownership with GSTN.
 */
export function evaluateGstinFormat(rawGstin: string): GstinFormatEvaluation {
  const normalized = rawGstin.trim().toUpperCase().replace(/\s+/g, "");

  if (normalized.length !== 15) {
    return {
      normalized,
      regexValid: false,
      stateCodeValid: false,
      checksumValid: false,
      isValid: false,
      stateCode: null,
      stateName: null,
      errorMessage: "GSTIN must be exactly 15 characters.",
    };
  }

  const regexValid = GSTIN_REGEX.test(normalized);
  if (!regexValid) {
    return {
      normalized,
      regexValid: false,
      stateCodeValid: false,
      checksumValid: false,
      isValid: false,
      stateCode: normalized.slice(0, 2),
      stateName: null,
      errorMessage:
        "GSTIN format must match 2-digit state code + 10-char PAN + entity code + Z + check digit.",
    };
  }

  const stateCode = normalized.slice(0, 2);
  const stateName = INDIAN_STATE_CODES[stateCode] ?? null;
  const stateCodeValid = Boolean(stateName);

  if (!stateCodeValid) {
    return {
      normalized,
      regexValid: true,
      stateCodeValid: false,
      checksumValid: false,
      isValid: false,
      stateCode,
      stateName: null,
      errorMessage: `Unrecognised GST state code "${stateCode}".`,
    };
  }

  let sum = 0;
  for (let i = 0; i < 14; i += 1) {
    const codePoint = GSTIN_ALPHABET.indexOf(normalized[i]);
    const factor = i % 2 === 0 ? 1 : 2;
    const product = codePoint * factor;
    sum += Math.floor(product / 36) + (product % 36);
  }
  const expectedIndex = (36 - (sum % 36)) % 36;
  const expectedCheckChar = GSTIN_ALPHABET[expectedIndex];
  const checksumValid = normalized[14] === expectedCheckChar;

  return {
    normalized,
    regexValid: true,
    stateCodeValid: true,
    checksumValid,
    isValid: checksumValid,
    stateCode,
    stateName,
    errorMessage: checksumValid
      ? null
      : "GSTIN check digit (15th character) does not match the official checksum.",
  };
}

export function maskGstin(gstin: string | null | undefined): string {
  if (!gstin) return "Not submitted";
  const clean = gstin.trim().toUpperCase();
  if (clean.length !== 15) return clean;
  return `${clean.slice(0, 2)}*****${clean.slice(7, 11)}${clean.slice(11)}`;
}

const optionalUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Please enter a valid http:// or https:// URL" },
  );

export const businessProfileSchema = z.object({
  brandName: z.string().trim().min(2, "Brand or trading name is required"),
  industry: z.string().trim().min(2, "Select or enter your industry"),
  companySize: z.string().trim().min(1, "Select company size"),
  website: optionalUrl.optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  description: z
    .string()
    .trim()
    .min(20, "Describe your brand and campaign goals (at least 20 characters)")
    .max(1000, "Description must be under 1000 characters"),
});

export const businessContactSchema = z.object({
  contactName: z.string().trim().min(2, "Authorised contact name is required"),
  designation: z.string().trim().min(2, "Role or designation is required"),
  workEmail: z.string().trim().email("Enter a valid work email address"),
  phone: z
    .string()
    .trim()
    .min(8, "Enter a valid contact phone number")
    .max(20, "Phone number is too long"),
});

export const businessGstinSchema = z.object({
  gstin: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase().replace(/\s+/g, ""))
    .refine((v) => v.length === 15, "GSTIN must be 15 characters"),
  legalBusinessName: z
    .string()
    .trim()
    .min(2, "Legal business name as per GST registration is required")
    .max(160),
  tradeName: z.string().trim().max(160).optional().or(z.literal("")),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message:
        "You must confirm authorisation and consent before submitting GSTIN.",
    }),
  }),
});

export const adminGstinReviewSchema = z.object({
  recordId: z.string().uuid(),
  userId: z.string().uuid(),
  decision: z.enum([
    "verified",
    "verification_failed",
    "manual_review_required",
  ]),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

