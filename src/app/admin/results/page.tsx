"use client";

import * as React from "react";
import { FileDown, Plus, Trash2 } from "lucide-react";
import { deleteResult, saveResult } from "@/actions/results";
import { FileUploader } from "@/components/admin/FileUploader";
import { RichDataTable } from "@/components/admin/RichDataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Toast, useToast } from "@/components/ui/Toast";
import { createClient } from "@/lib/supabase/client";
import { formatIndianDate } from "@/lib/utils";
import type {
  CategoryPodium,
  Tournament,
  TournamentResult,
} from "@/types/database";

const STANDARD_CATEGORIES = [
  "Men's Singles",
  "Women's Singles",
  "Youth Boys",
  "Youth Girls",
  "Sub-Junior Boys",
  "Sub-Junior Girls",
  "Cadet Boys",
  "Cadet Girls",
  "Nursery",
];

const createEmptyPodium = (category = ""): CategoryPodium => ({
  category,
  winner: "",
  first_runner_up: "",
  second_runner_up: "",
});

const createEmptyResult = () => ({
  id: undefined as string | undefined,
  tournament_id: "" as string,
  event_title: "",
  season_year: new Date().getFullYear(),
  event_date: new Date().toISOString().slice(0, 10),
  venue: "",
  category: "State Ranking",
  category_podiums: [
    createEmptyPodium("Men's Singles"),
    createEmptyPodium("Women's Singles"),
  ] as CategoryPodium[],
  highlights: "",
  result_pdf_url: "",
  draws_pdf_url: "",
  is_published: true,
});

export default function AdminResultsPage() {
  const { toast, showToast, dismissToast } = useToast();
  const [results, setResults] = React.useState<TournamentResult[]>([]);
  const [tournaments, setTournaments] = React.useState<Tournament[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState(createEmptyResult);

  const loadData = React.useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const [resQuery, tournQuery] = await Promise.all([
        supabase
          .from("results")
          .select("*")
          .order("event_date", { ascending: false }),
        supabase
          .from("tournaments")
          .select("*")
          .order("end_date", { ascending: false }),
      ]);
      setResults((resQuery.data ?? []) as TournamentResult[]);
      setTournaments((tournQuery.data ?? []) as Tournament[]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectTournament = (tournamentId: string) => {
    const match = tournaments.find((t) => t.id === tournamentId);
    if (!match) {
      setForm((f) => ({ ...f, tournament_id: "" }));
      return;
    }

    const prefilledPodiums =
      match.categories && match.categories.length > 0
        ? match.categories.map((cat) => createEmptyPodium(cat))
        : [
            createEmptyPodium("Men's Singles"),
            createEmptyPodium("Women's Singles"),
          ];

    setForm((f) => ({
      ...f,
      tournament_id: match.id,
      event_title: match.title,
      season_year: match.season_year,
      event_date: match.end_date,
      venue: `${match.venue}, ${match.city}`,
      category: match.level,
      category_podiums:
        f.category_podiums.some((p) => p.winner.trim().length > 0)
          ? f.category_podiums
          : prefilledPodiums,
    }));
  };

  const openEdit = (r: TournamentResult) => {
    const existingPodiums: CategoryPodium[] =
      Array.isArray(r.category_podiums) && r.category_podiums.length > 0
        ? r.category_podiums
        : [
            ...(r.men_winner
              ? [
                  {
                    category: "Men's Singles",
                    winner: r.men_winner,
                    first_runner_up: "",
                    second_runner_up: "",
                  },
                ]
              : []),
            ...(r.women_winner
              ? [
                  {
                    category: "Women's Singles",
                    winner: r.women_winner,
                    first_runner_up: "",
                    second_runner_up: "",
                  },
                ]
              : []),
          ];

    setForm({
      id: r.id,
      tournament_id: r.tournament_id ?? "",
      event_title: r.event_title,
      season_year: r.season_year,
      event_date: r.event_date,
      venue: r.venue,
      category: r.category,
      category_podiums:
        existingPodiums.length > 0
          ? existingPodiums
          : [createEmptyPodium("Men's Singles")],
      highlights: r.highlights ?? "",
      result_pdf_url: r.result_pdf_url ?? "",
      draws_pdf_url: r.draws_pdf_url ?? "",
      is_published: r.is_published,
    });
    setModalOpen(true);
  };

  const updatePodiumRow = (
    idx: number,
    field: keyof CategoryPodium,
    value: string
  ) => {
    setForm((f) => ({
      ...f,
      category_podiums: f.category_podiums.map((row, i) =>
        i === idx ? { ...row, [field]: value } : row
      ),
    }));
  };

  const addPodiumRow = () => {
    setForm((f) => ({
      ...f,
      category_podiums: [...f.category_podiums, createEmptyPodium("")],
    }));
  };

  const loadStandardCategories = () => {
    setForm((f) => {
      const existingNames = new Set(
        f.category_podiums.map((p) => p.category.toLowerCase())
      );
      const additions = STANDARD_CATEGORIES.filter(
        (c) => !existingNames.has(c.toLowerCase())
      ).map((c) => createEmptyPodium(c));
      return {
        ...f,
        category_podiums: [...f.category_podiums, ...additions],
      };
    });
  };

  const removePodiumRow = (idx: number) => {
    setForm((f) => ({
      ...f,
      category_podiums: f.category_podiums.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveResult({
      id: form.id,
      tournament_id: form.tournament_id || null,
      event_title: form.event_title,
      season_year: Number(form.season_year),
      event_date: form.event_date,
      venue: form.venue,
      category: form.category,
      category_podiums: form.category_podiums,
      highlights: form.highlights,
      result_pdf_url: form.result_pdf_url || null,
      draws_pdf_url: form.draws_pdf_url || null,
      is_published: form.is_published,
    });
    setSaving(false);
    if (!res.success) {
      showToast(res.error ?? "Save failed.", "error");
      return;
    }
    showToast(res.message ?? "Result published.", "success");
    setModalOpen(false);
    await loadData();
  };

  const handleDelete = async (r: TournamentResult) => {
    if (!window.confirm(`Delete result "${r.event_title}"?`)) return;
    const res = await deleteResult(r.id);
    if (!res.success) {
      showToast(res.error ?? "Delete failed.", "error");
      return;
    }
    showToast("Result deleted.", "success");
    await loadData();
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col justify-between gap-3.5 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            Section 5 · Results
          </span>
          <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0D1526] sm:text-3xl sm:font-medium">
            Tournament Winners &amp; PDFs
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
            Finished tournaments appear automatically. Tap Edit to enter Winner
            and Runner-Up names.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setForm(createEmptyResult());
            setModalOpen(true);
          }}
          className="w-full sm:w-auto"
        >
          <Plus className="h-4 w-4 text-[#38BDF8]" />
          Add Results
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading results…
        </div>
      ) : (
        <RichDataTable
          rows={results}
          searchPlaceholder="Search event, venue, or category winner…"
          searchFilter={(r, q) =>
            r.event_title.toLowerCase().includes(q) ||
            r.venue.toLowerCase().includes(q) ||
            (r.category_podiums ?? []).some(
              (p) =>
                p.category.toLowerCase().includes(q) ||
                p.winner.toLowerCase().includes(q) ||
                p.first_runner_up.toLowerCase().includes(q) ||
                p.second_runner_up.toLowerCase().includes(q)
            )
          }
          onEdit={openEdit}
          onDelete={handleDelete}
          columns={[
            {
              key: "event",
              header: "Tournament Event",
              render: (r) => (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-navy-900">
                      {r.event_title}
                    </span>
                    {r.result_pdf_url && (
                      <a
                        href={r.result_pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open Result PDF"
                        className="text-[#3B82F6] hover:text-[#0D1526]"
                      >
                        <FileDown className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{r.venue}</p>
                </div>
              ),
            },
            {
              key: "podiums",
              header: "Category Podiums",
              render: (r) => {
                const count = (r.category_podiums ?? []).filter(
                  (p) => p.winner.trim().length > 0
                ).length;
                return (
                  <Badge tone={count > 0 ? "navy" : "amber"}>
                    {count > 0
                      ? `${count} ${count === 1 ? "Category" : "Categories"} Filled`
                      : "Needs Winners"}
                  </Badge>
                );
              },
            },
            {
              key: "date",
              header: "Date",
              className:
                "tabular-nums text-xs text-slate-600 whitespace-nowrap",
              render: (r) => formatIndianDate(r.event_date),
            },
            {
              key: "status",
              header: "Status",
              render: (r) => (
                <Badge tone={r.is_published ? "emerald" : "slate"}>
                  {r.is_published ? "Published" : "Draft"}
                </Badge>
              ),
            },
          ]}
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? "Edit Tournament Results" : "Publish Tournament Results"}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Optional Link to Existing Tournament */}
          {tournaments.length > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-[#F5F7FA] p-3.5">
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Auto-Fill from Tournament (Optional)
              </label>
              <select
                value={form.tournament_id}
                onChange={(e) => handleSelectTournament(e.target.value)}
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              >
                <option value="">Select a tournament to link...</option>
                {tournaments.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.status} · {formatIndianDate(t.end_date)})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                Event Title *
              </label>
              <input
                required
                value={form.event_title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, event_title: e.target.value }))
                }
                placeholder="e.g. Saroj Ghosh Memorial"
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
              />
            </div>

            <div className="sm:col-span-2">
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

            <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                  Season Year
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
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={form.event_date}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, event_date: e.target.value }))
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base tabular-nums text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
                  Event Type
                </label>
                <input
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Multi-Category Podium Builder */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F5F7FA] p-3.5 sm:p-4">
            <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-semibold text-[#0D1526]">
                  Category Winners (Winner &amp; Runner-Up)
                </h3>
                <p className="text-xs text-slate-500">
                  Add one row per category played in this tournament.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={loadStandardCategories}
                >
                  + Standard Categories
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={addPodiumRow}
                >
                  <Plus className="h-3.5 w-3.5 text-[#38BDF8]" />
                  Add Row
                </Button>
              </div>
            </div>

            <div className="space-y-2.5">
              {form.category_podiums.map((row, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 sm:grid-cols-12"
                >
                  <input
                    value={row.category}
                    onChange={(e) =>
                      updatePodiumRow(idx, "category", e.target.value)
                    }
                    placeholder="Category (e.g. Men's Singles)"
                    className="h-10 rounded-xl border border-slate-200 px-3 text-base font-semibold text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:col-span-4 sm:text-xs"
                  />
                  <input
                    value={row.winner}
                    onChange={(e) =>
                      updatePodiumRow(idx, "winner", e.target.value)
                    }
                    placeholder="Winner (Name & District)"
                    className="h-10 rounded-xl border border-slate-200 px-3 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:col-span-4 sm:text-xs"
                  />
                  <div className="flex items-center gap-2 sm:col-span-4">
                    <input
                      value={row.first_runner_up}
                      onChange={(e) =>
                        updatePodiumRow(idx, "first_runner_up", e.target.value)
                      }
                      placeholder="Runner-Up"
                      className="h-10 w-full rounded-xl border border-slate-200 px-3 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => removePodiumRow(idx)}
                      aria-label="Remove category row"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0D1526]">
              Notes / Summary (Optional)
            </label>
            <textarea
              rows={2}
              value={form.highlights}
              onChange={(e) =>
                setForm((f) => ({ ...f, highlights: e.target.value }))
              }
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-base text-[#0D1526] focus:border-[#3B82F6] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FileUploader
              label="Official Result Sheet PDF"
              bucket="documents"
              accept="application/pdf"
              folder="results"
              value={form.result_pdf_url}
              onChange={(url) =>
                setForm((f) => ({ ...f, result_pdf_url: url }))
              }
            />

            <FileUploader
              label="Final Draws PDF (Optional)"
              bucket="documents"
              accept="application/pdf"
              folder="draws"
              value={form.draws_pdf_url}
              onChange={(url) =>
                setForm((f) => ({ ...f, draws_pdf_url: url }))
              }
            />
          </div>

          <label className="flex items-center gap-2.5 rounded-2xl bg-[#F5F7FA] p-3.5 text-sm font-medium text-[#0D1526] cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) =>
                setForm((f) => ({ ...f, is_published: e.target.checked }))
              }
              className="h-4 w-4 rounded"
            />
            Visible publicly in Results section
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
              Save Results
            </Button>
          </div>
        </form>
      </Modal>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
