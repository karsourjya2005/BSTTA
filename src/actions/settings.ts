"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { ActionResult } from "@/types/database";

const heroSlideSchema = z.object({
  src: z.string().trim().min(1, "Slide image is required."),
  title: z.string().trim().min(1, "Slide caption is required."),
  tag: z.string().trim().min(1, "Slide tag is required."),
});

const affiliationSchema = z.object({
  short_name: z.string().trim().min(1, "Affiliation name is required."),
  subtitle: z.string().trim().min(1, "Affiliation subtitle is required."),
});

const heroBrandingSchema = z.object({
  association_name: z.string().trim().min(3, "Association name is required."),
  short_name: z.string().trim().min(2).max(16),
  heritage_year: z.coerce.number().int().min(1900).max(2100),
  logo_url: z.string().trim().nullable().optional(),
  hero_badge: z.string().trim().min(2, "Top badge text is required."),
  hero_title: z.string().trim().min(5, "Main headline is required."),
  hero_subtitle: z.string().trim().min(10, "Short description is required."),
  hero_slides: z.array(heroSlideSchema).default([]),
  instagram_url: z.string().trim().nullable().optional(),
  facebook_url: z.string().trim().nullable().optional(),
  youtube_url: z.string().trim().nullable().optional(),
});

const aboutSectionSchema = z.object({
  about_heading: z.string().trim().min(3, "Section heading is required."),
  affiliation_text: z.string().trim().min(3, "Affiliation badge line is required."),
  who_we_are: z.string().trim().min(10, "Who We Are text is required."),
  our_mission: z.string().trim().min(10, "Our Mission text is required."),
  mission_pillars: z.array(z.string().trim().min(1)).default([]),
  affiliations: z.array(affiliationSchema).default([]),
});

const contactSectionSchema = z.object({
  secretariat_address: z.string().trim().min(5, "Office address is required."),
  contact_email: z.string().trim().email("Enter a valid email address."),
  contact_phone: z.string().trim().min(6, "Phone number is required."),
  office_hours: z.string().trim().min(4, "Office hours are required."),
});

const siteSettingsSchema = z.object({
  association_name: z.string().trim().min(3),
  short_name: z.string().trim().min(2).max(16),
  logo_url: z.string().trim().nullable().optional(),
  affiliation_text: z.string().trim().min(5),
  hero_badge: z.string().trim().min(2),
  hero_title: z.string().trim().min(5),
  hero_subtitle: z.string().trim().min(10),
  hero_banner_url: z.string().trim().nullable().optional(),
  hero_slides: z.array(heroSlideSchema).optional(),
  instagram_url: z.string().trim().nullable().optional(),
  facebook_url: z.string().trim().nullable().optional(),
  youtube_url: z.string().trim().nullable().optional(),
  ticker_enabled: z.boolean(),
  ticker_text: z.string().trim(),
  ticker_link: z.string().trim().nullable().optional(),
  about_heading: z.string().trim().min(3),
  about_content: z.string().trim().min(10),
  mission_pillars: z.array(z.string().trim().min(1)).optional(),
  affiliations: z.array(affiliationSchema).optional(),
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

export type HeroBrandingInput = z.infer<typeof heroBrandingSchema>;
export type AboutSectionInput = z.infer<typeof aboutSectionSchema>;
export type ContactSectionInput = z.infer<typeof contactSectionSchema>;
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;

function revalidateAllSettingsPaths() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/hero");
  revalidatePath("/admin/about");
  revalidatePath("/admin/inquiries");
}

function formatSchemaError(message: string): string {
  if (
    message.includes("column") &&
    (message.includes("does not exist") || message.includes("schema cache"))
  ) {
    return "Database needs the new CMS columns. Please run supabase/migration_full_cms.sql in Supabase SQL Editor and try saving again.";
  }
  return message;
}

export async function updateHeroBrandingSettings(
  input: HeroBrandingInput
): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = heroBrandingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check your inputs.",
    };
  }

  const firstSlideSrc = parsed.data.hero_slides[0]?.src ?? null;

  const payload = {
    id: 1,
    association_name: parsed.data.association_name,
    short_name: parsed.data.short_name,
    heritage_year: parsed.data.heritage_year,
    logo_url: parsed.data.logo_url || "/images/bstta-logo.png",
    hero_badge: parsed.data.hero_badge,
    hero_title: parsed.data.hero_title,
    hero_subtitle: parsed.data.hero_subtitle,
    hero_banner_url: firstSlideSrc || "/images/hero-action.jpg",
    hero_slides: parsed.data.hero_slides,
    instagram_url: parsed.data.instagram_url || null,
    facebook_url: parsed.data.facebook_url || null,
    youtube_url: parsed.data.youtube_url || null,
  };

  const { error } = await auth.supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    return { success: false, error: formatSchemaError(error.message) };
  }

  revalidateAllSettingsPaths();
  return {
    success: true,
    message: "Hero section, logo, and social links updated on the live website.",
  };
}

export async function updateAboutSettings(
  input: AboutSectionInput
): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = aboutSectionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check your inputs.",
    };
  }

  const combinedAbout = [
    parsed.data.who_we_are.trim(),
    parsed.data.our_mission.trim(),
  ]
    .filter(Boolean)
    .join("\n\n");

  const payload = {
    id: 1,
    about_heading: parsed.data.about_heading,
    affiliation_text: parsed.data.affiliation_text,
    about_content: combinedAbout,
    mission_pillars: parsed.data.mission_pillars,
    affiliations: parsed.data.affiliations,
  };

  const { error } = await auth.supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    return { success: false, error: formatSchemaError(error.message) };
  }

  revalidateAllSettingsPaths();
  return {
    success: true,
    message: "About Us section published to the live website.",
  };
}

export async function updateContactSettings(
  input: ContactSectionInput
): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = contactSectionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Please check your inputs.",
    };
  }

  const payload = {
    id: 1,
    secretariat_address: parsed.data.secretariat_address,
    contact_email: parsed.data.contact_email,
    contact_phone: parsed.data.contact_phone,
    office_hours: parsed.data.office_hours,
  };

  const { error } = await auth.supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    return { success: false, error: formatSchemaError(error.message) };
  }

  revalidateAllSettingsPaths();
  return {
    success: true,
    message: "Secretariat contact details updated on the live website.",
  };
}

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
    logo_url: parsed.data.logo_url || "/images/bstta-logo.png",
    hero_banner_url: parsed.data.hero_banner_url || null,
    ticker_link: parsed.data.ticker_link || null,
    instagram_url: parsed.data.instagram_url || null,
    facebook_url: parsed.data.facebook_url || null,
    youtube_url: parsed.data.youtube_url || null,
  };

  const { error } = await auth.supabase
    .from("site_settings")
    .upsert(payload, { onConflict: "id" });

  if (error) {
    return { success: false, error: formatSchemaError(error.message) };
  }

  revalidateAllSettingsPaths();
  return { success: true, message: "Website settings saved." };
}
