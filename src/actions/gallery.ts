"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { ActionResult, GalleryPhoto } from "@/types/database";

const photoSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, "Photo title is required."),
  album_tag: z.string().trim().min(2, "Album/category tag is required."),
  caption: z.string().trim().nullable().optional(),
  location: z.string().trim().nullable().optional(),
  event_date: z.string().min(8, "Event date is required."),
  photographer: z.string().trim().nullable().optional(),
  image_url: z.string().trim().min(1, "Please upload or paste an image URL."),
  display_order: z.coerce.number().int().min(0).default(100),
  is_published: z.boolean().default(true),
});

export type GalleryPhotoInput = z.infer<typeof photoSchema>;

export async function saveGalleryPhoto(
  input: GalleryPhotoInput
): Promise<ActionResult<GalleryPhoto>> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = photoSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid photo details.",
    };
  }

  const { id, ...rest } = parsed.data;
  const payload = {
    ...rest,
    caption: rest.caption || null,
    location: rest.location || null,
    photographer: rest.photographer || null,
  };

  const query = id
    ? auth.supabase
        .from("gallery_photos")
        .update(payload)
        .eq("id", id)
        .select()
        .single()
    : auth.supabase.from("gallery_photos").insert(payload).select().single();

  const { data, error } = await query;
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/gallery");

  return {
    success: true,
    message: id ? "Photo updated." : "Photo added to gallery.",
    data: data as GalleryPhoto,
  };
}

export async function deleteGalleryPhoto(id: string): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized." };
  }

  const { error } = await auth.supabase
    .from("gallery_photos")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/gallery");

  return { success: true, message: "Photo deleted." };
}
