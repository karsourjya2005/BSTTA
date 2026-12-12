"use client";

import * as React from "react";
import { Check, Info, LayoutTemplate, PhoneCall, Save } from "lucide-react";
import { updateSiteSettings } from "@/actions/settings";
import { FileUploader } from "@/components/admin/FileUploader";
import { Button } from "@/components/ui/Button";
import { Toast, useToast } from "@/components/ui/Toast";
import type { SiteSettings } from "@/types/database";

const SETTINGS_TABS = [
  { id: "banner", label: "Top Banner", icon: LayoutTemplate },
  { id: "about", label: "About Us", icon: Info },
  { id: "contact", label: "Contact Info", icon: PhoneCall },
] as const;

type SettingsTab = (typeof SETTINGS_TABS)[number]["id"];

export function SiteSettingsForm({ initial }: { initial: SiteSettings }) {
  const { toast, showToast, dismissToast } = useToast();
  const [activeTab, setActiveTab] = React.useState<SettingsTab>("banner");
  const [saving, setSaving] = React.useState(false);
  const [savedRecently, setSavedRecently] = React.useState(false);

  const initialParts = initial.about_content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const [form, setForm] = React.useState({
    association_name: initial.association_name,
    short_name: initial.short_name,
    affiliation_text: initial.affiliation_text,
    hero_badge: initial.hero_badge,
    hero_title: initial.hero_title,
    hero_subtitle: initial.hero_subtitle,
    hero_banner_url: initial.hero_banner_url ?? "",
    heritage_year: initial.heritage_year,
    who_we_are: initialParts[0] ?? "",
    our_mission: initialParts[1] ?? "",
    secretariat_address: initial.secretariat_address,
    contact_email: initial.contact_email,
    contact_phone: initial.contact_phone,
    office_hours: initial.office_hours,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedRecently(false);

    const combinedAbout = [form.who_we_are.trim(), form.our_mission.trim()]
      .filter(Boolean)
      .join("\n\n");

    const res = await updateSiteSettings({
      association_name: form.association_name,
      short_name: form.short_name,
      affiliation_text: form.affiliation_text,
      hero_badge: `Official State Governing Body · Est. ${form.heritage_year}`,
      hero_title: form.hero_title,
      hero_subtitle: form.hero_subtitle,
      hero_banner_url: form.hero_banner_url || null,
      ticker_enabled: initial.ticker_enabled,
      ticker_text: initial.ticker_text,
      ticker_link: initial.ticker_link,
      about_heading: initial.about_heading || "About BSTTA",
      about_content: combinedAbout || initial.about_content,
      heritage_year: Number(form.heritage_year),
      stat_districts_count: initial.stat_districts_count,
      stat_districts_label: initial.stat_districts_label,
      stat_clubs_count: initial.stat_clubs_count,
      stat_clubs_label: initial.stat_clubs_label,
      stat_players_count: initial.stat_players_count,
      stat_players_label: initial.stat_players_label,
      stat_tournaments_count: initial.stat_tournaments_count,
      stat_tournaments_label: initial.stat_tournaments_label,
      secretariat_address: form.secretariat_address,
      contact_email: form.contact_email,
      contact_phone: form.contact_phone,
      office_hours: form.office_hours,
    });

    setSaving(false);

    if (!res.success) {
      showToast(res.error ?? "Could not save changes.", "error");
      return;
    }

    setSavedRecently(true);
    showToast("Changes published to the live website.", "success");
    window.setTimeout(() => setSavedRecently(false), 3000);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-7"
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-[#0D1526]">
            Edit Website Information
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Update the text, cover photo, About section, and office contact
            details shown on the public website.
          </p>
        </div>

        <Button type="submit" variant="primary" loading={saving}>
          {savedRecently ? (
            <>
              <Check className="h-4 w-4 text-[#38BDF8]" />
              Saved!
            </>
          ) : (
            <>
              <Save className="h-4 w-4 text-[#38BDF8]" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* Simple 3-Tab Switcher */}
      <div className="mt-5 flex flex-wrap gap-2">
        {SETTINGS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition cursor-pointer ${
                active
                  ? "bg-[#0D1526] text-white"
                  : "bg-[#F5F7FA] text-slate-600 hover:bg-slate-200/70 hover:text-[#0D1526]"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 ${
                  active ? "text-[#38BDF8]" : "text-[#3B82F6]"
                }`}
              />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Top Banner */}
      {activeTab === "banner" && (
        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Main Homepage Headline
            </label>
            <input
              required
              value={form.hero_title}
              onChange={(e) =>
                setForm((f) => ({ ...f, hero_title: e.target.value }))
              }
              placeholder="Advancing Table Tennis Across West Bengal"
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Short Description (1 to 2 sentences below the headline)
            </label>
            <textarea
              rows={2}
              required
              value={form.hero_subtitle}
              onChange={(e) =>
                setForm((f) => ({ ...f, hero_subtitle: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <FileUploader
            label="First Cover Photo (Hero Slider)"
            bucket="banners"
            accept="image/*"
            folder="hero"
            value={form.hero_banner_url}
            onChange={(url) => setForm((f) => ({ ...f, hero_banner_url: url }))}
            helperText="Additional photos in the homepage slider are automatically taken from your Photos tab."
          />
        </div>
      )}

      {/* Tab 2: About Us */}
      {activeTab === "about" && (
        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Full Association Name
              </label>
              <input
                required
                value={form.association_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, association_name: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
                Year Founded (Est.)
              </label>
              <input
                type="number"
                required
                value={form.heritage_year}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    heritage_year: Number(e.target.value),
                  }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Who We Are
            </label>
            <textarea
              rows={3}
              required
              value={form.who_we_are}
              onChange={(e) =>
                setForm((f) => ({ ...f, who_we_are: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Our Mission
            </label>
            <textarea
              rows={3}
              value={form.our_mission}
              onChange={(e) =>
                setForm((f) => ({ ...f, our_mission: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Tab 3: Contact Info */}
      {activeTab === "contact" && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Secretariat Office Address
            </label>
            <input
              required
              value={form.secretariat_address}
              onChange={(e) =>
                setForm((f) => ({ ...f, secretariat_address: e.target.value }))
              }
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Official Email
            </label>
            <input
              type="email"
              required
              value={form.contact_email}
              onChange={(e) =>
                setForm((f) => ({ ...f, contact_email: e.target.value }))
              }
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Official Phone Number
            </label>
            <input
              required
              value={form.contact_phone}
              onChange={(e) =>
                setForm((f) => ({ ...f, contact_phone: e.target.value }))
              }
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-[#0D1526]">
              Office Hours
            </label>
            <input
              required
              value={form.office_hours}
              onChange={(e) =>
                setForm((f) => ({ ...f, office_hours: e.target.value }))
              }
              className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        </div>
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
    </form>
  );
}
