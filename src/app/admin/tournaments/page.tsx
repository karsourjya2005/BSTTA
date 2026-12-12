"use client";

import * as React from "react";
import { Plus, Star } from "lucide-react";
import { deleteTournament, saveTournament } from "@/actions/tournaments";
import { FileUploader } from "@/components/admin/FileUploader";
import { RichDataTable } from "@/components/admin/RichDataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { formatDateRange } from "@/lib/utils";
import {
  AGE_CATEGORIES,
  TOURNAMENT_LEVELS,
  TOURNAMENT_STATUSES,
  type Tournament,
  type TournamentLevel,
  type TournamentStatus,
} from "@/types/database";

const createEmptyTournament = () => ({
  id: undefined as string | undefined,
  title: "",
  slug: "",
  season_year: new Date().getFullYear(),
  level: "State Ranking" as TournamentLevel,
  status: "Upcoming" as TournamentStatus,
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date().toISOString().slice(0, 10),
  entry_deadline: "",
  venue: "",
  city: "",
  host_district: "Kolkata",
  categories: ["Men", "Women", "U-19 Boys", "U-19 Girls"] as string[],
  banner_url: "/images/default-banner.jpg",
  description: "",
  prospectus_url: "",
  is_featured: false,
});

export default function AdminTournamentsPage() {
  const { toast, showToast, dismissToast } = useToast();
  const [tournaments, setTournaments] = React.useState<Tournament[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState(createEmptyTournament);

  const loadTournaments = React.useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data } = await supabase
        .from("tournaments")
        .select("*")
        .order("start_date", { ascending: true });
      setTournaments((data ?? []) as Tournament[]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadTournaments();
  }, [loadTournaments]);

  const openEdit = (t: Tournament) => {
    setForm({
      id: t.id,
      title: t.title,
      slug: t.slug,
      season_year: t.season_year,
      level: t.level,
      status: t.status,
      start_date: t.start_date,
      end_date: t.end_date,
      entry_deadline: t.entry_deadline ?? "",
      venue: t.venue,
      city: t.city,
      host_district: t.host_district,
      categories: t.categories ?? [],
      banner_url: t.banner_url ?? "",
      description: t.description,
      prospectus_url: t.prospectus_url ?? "",
      is_featured: t.is_featured,
    });
    setModalOpen(true);
  };

  const toggleCategory = (cat: string) => {
    setForm((f) => ({
      ...f,
      categories: f.categories.includes(cat)
        ? f.categories.filter((c) => c !== cat)
        : [...f.categories, cat],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveTournament({
      ...form,
      season_year: Number(form.season_year),
      entry_deadline: form.entry_deadline || null,
    });
    setSaving(false);
    if (!res.success) {
      showToast(res.error ?? "Save failed.", "error");
      return;
    }
    showToast(res.message ?? "Tournament saved.", "success");
    setModalOpen(false);
    await loadTournaments();
  };

  const handleDelete = async (t: Tournament) => {
    if (!window.confirm(`Delete tournament "${t.title}"?`)) return;
    const res = await deleteTournament(t.id);
    if (!res.success) {
      showToast(res.error ?? "Delete failed.", "error");
      return;
    }
    showToast("Tournament deleted.", "success");
    await loadTournaments();
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            Section 4 · Tournaments
          </span>
          <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0D1526] sm:text-3xl sm:font-medium">
            Tournaments &amp; Posters
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
            Add posters, dates, venues, and brochure PDFs. Completed events move
            automatically to Results.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setForm(createEmptyTournament());
            setModalOpen(true);
          }}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 text-[#38BDF8]" />
          Add Tournament
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading tournaments…
        </div>
      ) : (
        <RichDataTable
          rows={tournaments}
          searchPlaceholder="Search tournament, city, or district…"
          searchFilter={(t, q) =>
            t.title.toLowerCase().includes(q) ||
            t.city.toLowerCase().includes(q) ||
            t.host_district.toLowerCase().includes(q)
          }
          onEdit={openEdit}
          onDelete={handleDelete}
          columns={[
            {
              key: "title",
              header: "Tournament",
              render: (t) => (
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-navy-900">
                      {t.title}
                    </span>
                    {t.is_featured && (
                      <Star className="h-3.5 w-3.5 fill-[#3B82F6] text-[#3B82F6]" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {t.venue}, {t.city}
                  </p>
                </div>
              ),
            },
            {
              key: "dates",
              header: "Dates",
              className: "tabular-nums text-xs text-slate-600 whitespace-nowrap",
              render: (t) => formatDateRange(t.start_date, t.end_date),
            },
            {
              key: "level",
              header: "Level",
              render: (t) => <Badge tone="navy">{t.level}</Badge>,
            },
            {
              key: "status",
              header: "Status",
              render: (t) => (
                <Badge
                  tone={
                    t.status === "Registration Open"
                      ? "emerald"
                      : t.status === "Completed"
                      ? "slate"
                      : "sky"
                  }
                >
                  {t.status}
                </Badge>
              ),
            },
          ]}
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Tournament" : "Add Tournament"}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Tournament Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="sm:col-span-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                  Year
                </label>
                <input
                  type="number"
                  required
                  value={form.season_year}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      season_year: Number(e.target.value),
                    }))
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                  Tournament Type
                </label>
                <select
                  value={form.level}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      level: e.target.value as TournamentLevel,
                    }))
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
                >
                  {TOURNAMENT_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      status: e.target.value as TournamentStatus,
                    }))
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
                >
                  {TOURNAMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, start_date: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                End Date *
              </label>
              <input
                type="date"
                required
                value={form.end_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, end_date: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Entry Deadline
              </label>
              <input
                type="date"
                value={form.entry_deadline}
                onChange={(e) =>
                  setForm((f) => ({ ...f, entry_deadline: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Host District *
              </label>
              <input
                required
                value={form.host_district}
                onChange={(e) =>
                  setForm((f) => ({ ...f, host_district: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Venue *
              </label>
              <input
                required
                value={form.venue}
                onChange={(e) =>
                  setForm((f) => ({ ...f, venue: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                City *
              </label>
              <input
                required
                value={form.city}
                onChange={(e) =>
                  setForm((f) => ({ ...f, city: e.target.value }))
                }
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-[#0D1526]">
              Categories Included
            </label>
            <div className="flex flex-wrap gap-2">
              {AGE_CATEGORIES.map((cat) => {
                const selected = form.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`min-h-[34px] rounded-full px-3.5 py-1 text-xs font-semibold transition active:scale-95 cursor-pointer ${
                      selected
                        ? "bg-[#0D1526] text-white"
                        : "border border-slate-200 bg-[#F5F7FA] text-slate-600 hover:bg-slate-200/70"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
              Full Tournament Details *
            </label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
            />
          </div>

          <FileUploader
            label="Tournament Poster Image"
            bucket="banners"
            accept="image/*"
            folder="tournaments"
            value={form.banner_url}
            onChange={(url) => setForm((f) => ({ ...f, banner_url: url }))}
          />

          <FileUploader
            label="Brochure / Prospectus PDF"
            bucket="documents"
            accept="application/pdf"
            folder="prospectus"
            value={form.prospectus_url}
            onChange={(url) =>
              setForm((f) => ({ ...f, prospectus_url: url }))
            }
          />

          <label className="flex items-center gap-2.5 rounded-2xl bg-[#F5F7FA] p-3.5 text-sm font-medium text-[#0D1526] cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) =>
                setForm((f) => ({ ...f, is_featured: e.target.checked }))
              }
              className="h-4 w-4 rounded"
            />
            Highlight this tournament as featured
          </label>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setModalOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={saving}
              className="w-full sm:w-auto"
            >
              Save Tournament
            </Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
