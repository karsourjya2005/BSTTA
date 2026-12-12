"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import {
  TOURNAMENT_LEVELS,
  TOURNAMENT_STATUSES,
  type ActionResult,
  type Tournament,
} from "@/types/database";

const tournamentSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(4, "Tournament title is required."),
  slug: z.string().trim().optional(),
  season_year: z.coerce.number().int().min(2000).max(2100),
  level: z.enum(TOURNAMENT_LEVELS),
  status: z.enum(TOURNAMENT_STATUSES),
  start_date: z.string().min(8, "Start date is required."),
  end_date: z.string().min(8, "End date is required."),
  entry_deadline: z.string().nullable().optional(),
  venue: z.string().trim().min(3, "Venue is required."),
  city: z.string().trim().min(2, "City is required."),
  host_district: z.string().trim().min(2, "Host district is required."),
  categories: z.array(z.string()).default([]),
  banner_url: z.string().trim().nullable().optional(),
  description: z.string().trim().min(10, "Description is required."),
  prospectus_url: z.string().trim().nullable().optional(),
  is_featured: z.boolean().default(false),
});

export type TournamentInput = z.infer<typeof tournamentSchema>;

export async function saveTournament(
  input: TournamentInput
): Promise<ActionResult<Tournament>> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized. Admin sign-in required." };
  }

  const parsed = tournamentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid tournament details.",
    };
  }

  const { id, ...rest } = parsed.data;
  const computedSlug = slugify(rest.slug || `${rest.title}-${rest.season_year}`);

  const payload = {
    ...rest,
    slug: computedSlug,
    entry_deadline: rest.entry_deadline || null,
    banner_url: rest.banner_url || null,
    prospectus_url: rest.prospectus_url || null,
  };

  if (payload.is_featured) {
    await auth.supabase
      .from("tournaments")
      .update({ is_featured: false })
      .neq("slug", computedSlug);
  }

  const query = id
    ? auth.supabase
        .from("tournaments")
        .update(payload)
        .eq("id", id)
        .select()
        .single()
    : auth.supabase.from("tournaments").insert(payload).select().single();

  const { data, error } = await query;
  if (error) {
    return { success: false, error: error.message };
  }

  const savedTournament = data as Tournament;

  // Automatically create a linked Results entry whenever a tournament is marked Completed
  // or its end_date has already passed.
  const todayIso = new Date().toISOString().slice(0, 10);
  const isFinished =
    savedTournament.status === "Completed" ||
    savedTournament.end_date < todayIso;

  if (isFinished) {
    const { data: existingResult } = await auth.supabase
      .from("results")
      .select("id")
      .eq("tournament_id", savedTournament.id)
      .maybeSingle();

    if (!existingResult) {
      const starterPodiums = (savedTournament.categories ?? []).map((cat) => ({
        category: cat,
        winner: "",
        first_runner_up: "",
        second_runner_up: "",
      }));

      await auth.supabase.from("results").insert({
        tournament_id: savedTournament.id,
        event_title: savedTournament.title,
        season_year: savedTournament.season_year,
        event_date: savedTournament.end_date,
        venue: `${savedTournament.venue}, ${savedTournament.city}`,
        category: savedTournament.level,
        category_podiums: starterPodiums,
        highlights: `Completed ${savedTournament.level} held at ${savedTournament.venue}, ${savedTournament.city}.`,
        is_published: true,
      });
    }
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/tournaments");
  revalidatePath("/admin/results");

  return {
    success: true,
    message: id ? "Tournament updated." : "Tournament created.",
    data: savedTournament,
  };
}

export async function deleteTournament(id: string): Promise<ActionResult> {
  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    return { success: false, error: "Unauthorized." };
  }

  const { error } = await auth.supabase
    .from("tournaments")
    .delete()
    .eq("id", id);
  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/tournaments");

  return { success: true, message: "Tournament deleted." };
}
