"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { ActionResult, OfficeBearer } from "@/types/database";

const officeBearerSchema = z.object({
  id: z.string().uuid().optional(),
  role_title: z.string().trim().min(2, "Role / Designation is required."),
  full_name: z.string().trim().min(2, "Full name is required."),
  display_order: z.coerce.number().int().min(0).default(10),
  is_active: z.boolean().default(true),
});

export type OfficeBearerInput = z.infer<typeof officeBearerSchema>;

export async function upsertOfficeBearer(
  input: OfficeBearerInput
): Promise<ActionResult<OfficeBearer>> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = officeBearerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ?? "Please check the office bearer details.",
    };
  }

  const { id, ...fields } = parsed.data;

  const query = id
    ? auth.supabase
        .from("office_bearers")
        .update(fields)
        .eq("id", id)
        .select()
        .single()
    : auth.supabase.from("office_bearers").insert(fields).select().single();

  const { data, error } = await query;

  if (error) {
    return {
      success: false,
      error: error.message.includes("office_bearers")
        ? "Please run the Supabase SQL update first so the office_bearers table is created."
        : error.message,
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/about");

  return {
    success: true,
    message: id ? "Office bearer updated." : "Office bearer added.",
    data: data as OfficeBearer,
  };
}

export async function deleteOfficeBearer(id: string): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const { error } = await auth.supabase
    .from("office_bearers")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/about");

  return { success: true, message: "Office bearer removed." };
}
