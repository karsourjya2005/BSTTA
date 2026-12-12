import { AboutSectionEditor } from "@/components/admin/AboutSectionEditor";
import {
  getAuthenticatedAdmin,
  getOfficeBearers,
  getSiteSettings,
} from "@/lib/supabase/server";

export default async function AdminAboutPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return null;

  const [settings, officeBearers] = await Promise.all([
    getSiteSettings(),
    getOfficeBearers(),
  ]);

  return (
    <AboutSectionEditor
      initialSettings={settings}
      initialOfficers={officeBearers}
    />
  );
}
