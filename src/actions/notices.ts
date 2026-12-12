"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { NOTICE_CATEGORIES, type ActionResult, type Notice } from "@/types/database";

const noticeSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(4, "Notice title is required."),
  reference_no: z.string().trim().nullable().optional(),
  category: z.enum(NOTICE_CATEGORIES),
  summary: z.string().trim().min(8, "Please provide a brief summary."),
  body: z.string().trim().nullable().optional(),
  pdf_url: z.string().trim().nullable().optional(),
  is_pinned: z.boolean().default(false),
  is_published: z.boolean().default(true),
  published_date: z.string().min(8, "Published date is required."),
});

export type NoticeInput = z.infer<typeof noticeSchema>;

export async function saveNotice(
  input: NoticeInput
): Promise<ActionResult<Notice>> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = noticeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid notice payload.",
    };
  }

  const { id, ...rest } = parsed.data;
  const payload = {
    ...rest,
    reference_no: rest.reference_no || null,
    body: rest.body || null,
    pdf_url: rest.pdf_url || null,
  };

  const query = id
    ? auth.supabase.from("notices").update(payload).eq("id", id).select().single()
    : auth.supabase.from("notices").insert(payload).select().single();

  const { data, error } = await query;
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/notices");

  return {
    success: true,
    message: id ? "Notice updated." : "Notice published.",
    data: data as Notice,
  };
}

export async function togglePinNotice(
  id: string,
  isPinned: boolean
): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized." };
  }

  const { error } = await auth.supabase
    .from("notices")
    .update({ is_pinned: isPinned })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin/notices");

  return {
    success: true,
    message: isPinned ? "Notice pinned to top." : "Notice unpinned.",
  };
}

export async function deleteNotice(id: string): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized." };
  }

  const { error } = await auth.supabase.from("notices").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/notices");

  return { success: true, message: "Notice deleted." };
}
