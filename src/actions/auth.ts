"use server";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, AdminRole } from "@/types/database";

const ALLOWED_ADMIN_ROLES: readonly AdminRole[] = [
  "super_admin",
  "admin",
  "editor",
];

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid admin email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export async function signInAdmin(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      success: false,
      error:
        "Supabase credentials are not configured in .env.local. Add your Supabase URL and anon key to enable admin login.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid login details.",
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user || !data.session) {
    console.error("[signInAdmin] signInWithPassword failed:", {
      email: parsed.data.email,
      code: error?.code,
      status: error?.status,
      message: error?.message,
    });
    return {
      success: false,
      error: error?.message ?? "Invalid email or password.",
    };
  }

  // Query admin_profiles using the freshly issued access token directly so the
  // RLS check never suffers from stale Next.js SSR request cookies within the
  // same Server Action invocation.
  const authedClient = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      },
    }
  );

  const { data: profile, error: profileError } = await authedClient
    .from("admin_profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[signInAdmin] admin_profiles query failed:", {
      userId: data.user.id,
      email: data.user.email,
      code: profileError.code,
      message: profileError.message,
      details: profileError.details,
      hint: profileError.hint,
    });

    await supabase.auth.signOut();

    if (profileError.code === "42P17") {
      return {
        success: false,
        error:
          "Database RLS policy recursion on admin_profiles (42P17). Run the updated RLS policy SQL in Supabase SQL Editor to fix the Super Admin policy.",
      };
    }

    return {
      success: false,
      error: `Admin profile lookup failed (${profileError.code || "DB_ERROR"}): ${profileError.message}`,
    };
  }

  if (!profile) {
    console.error("[signInAdmin] No matching row in public.admin_profiles:", {
      userId: data.user.id,
      email: data.user.email,
    });
    await supabase.auth.signOut();
    return {
      success: false,
      error:
        "Your account is authenticated but no matching row was found in public.admin_profiles for your user UUID.",
    };
  }

  const isActive = Boolean(profile.is_active);
  const role = String(profile.role ?? "").trim().toLowerCase() as AdminRole;

  if (!isActive || !ALLOWED_ADMIN_ROLES.includes(role)) {
    console.error("[signInAdmin] Admin profile inactive or unsupported role:", {
      userId: data.user.id,
      email: data.user.email,
      role: profile.role,
      is_active: profile.is_active,
    });
    await supabase.auth.signOut();
    return {
      success: false,
      error: !isActive
        ? "Your admin account is currently inactive (is_active = false)."
        : `Your admin role ("${profile.role}") is not permitted to access the CMS.`,
    };
  }

  return { success: true, message: "Signed in successfully." };
}

export async function signOutAdmin(): Promise<void> {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}
