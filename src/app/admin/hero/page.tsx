import { HeroBrandingEditor } from "@/components/admin/HeroBrandingEditor";
import { getAuthenticatedAdmin, getSiteSettings } from "@/lib/supabase/server";

export default async function AdminHeroPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return null;

  const settings = await getSiteSettings();
  return <HeroBrandingEditor initial={settings} />;
}
