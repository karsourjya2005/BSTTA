"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { updateSiteSettings } from "@/actions/settings";
import { FileUploader } from "@/components/admin/FileUploader";
import { Button } from "@/components/ui/Button";
import { Toast, useToast } from "@/components/ui/Toast";
import type { SiteSettings } from "@/types/database";

export function SiteSettingsForm({ initial }: { initial: SiteSettings }) {
  const { toast, showToast, dismissToast } = useToast();
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    association_name: initial.association_name,
    short_name: initial.short_name,
    affiliation_text: initial.affiliation_text,
    hero_badge: initial.hero_badge,
    hero_title: initial.hero_title,
    hero_subtitle: initial.hero_subtitle,
    hero_banner_url: initial.hero_banner_url ?? "",
    ticker_enabled: initial.ticker_enabled,
    ticker_text: initial.ticker_text,
    ticker_link: initial.ticker_link ?? "#tournaments",
    about_heading: initial.about_heading,
    about_content: initial.about_content,
    heritage_year: initial.heritage_year,
    stat_districts_count: initial.stat_districts_count,
    stat_districts_label: initial.stat_districts_label,
    stat_clubs_count: initial.stat_clubs_count,
    stat_clubs_label: initial.stat_clubs_label,
    stat_players_count: initial.stat_players_count,
    stat_players_label: initial.stat_players_label,
    stat_tournaments_count: initial.stat_tournaments_count,
    stat_tournaments_label: initial.stat_tournaments_label,
    secretariat_address: initial.secretariat_address,
    contact_email: initial.contact_email,
    contact_phone: initial.contact_phone,
    office_hours: initial.office_hours,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateSiteSettings({
      ...form,
      heritage_year: Number(form.heritage_year),
      stat_districts_count: Number(form.stat_districts_count),
      stat_clubs_count: Number(form.stat_clubs_count),
      stat_players_count: Number(form.stat_players_count),
      stat_tournaments_count: Number(form.stat_tournaments_count),
      hero_banner_url: form.hero_banner_url || null,
      ticker_link: form.ticker_link || null,
    });
    setSaving(false);

    if (!res.success) {
      showToast(res.error ?? "Failed to update settings.", "error");
      return;
    }
    showToast(res.message ?? "Site settings updated.", "success");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
    >
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-navy-900">
            Site Settings, Hero &amp; About Us Stats
          </h2>
          <p className="text-xs text-slate-500">
            Updates the public Navbar ticker, Hero banner, Section 1 (About Us +
            4 stat cards), and Section 6 (Secretariat Contact).
          </p>
        </div>
        <Button type="submit" variant="crimson" loading={saving}>
          <Save className="h-4 w-4" />
          Save Settings
        </Button>
      </div>

      {/* Hero & Ticker */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Association Name
          </label>
          <input
            required
            value={form.association_name}
            onChange={(e) =>
              setForm((f) => ({ ...f, association_name: e.target.value }))
            }
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Short Name
            </label>
            <input
              required
              value={form.short_name}
              onChange={(e) =>
                setForm((f) => ({ ...f, short_name: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Est. Year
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
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Affiliation Line
          </label>
          <input
            required
            value={form.affiliation_text}
            onChange={(e) =>
              setForm((f) => ({ ...f, affiliation_text: e.target.value }))
            }
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Hero Badge
          </label>
          <input
            required
            value={form.hero_badge}
            onChange={(e) =>
              setForm((f) => ({ ...f, hero_badge: e.target.value }))
            }
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Ticker Anchor / Link
          </label>
          <input
            value={form.ticker_link}
            onChange={(e) =>
              setForm((f) => ({ ...f, ticker_link: e.target.value }))
            }
            placeholder="#tournaments"
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Hero Headline
          </label>
          <input
            required
            value={form.hero_title}
            onChange={(e) =>
              setForm((f) => ({ ...f, hero_title: e.target.value }))
            }
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Hero Subtitle
          </label>
          <textarea
            rows={2}
            required
            value={form.hero_subtitle}
            onChange={(e) =>
              setForm((f) => ({ ...f, hero_subtitle: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <FileUploader
            label="Hero Banner Image"
            bucket="banners"
            accept="image/*"
            folder="hero"
            value={form.hero_banner_url}
            onChange={(url) => setForm((f) => ({ ...f, hero_banner_url: url }))}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
            <input
              type="checkbox"
              checked={form.ticker_enabled}
              onChange={(e) =>
                setForm((f) => ({ ...f, ticker_enabled: e.target.checked }))
              }
              className="h-4 w-4 rounded"
            />
            Show Live Official Bulletin Ticker
          </label>
          <input
            value={form.ticker_text}
            onChange={(e) =>
              setForm((f) => ({ ...f, ticker_text: e.target.value }))
            }
            placeholder="Ticker announcement text…"
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
          />
        </div>
      </div>

      {/* Section 1: About Us & 4 Stat Cards */}
      <div className="space-y-4 border-t border-slate-200 pt-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
          Section 1 · About Us &amp; Key Statistics
        </h3>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
            About Us Heading
          </label>
          <input
            required
            value={form.about_heading}
            onChange={(e) =>
              setForm((f) => ({ ...f, about_heading: e.target.value }))
            }
            className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
            About Us Narrative (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={5}
            required
            value={form.about_content}
            onChange={(e) =>
              setForm((f) => ({ ...f, about_content: e.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 p-3 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              Stat 1 Count
            </label>
            <input
              type="number"
              min={0}
              value={form.stat_districts_count}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  stat_districts_count: Number(e.target.value),
                }))
              }
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-bold tabular-nums"
            />
            <input
              value={form.stat_districts_label}
              onChange={(e) =>
                setForm((f) => ({ ...f, stat_districts_label: e.target.value }))
              }
              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              Stat 2 Count
            </label>
            <input
              type="number"
              min={0}
              value={form.stat_clubs_count}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  stat_clubs_count: Number(e.target.value),
                }))
              }
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-bold tabular-nums"
            />
            <input
              value={form.stat_clubs_label}
              onChange={(e) =>
                setForm((f) => ({ ...f, stat_clubs_label: e.target.value }))
              }
              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              Stat 3 Count
            </label>
            <input
              type="number"
              min={0}
              value={form.stat_players_count}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  stat_players_count: Number(e.target.value),
                }))
              }
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-bold tabular-nums"
            />
            <input
              value={form.stat_players_label}
              onChange={(e) =>
                setForm((f) => ({ ...f, stat_players_label: e.target.value }))
              }
              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
            <label className="block text-[11px] font-bold uppercase text-slate-500">
              Stat 4 Count
            </label>
            <input
              type="number"
              min={0}
              value={form.stat_tournaments_count}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  stat_tournaments_count: Number(e.target.value),
                }))
              }
              className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-bold tabular-nums"
            />
            <input
              value={form.stat_tournaments_label}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  stat_tournaments_label: e.target.value,
                }))
              }
              className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Section 6: Secretariat Contact */}
      <div className="space-y-4 border-t border-slate-200 pt-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">
          Section 6 · Secretariat Contact Info
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Secretariat Address
            </label>
            <input
              required
              value={form.secretariat_address}
              onChange={(e) =>
                setForm((f) => ({ ...f, secretariat_address: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Official Email
            </label>
            <input
              type="email"
              required
              value={form.contact_email}
              onChange={(e) =>
                setForm((f) => ({ ...f, contact_email: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Official Phone
            </label>
            <input
              required
              value={form.contact_phone}
              onChange={(e) =>
                setForm((f) => ({ ...f, contact_phone: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Office Hours
            </label>
            <input
              required
              value={form.office_hours}
              onChange={(e) =>
                setForm((f) => ({ ...f, office_hours: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
        </div>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </form>
  );
}
