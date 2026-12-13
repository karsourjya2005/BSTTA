"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient, getAuthenticatedAdmin } from "@/lib/supabase/server";
import {
  INQUIRY_CATEGORIES,
  INQUIRY_STATUSES,
  type ActionResult,
  type InquiryStatus,
} from "@/types/database";

const CURRENT_POLICY_VERSION = "v1.0-2026-12";

const publicInquirySchema = z.object({
  sender_name: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z.string().trim().max(24).optional().or(z.literal("")),
  district: z.string().trim().max(80).optional().or(z.literal("")),
  category: z.enum(INQUIRY_CATEGORIES).optional().default("General"),
  subject: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Please enter a message of at least 10 characters.")
    .max(3000),
  consent_accepted: z.boolean().refine((val) => val === true, {
    message:
      "You must agree to the Terms & Conditions and Privacy Policy before submitting.",
  }),
});

export type PublicInquiryInput = z.input<typeof publicInquirySchema>;

function isMissingColumnError(message?: string | null): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    lower.includes("column") ||
    lower.includes("schema cache") ||
    lower.includes("consent_") ||
    lower.includes("policy_version")
  );
}

export async function submitPublicInquiry(
  input: PublicInquiryInput
): Promise<ActionResult> {
  if (input.consent_accepted !== true) {
    return {
      success: false,
      error:
        "You must agree to the Terms & Conditions and Privacy Policy before submitting.",
    };
  }

  const parsed = publicInquirySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please review the form fields.",
    };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      success: true,
      message:
        "Message received in preview mode. Connect Supabase to store submissions in the Secretariat inbox.",
    };
  }

  const consentTimestamp = new Date().toISOString();

  const subjectLine =
    parsed.data.subject && parsed.data.subject.length >= 3
      ? parsed.data.subject
      : `Website Inquiry from ${parsed.data.sender_name}`;

  const baseInquiryPayload = {
    sender_name: parsed.data.sender_name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    district: parsed.data.district || null,
    category: parsed.data.category,
    subject: subjectLine,
    message: parsed.data.message,
    status: "New",
  };

  const fullInquiryPayload = {
    ...baseInquiryPayload,
    consent_accepted: true,
    consent_timestamp: consentTimestamp,
    policy_version: CURRENT_POLICY_VERSION,
  };

  // Primary insert into public.inquiries with DPDP consent metadata
  let insertResult = await supabase
    .from("inquiries")
    .insert(fullInquiryPayload);

  // Gracefully retry without consent columns if the DB migration has not been applied yet
  if (insertResult.error && isMissingColumnError(insertResult.error.message)) {
    insertResult = await supabase
      .from("inquiries")
      .insert(baseInquiryPayload);
  }

  if (insertResult.error) {
    return {
      success: false,
      error:
        "Could not submit your message right now. Please try again shortly.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");

  return {
    success: true,
    message:
      "Thank you. Your message has been sent to the BSTTA Secretariat.",
  };
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
  adminNotes?: string
): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized." };
  }

  if (!INQUIRY_STATUSES.includes(status)) {
    return { success: false, error: "Invalid inquiry status." };
  }

  const { error } = await auth.supabase
    .from("inquiries")
    .update({
      status,
      admin_notes: adminNotes ?? null,
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");

  return { success: true, message: `Inquiry marked as ${status}.` };
}

export async function deleteInquiry(id: string): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized." };
  }

  const { error } = await auth.supabase.from("inquiries").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");

  return { success: true, message: "Inquiry deleted." };
}
