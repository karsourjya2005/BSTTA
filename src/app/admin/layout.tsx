import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin CMS",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    redirect("/login?reason=setup");
  }

  const auth = await getAuthenticatedAdmin();
  if (!auth) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <AdminSidebar admin={auth.admin} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
