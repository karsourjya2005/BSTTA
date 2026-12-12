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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-navy-900">
            Upcoming Tournaments
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage sanctioned tournaments displayed in the Hero spotlight and
            Section 3 (Upcoming Tournaments).
          </p>
        </div>
        <Button
          variant="crimson"
          onClick={() => {
            setForm(createEmptyTournament());
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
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
                      <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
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
                      ? "crimson"
                      : t.status === "Completed"
                      ? "slate"
                      : "gold"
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Tournament Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Slug (auto-generated if blank)
              </label>
              <input
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({ ...f, slug: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 font-mono text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Season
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
                  className="h-10 w-full rounded-lg border border-slate-300 px-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Level
                </label>
                <select
                  value={form.level}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      level: e.target.value as TournamentLevel,
                    }))
                  }
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs"
                >
                  {TOURNAMENT_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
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
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2 text-xs"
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
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, start_date: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                End Date *
              </label>
              <input
                type="date"
                required
                value={form.end_date}
                onChange={(e) =>
                  setForm((f) => ({ ...f, end_date: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Entry Deadline
              </label>
              <input
                type="date"
                value={form.entry_deadline}
                onChange={(e) =>
                  setForm((f) => ({ ...f, entry_deadline: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Host District *
              </label>
              <input
                required
                value={form.host_district}
                onChange={(e) =>
                  setForm((f) => ({ ...f, host_district: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Venue *
              </label>
              <input
                required
                value={form.venue}
                onChange={(e) =>
                  setForm((f) => ({ ...f, venue: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                City *
              </label>
              <input
                required
                value={form.city}
                onChange={(e) =>
                  setForm((f) => ({ ...f, city: e.target.value }))
                }
                className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Categories Included
            </label>
            <div className="flex flex-wrap gap-1.5">
              {AGE_CATEGORIES.map((cat) => {
                const selected = form.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                      selected
                        ? "bg-navy-900 text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 p-3 text-sm"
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

          <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) =>
                setForm((f) => ({ ...f, is_featured: e.target.checked }))
              }
              className="h-4 w-4 rounded"
            />
            Feature in the Homepage Hero spotlight
          </label>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="crimson" loading={saving}>
              Save Tournament
            </Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
