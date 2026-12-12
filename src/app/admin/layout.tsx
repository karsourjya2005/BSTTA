import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getAuthenticatedAdmin, getSiteSettings } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin Panel",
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
    redirect("/login?reason=unauthorized");
  }

  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#0D1526] antialiased lg:flex lg:bg-white">
      <AdminSidebar
        admin={auth.admin}
        logoUrl={settings.logo_url || "/images/bstta-logo.png"}
      />
      <main className="min-w-0 flex-1 bg-[#F5F7FA]/80 px-3.5 pt-4 pb-28 sm:px-6 sm:pt-6 sm:pb-28 lg:px-10 lg:py-9">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
