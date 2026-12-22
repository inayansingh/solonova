"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(200),
  role: z.enum(["business", "creator", "agency", "other"]),
  message: z
    .string()
    .trim()
    .min(10, "Please share a brief message (at least 10 characters).")
    .max(2000),
});

export async function submitContactInquiryAction(input: {
  name: string;
  email: string;
  role: string;
  message: string;
}): Promise<{ ok: boolean; error?: string; persisted?: boolean }> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your enquiry details.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("contact_inquiries").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      message: parsed.data.message,
    });

    if (error) {
      return {
        ok: false,
        error:
          "Unable to save your enquiry right now. Please email hello@solonova.ai directly.",
      };
    }

    return { ok: true, persisted: true };
  } catch {
    return {
      ok: false,
      error:
        "Service temporarily unavailable. Please email hello@solonova.ai directly.",
    };
  }
}
