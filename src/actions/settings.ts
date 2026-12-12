"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/database";

const siteSettingsSchema = z.object({
  association_name: z.string().trim().min(3),
  short_name: z.string().trim().min(2).max(16),
  affiliation_text: z.string().trim().min(5),
  hero_badge: z.string().trim().min(2),
  hero_title: z.string().trim().min(5),
  hero_subtitle: z.string().trim().min(10),
  hero_banner_url: z.string().trim().nullable().optional(),
  ticker_enabled: z.boolean(),
  ticker_text: z.string().trim(),
  ticker_link: z.string().trim().nullable().optional(),
  about_heading: z.string().trim().min(3),
  about_content: z.string().trim().min(10),
  heritage_year: z.coerce.number().int().min(1900).max(2100),
  stat_districts_count: z.coerce.number().int().min(0),
  stat_districts_label: z.string().trim().min(2),
  stat_clubs_count: z.coerce.number().int().min(0),
  stat_clubs_label: z.string().trim().min(2),
  stat_players_count: z.coerce.number().int().min(0),
  stat_players_label: z.string().trim().min(2),
  stat_tournaments_count: z.coerce.number().int().min(0),
  stat_tournaments_label: z.string().trim().min(2),
  secretariat_address: z.string().trim().min(5),
  contact_email: z.string().trim().email(),
  contact_phone: z.string().trim().min(6),
  office_hours: z.string().trim().min(4),
});

export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;

export async function updateSiteSettings(
  input: SiteSettingsInput
): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = siteSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid site settings input.",
    };
  }

  const payload = {
    id: 1,
    ...parsed.data,
    hero_banner_url: parsed.data.hero_banner_url || null,
    ticker_link: parsed.data.ticker_link || null,
  };

  const { error } = await auth.supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");

  return { success: true, message: "Site settings & About Us stats saved." };
}
