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
});

export type PublicInquiryInput = z.input<typeof publicInquirySchema>;

export async function submitPublicInquiry(
  input: PublicInquiryInput
): Promise<ActionResult> {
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

  const subjectLine =
    parsed.data.subject && parsed.data.subject.length >= 3
      ? parsed.data.subject
      : `Website Inquiry from ${parsed.data.sender_name}`;

  const contactPayload = {
    name: parsed.data.sender_name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    message: parsed.data.message,
  };

  const legacyPayload = {
    sender_name: parsed.data.sender_name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    district: parsed.data.district || null,
    category: parsed.data.category,
    subject: subjectLine,
    message: parsed.data.message,
    status: "New",
  };

  // Attempt contact_inquiries first; fall back seamlessly to inquiries table used by /admin/inquiries
  const primaryAttempt = await supabase
    .from("contact_inquiries")
    .insert(contactPayload);

  if (primaryAttempt.error) {
    const fallbackAttempt = await supabase
      .from("inquiries")
      .insert(legacyPayload);

    if (fallbackAttempt.error) {
      return {
        success: false,
        error:
          "Could not submit your message right now. Please try again shortly.",
      };
    }
  } else {
    // Also mirror into inquiries if present so /admin/inquiries stays up to date
    await supabase.from("inquiries").insert(legacyPayload);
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
