"use client";

import * as React from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Medal,
  Trophy,
} from "lucide-react";
import { formatIndianDate } from "@/lib/utils";
import type {
  CategoryPodium,
  Tournament,
  TournamentResult,
} from "@/types/database";

interface CompletedEventRecord {
  id: string;
  eventTitle: string;
  eventDate: string;
  venue: string;
  podiums: CategoryPodium[];
  resultPdfUrl: string | null;
  drawsPdfUrl: string | null;
}

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function getTodayIstIso(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function buildPodiumsFromResult(res: TournamentResult): CategoryPodium[] {
  if (Array.isArray(res.category_podiums) && res.category_podiums.length > 0) {
    return res.category_podiums;
  }

  const fallback: CategoryPodium[] = [];
  if (res.men_winner) {
    fallback.push({
      category: res.men_winner.toLowerCase().includes("team")
        ? "Men's Team"
        : "Men's Singles",
      winner: res.men_winner,
      first_runner_up: "-",
      second_runner_up: "-",
    });
  }
  if (res.women_winner) {
    fallback.push({
      category: res.women_winner.toLowerCase().includes("team")
        ? "Women's Team"
        : "Women's Singles",
      winner: res.women_winner,
      first_runner_up: "-",
      second_runner_up: "-",
    });
  }
  return fallback;
}

function hasRealWinners(ev: CompletedEventRecord): boolean {
  return ev.podiums.some(
    (p) =>
      p.winner.trim().length > 0 &&
      !p.winner.toLowerCase().includes("see official")
  );
}

export function ResultsSection({
  results,
  tournaments = [],
}: {
  results: TournamentResult[];
  tournaments?: Tournament[];
}) {
  const completedEvents = React.useMemo<CompletedEventRecord[]>(() => {
    const todayIso = getTodayIstIso();
    const list: CompletedEventRecord[] = [];
    const linkedIds = new Set<string>();
    const seenTitles = new Set<string>();

    for (const res of results) {
      if (res.tournament_id) linkedIds.add(res.tournament_id);
      seenTitles.add(normalizeTitle(res.event_title));

      list.push({
        id: res.id,
        eventTitle: res.event_title.replace(/—/g, "-"),
        eventDate: res.event_date,
        venue: res.venue.replace(/—/g, "-"),
        podiums: buildPodiumsFromResult(res),
        resultPdfUrl: res.result_pdf_url,
        drawsPdfUrl: res.draws_pdf_url,
      });
    }

    for (const t of tournaments) {
      const isFinished = t.status === "Completed" || t.end_date < todayIso;
      if (!isFinished) continue;

      const normTitle = normalizeTitle(t.title);
      if (linkedIds.has(t.id) || seenTitles.has(normTitle)) continue;

      seenTitles.add(normTitle);
      list.push({
        id: `auto-${t.id}`,
        eventTitle: t.title.replace(/—/g, "-"),
        eventDate: t.end_date,
        venue: `${t.venue}, ${t.city}`,
        podiums: (t.categories ?? []).map((cat) => ({
          category: cat,
          winner: "",
          first_runner_up: "",
          second_runner_up: "",
        })),
        resultPdfUrl: null,
        drawsPdfUrl: null,
      });
    }

    return list.sort(
      (a, b) =>
        new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()
    );
  }, [results, tournaments]);

  const defaultEventId = React.useMemo(() => {
    return (
      completedEvents.find(hasRealWinners)?.id ?? completedEvents[0]?.id ?? ""
    );
  }, [completedEvents]);

  const [selectedEventId, setSelectedEventId] =
    React.useState<string>(defaultEventId);
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All");

  const activeEvent =
    completedEvents.find((e) => e.id === selectedEventId) ??
    completedEvents[0] ??
    null;

  React.useEffect(() => {
    setSelectedCategory("All");
  }, [activeEvent?.id]);

  const categories = React.useMemo(() => {
    if (!activeEvent) return [];
    return Array.from(
      new Set(activeEvent.podiums.map((p) => p.category).filter(Boolean))
    );
  }, [activeEvent]);

  const visiblePodiums = React.useMemo(() => {
    if (!activeEvent) return [];
    if (selectedCategory === "All") return activeEvent.podiums;
    return activeEvent.podiums.filter((p) => p.category === selectedCategory);
  }, [activeEvent, selectedCategory]);

  const hasWinners = visiblePodiums.some((p) => p.winner.trim().length > 0);

  return (
    <section
      id="results"
      className="scroll-mt-16 border-t border-slate-100 bg-white py-10 sm:scroll-mt-24 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Compact Header + Event & Category Selectors */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 sm:px-4 sm:py-1.5 sm:text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                Results
              </span>
              <h2 className="mt-2.5 text-2xl font-medium tracking-tight text-[#0D1526] sm:mt-3.5 sm:text-3xl lg:text-4xl">
                Tournament results
              </h2>
            </div>

            {hasWinners && visiblePodiums.length > 1 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 md:hidden">
                Swipe
                <ChevronRight className="h-3.5 w-3.5 animate-nudge-x text-[#3B82F6]" />
              </span>
            )}
          </div>

          {completedEvents.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:flex sm:items-center sm:gap-3">
              <div className="relative">
                <label htmlFor="result-event-select" className="sr-only">
                  Select tournament
                </label>
                <select
                  id="result-event-select"
                  value={activeEvent?.id ?? ""}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="h-10 w-full appearance-none rounded-full border border-slate-200 bg-[#F5F7FA] pl-3.5 pr-9 text-xs font-medium text-[#0D1526] transition hover:border-slate-300 focus:border-[#3B82F6] focus:bg-white focus:outline-none sm:h-11 sm:w-[320px] sm:pl-4 sm:pr-10 sm:text-sm cursor-pointer"
                >
                  {completedEvents.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.eventTitle} ({formatIndianDate(ev.eventDate)})
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>

              {categories.length > 1 && (
                <div className="relative">
                  <label htmlFor="result-category-select" className="sr-only">
                    Select category
                  </label>
                  <select
                    id="result-category-select"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="h-10 w-full appearance-none rounded-full border border-slate-200 bg-white pl-3.5 pr-9 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-[#3B82F6] focus:outline-none sm:h-11 sm:w-[200px] sm:pl-4 sm:pr-10 sm:text-sm cursor-pointer"
                  >
                    <option value="All">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results Container */}
        {!activeEvent ? (
          <div className="mt-5 rounded-2xl bg-[#F5F7FA] p-8 text-center text-xs text-slate-500 sm:mt-8 sm:rounded-3xl sm:text-sm">
            Completed tournament results will appear here automatically.
          </div>
        ) : (
          <div className="mt-5 rounded-2xl bg-[#F5F7FA] p-4 sm:mt-8 sm:rounded-3xl sm:p-7">
            {/* Compact Event Title Bar */}
            <div className="flex flex-col justify-between gap-2.5 pb-4 sm:flex-row sm:items-center sm:pb-5">
              <div>
                <h3 className="text-base font-semibold text-[#0D1526] sm:text-xl">
                  {activeEvent.eventTitle}
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums sm:text-xs">
                  {formatIndianDate(activeEvent.eventDate)} · {activeEvent.venue}
                </p>
              </div>

              {(activeEvent.resultPdfUrl || activeEvent.drawsPdfUrl) && (
                <div className="flex items-center gap-2">
                  {activeEvent.resultPdfUrl && (
                    <a
                      href={activeEvent.resultPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#0D1526] px-3.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#1a2845] sm:px-4 sm:py-2 sm:text-xs"
                    >
                      Results PDF
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8]" />
                    </a>
                  )}
                  {activeEvent.drawsPdfUrl && (
                    <a
                      href={activeEvent.drawsPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#0D1526] transition hover:border-[#0D1526] sm:px-4 sm:py-2 sm:text-xs"
                    >
                      Draws PDF
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {!hasWinners ? (
              <div className="rounded-2xl bg-white px-5 py-8 text-center text-xs text-slate-500 sm:text-sm">
                Winners for this tournament are being verified and will be
                updated shortly.
              </div>
            ) : (
              <>
                {/* Mobile View: 2-Card Side-Scroll Podium Cards */}
                <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 pr-4 md:hidden">
                  {visiblePodiums.map((row, idx) => (
                    <div
                      key={`${activeEvent.id}-mob-${row.category}-${idx}`}
                      className="w-[48%] min-w-[172px] shrink-0 snap-start rounded-2xl bg-white p-3.5 shadow-2xs"
                    >
                      <p className="truncate border-b border-slate-100 pb-2 text-xs font-semibold text-[#0D1526]">
                        {row.category}
                      </p>

                      <dl className="mt-2.5 space-y-2 text-[11px]">
                        <div>
                          <dt className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                            <Trophy className="h-3 w-3 text-amber-500" />
                            Winner
                          </dt>
                          <dd className="mt-0.5 line-clamp-2 font-semibold text-[#0D1526]">
                            {row.winner || "-"}
                          </dd>
                        </div>

                        <div>
                          <dt className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-400">
                            <Medal className="h-3 w-3 text-slate-400" />
                            Runner-Up
                          </dt>
                          <dd className="mt-0.5 line-clamp-2 text-slate-700">
                            {row.first_runner_up || "-"}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  ))}
                </div>

                {/* Tablet/Desktop View: Crisp 3-Column Table */}
                <div className="hidden overflow-hidden rounded-2xl bg-white md:block">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                      <thead>
                        <tr className="text-xs font-medium text-slate-500">
                          <th className="px-5 py-4">Category</th>
                          <th className="px-5 py-4">
                            <span className="inline-flex items-center gap-1.5 text-[#0D1526]">
                              <Trophy className="h-3.5 w-3.5 text-amber-500" />
                              Winner
                            </span>
                          </th>
                          <th className="px-5 py-4">
                            <span className="inline-flex items-center gap-1.5 text-[#0D1526]">
                              <Medal className="h-3.5 w-3.5 text-slate-400" />
                              Runner-Up
                            </span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {visiblePodiums.map((row, idx) => (
                          <tr
                            key={`${activeEvent.id}-${row.category}-${idx}`}
                            className="transition hover:bg-[#F5F7FA]/60"
                          >
                            <td className="px-5 py-4 font-medium text-[#0D1526] whitespace-nowrap">
                              {row.category}
                            </td>
                            <td className="px-5 py-4 font-semibold text-[#0D1526]">
                              {row.winner || "-"}
                            </td>
                            <td className="px-5 py-4 text-slate-700">
                              {row.first_runner_up || "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
