"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import type { ActionResult, TournamentResult } from "@/types/database";

const categoryPodiumSchema = z.object({
  category: z.string().trim().min(1, "Category name is required."),
  winner: z.string().trim().default(""),
  first_runner_up: z.string().trim().default(""),
  second_runner_up: z.string().trim().default(""),
});

const resultSchema = z.object({
  id: z.string().uuid().optional(),
  tournament_id: z.string().uuid().nullable().optional(),
  event_title: z.string().trim().min(4, "Event title is required."),
  season_year: z.coerce.number().int().min(2000).max(2100),
  event_date: z.string().min(8, "Event date is required."),
  venue: z.string().trim().min(2, "Venue is required."),
  category: z.string().trim().min(2).default("All Categories"),
  men_winner: z.string().trim().nullable().optional(),
  women_winner: z.string().trim().nullable().optional(),
  category_podiums: z.array(categoryPodiumSchema).default([]),
  highlights: z.string().trim().default(""),
  result_pdf_url: z.string().trim().nullable().optional(),
  draws_pdf_url: z.string().trim().nullable().optional(),
  is_published: z.boolean().default(true),
});

export type TournamentResultInput = z.input<typeof resultSchema>;

export async function saveResult(
  input: TournamentResultInput
): Promise<ActionResult<TournamentResult>> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = resultSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid result details.",
    };
  }

  const { id, ...rest } = parsed.data;
  const cleanedPodiums = rest.category_podiums.filter(
    (p) =>
      p.category.trim().length > 0 &&
      (p.winner.trim().length > 0 ||
        p.first_runner_up.trim().length > 0 ||
        p.second_runner_up.trim().length > 0)
  );

  // Keep men_winner and women_winner synced automatically for quick summaries
  const derivedMen =
    rest.men_winner ||
    cleanedPodiums.find((p) => /\bmen\b/i.test(p.category))?.winner ||
    null;
  const derivedWomen =
    rest.women_winner ||
    cleanedPodiums.find((p) => /\bwomen\b/i.test(p.category))?.winner ||
    null;

  const payload = {
    tournament_id: rest.tournament_id || null,
    event_title: rest.event_title,
    season_year: rest.season_year,
    event_date: rest.event_date,
    venue: rest.venue,
    category:
      rest.category ||
      (cleanedPodiums.length > 0
        ? `${cleanedPodiums.length} Categories`
        : "All Categories"),
    men_winner: derivedMen,
    women_winner: derivedWomen,
    category_podiums: cleanedPodiums,
    highlights:
      rest.highlights ||
      `Official podium standings for ${rest.event_title} (${rest.season_year}).`,
    result_pdf_url: rest.result_pdf_url || null,
    draws_pdf_url: rest.draws_pdf_url || null,
    is_published: rest.is_published,
  };

  const query = id
    ? auth.supabase
        .from("results")
        .update(payload)
        .eq("id", id)
        .select()
        .single()
    : auth.supabase.from("results").insert(payload).select().single();

  const { data, error } = await query;
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/results");

  return {
    success: true,
    message: id ? "Result updated." : "Result published.",
    data: data as TournamentResult,
  };
}

export async function deleteResult(id: string): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized." };
  }

  const { error } = await auth.supabase.from("results").delete().eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/results");

  return { success: true, message: "Result deleted." };
}
