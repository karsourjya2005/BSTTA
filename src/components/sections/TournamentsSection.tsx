"use client";

import * as React from "react";
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Clock,
  Download,
  FileText,
  MapPin,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { formatDateRange, formatIndianDate } from "@/lib/utils";
import type { Tournament, TournamentStatus } from "@/types/database";

const STATUS_FILTERS = [
  "All",
  "Upcoming",
  "Registration Open",
  "Completed",
] as const;

function getStatusPillClasses(status: TournamentStatus): string {
  switch (status) {
    case "Registration Open":
      return "bg-[#0D1526] text-white";
    case "Upcoming":
      return "bg-[#3B82F6] text-white";
    case "Ongoing":
      return "bg-emerald-600 text-white";
    case "Completed":
      return "bg-white/95 text-slate-700";
    default:
      return "bg-amber-500 text-white";
  }
}

function getPosterImage(tournament: Tournament, idx: number): string {
  if (
    tournament.banner_url &&
    tournament.banner_url !== "/images/default-banner.jpg"
  ) {
    return tournament.banner_url;
  }
  const fallbacks = [
    "/images/tourn-card-1.jpg",
    "/images/tourn-card-2.jpg",
    "/images/hero-action.jpg",
  ];
  return fallbacks[idx % fallbacks.length];
}

export function TournamentsSection({
  tournaments,
}: {
  tournaments: Tournament[];
}) {
  const [statusFilter, setStatusFilter] =
    React.useState<(typeof STATUS_FILTERS)[number]>("All");
  const [selected, setSelected] = React.useState<{
    tournament: Tournament;
    posterUrl: string;
  } | null>(null);

  const filtered = React.useMemo(() => {
    if (statusFilter === "All") return tournaments;
    return tournaments.filter((t) => t.status === statusFilter);
  }, [tournaments, statusFilter]);

  return (
    <section
      id="tournaments"
      className="scroll-mt-16 border-t border-slate-100 bg-[#F5F7FA]/65 py-10 sm:scroll-mt-24 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Top Bar: Compact Heading + Single-Row Filter Pills */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 sm:px-4 sm:py-1.5 sm:text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                Tournaments
              </span>
              <h2 className="mt-2.5 text-2xl font-medium tracking-tight text-[#0D1526] sm:mt-3.5 sm:text-3xl lg:text-4xl">
                Bengal tournaments
              </h2>
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 md:hidden">
              Swipe
              <ChevronRight className="h-3.5 w-3.5 animate-nudge-x text-[#3B82F6]" />
            </span>
          </div>

          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto sm:gap-2">
            {STATUS_FILTERS.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer sm:px-4 sm:py-2 ${
                    active
                      ? "bg-[#0D1526] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#0D1526]"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile: 2-card side-scroll | Tablet/Desktop: 2-3 Column Poster Grid */}
        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500 sm:rounded-3xl sm:text-sm">
            No tournaments found under this status.
          </div>
        ) : (
          <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 pr-6 sm:mt-8 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 md:pr-0 lg:grid-cols-3">
            {filtered.map((tournament, idx) => {
              const posterUrl = getPosterImage(tournament, idx);
              const cleanTitle = tournament.title.replace(/—/g, "-");
              const categoryLine =
                tournament.categories.length > 0
                  ? tournament.categories.join(", ")
                  : tournament.level;

              return (
                <article
                  key={tournament.id}
                  onClick={() => setSelected({ tournament, posterUrl })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected({ tournament, posterUrl });
                    }
                  }}
                  className="group flex w-[47.5%] min-w-[172px] shrink-0 snap-start cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] sm:rounded-3xl md:w-auto"
                >
                  {/* Poster Image */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0D1526]">
                    <img
                      src={posterUrl}
                      alt={`${cleanTitle} Poster`}
                      className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0D1526]/70 via-transparent to-[#0D1526]/20" />

                    <span
                      className={`absolute left-2.5 top-2.5 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-sm sm:left-4 sm:top-4 sm:px-3 sm:py-1 sm:text-xs ${getStatusPillClasses(
                        tournament.status
                      )}`}
                    >
                      {tournament.status}
                    </span>

                    <span className="absolute right-3 bottom-3 hidden items-center gap-1 rounded-full border border-white/25 bg-[#0D1526]/75 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md transition group-hover:bg-[#3B82F6] sm:inline-flex">
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Trimmed Mobile Body -> Full Desktop Body */}
                  <div className="flex flex-1 flex-col justify-between p-3 sm:p-6">
                    <div>
                      <span className="hidden max-w-full truncate rounded-full border border-slate-200 bg-[#F5F7FA] px-3 py-1 text-[11px] font-medium text-slate-600 sm:inline-block">
                        {categoryLine}
                      </span>

                      <h3 className="line-clamp-2 text-xs font-semibold leading-snug text-[#0D1526] transition group-hover:text-[#3B82F6] sm:mt-3 sm:text-lg">
                        {cleanTitle}
                      </h3>

                      <dl className="mt-2 space-y-1 text-[11px] text-slate-600 sm:mt-4 sm:space-y-2 sm:text-sm">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <MapPin className="h-3 w-3 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" />
                          <span className="truncate font-medium text-[#0D1526]">
                            {tournament.city}
                            <span className="hidden sm:inline">
                              {" "}
                              ({tournament.host_district})
                            </span>
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <Calendar className="h-3 w-3 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" />
                          <span className="truncate tabular-nums">
                            {formatDateRange(
                              tournament.start_date,
                              tournament.end_date
                            )}
                          </span>
                        </div>
                        {tournament.entry_deadline && (
                          <div className="hidden items-center gap-2 sm:flex">
                            <Clock className="h-4 w-4 shrink-0 text-[#3B82F6]" />
                            <span className="tabular-nums">
                              Entry by:{" "}
                              <strong className="font-semibold text-[#0D1526]">
                                {formatIndianDate(tournament.entry_deadline)}
                              </strong>
                            </span>
                          </div>
                        )}
                      </dl>
                    </div>

                    <div
                      className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 sm:mt-5 sm:pt-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setSelected({ tournament, posterUrl })}
                        className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#F5F7FA] px-2.5 py-1.5 text-[11px] font-medium text-[#0D1526] transition hover:bg-[#0D1526] hover:text-white cursor-pointer sm:w-auto sm:px-3.5 sm:py-2 sm:text-xs"
                      >
                        <FileText className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        <span>Details</span>
                      </button>

                      {tournament.prospectus_url && (
                        <a
                          href={tournament.prospectus_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-[#0D1526] transition hover:border-[#0D1526] sm:inline-flex"
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Details Tournament Pop-Up Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={
          selected?.tournament.title.replace(/—/g, "-") ?? "Tournament Details"
        }
        description={
          selected
            ? `${selected.tournament.level} · ${selected.tournament.city}, ${selected.tournament.host_district}`
            : undefined
        }
        size="xl"
      >
        {selected && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0D1526]">
                <img
                  src={selected.posterUrl}
                  alt={`${selected.tournament.title} Poster`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>

              <div className="space-y-2.5 rounded-2xl bg-[#F5F7FA] p-4 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Status</span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold ${getStatusPillClasses(
                      selected.tournament.status
                    )}`}
                  >
                    {selected.tournament.status}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 border-t border-slate-200/70 pt-2.5">
                  <span className="text-slate-500">Location</span>
                  <span className="text-right font-semibold text-[#0D1526]">
                    {selected.tournament.city},{" "}
                    {selected.tournament.host_district}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 border-t border-slate-200/70 pt-2.5">
                  <span className="text-slate-500">Tournament Date</span>
                  <span className="text-right font-semibold text-[#0D1526] tabular-nums">
                    {formatDateRange(
                      selected.tournament.start_date,
                      selected.tournament.end_date
                    )}
                  </span>
                </div>

                {selected.tournament.entry_deadline && (
                  <div className="flex items-start justify-between gap-3 border-t border-slate-200/70 pt-2.5">
                    <span className="text-slate-500">Last Date of Entry</span>
                    <span className="text-right font-semibold text-[#0D1526] tabular-nums">
                      {formatIndianDate(selected.tournament.entry_deadline)}
                    </span>
                  </div>
                )}

                {selected.tournament.categories.length > 0 && (
                  <div className="border-t border-slate-200/70 pt-2.5">
                    <p className="mb-2 text-xs text-slate-500">Events</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selected.tournament.categories.map((cat) => (
                        <span
                          key={cat}
                          className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#0D1526]"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
              <div className="space-y-3.5">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Venue
                  </p>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-[#0D1526]">
                    {selected.tournament.venue}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Official Tournament Circular &amp; Schedule
                  </p>
                  <div className="mt-2.5 whitespace-pre-line text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {selected.tournament.description.replace(/—/g, "-")}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
                {selected.tournament.prospectus_url ? (
                  <>
                    <a
                      href={selected.tournament.prospectus_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#0D1526] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#1a2845]"
                    >
                      <FileText className="h-4 w-4" />
                      View Brochure PDF
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={selected.tournament.prospectus_url}
                      download
                      className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-medium text-[#0D1526] transition hover:border-[#0D1526]"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                  </>
                ) : (
                  <p className="text-xs text-slate-500">
                    Official brochure PDF will appear here once uploaded in the
                    Admin CMS.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
