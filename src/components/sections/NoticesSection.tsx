"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  FileText,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { formatIndianDate } from "@/lib/utils";
import type { Notice } from "@/types/database";

export function NoticesSection({ notices }: { notices: Notice[] }) {
  const [selectedNotice, setSelectedNotice] = React.useState<Notice | null>(
    null
  );
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(false);
  const [activeCardIdx, setActiveCardIdx] = React.useState(0);

  const trackRef = React.useRef<HTMLDivElement>(null);

  // Always place the latest notice in front (newest published_date first)
  const sortedNotices = React.useMemo(() => {
    return [...notices].sort((a, b) => {
      const dateDiff =
        new Date(b.published_date).getTime() -
        new Date(a.published_date).getTime();
      if (dateDiff !== 0) return dateDiff;
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
  }, [notices]);

  const syncScrollState = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);

    const firstCard = el.firstElementChild as HTMLElement | null;
    if (firstCard) {
      const cardStep = firstCard.offsetWidth + 12;
      const idx = Math.min(
        sortedNotices.length - 1,
        Math.max(0, Math.round(scrollLeft / cardStep))
      );
      setActiveCardIdx(idx);
    }
  }, [sortedNotices.length]);

  React.useEffect(() => {
    const frame = window.requestAnimationFrame(syncScrollState);
    window.addEventListener("resize", syncScrollState);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", syncScrollState);
    };
  }, [sortedNotices.length, syncScrollState]);

  const scrollByCard = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild as HTMLElement | null;
    const distance = firstCard ? firstCard.offsetWidth + 16 : 340;
    el.scrollBy({
      left: direction === "next" ? distance : -distance,
      behavior: "smooth",
    });
  };

  const scrollToCard = (idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const target = el.children[idx] as HTMLElement | undefined;
    if (!target) return;
    el.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
  };

  return (
    <section
      id="notices"
      className="scroll-mt-16 border-t border-slate-100 bg-white py-10 sm:scroll-mt-24 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Clean Header + Side-Scroll Arrow Buttons Only */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 sm:px-4 sm:py-1.5 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              Latest Notices
            </span>
            <h2 className="mt-2.5 text-2xl font-medium tracking-tight text-[#0D1526] sm:mt-3.5 sm:text-3xl lg:text-4xl">
              Official circulars
            </h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => scrollByCard("prev")}
              disabled={!canScrollLeft}
              aria-label="Scroll notices left"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0D1526] transition hover:border-[#0D1526] hover:bg-[#0D1526] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:h-10 sm:w-10 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("next")}
              disabled={!canScrollRight}
              aria-label="Scroll notices right"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0D1526] transition hover:border-[#0D1526] hover:bg-[#0D1526] hover:text-white disabled:cursor-not-allowed disabled:opacity-35 sm:h-10 sm:w-10 cursor-pointer"
            >
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          </div>
        </div>

        {/* Side-Scroll Track */}
        {sortedNotices.length === 0 ? (
          <div className="mt-5 rounded-2xl bg-[#F5F7FA] p-8 text-center text-xs text-slate-500 sm:mt-8 sm:rounded-3xl sm:text-sm">
            No notices published yet.
          </div>
        ) : (
          <>
            <div className="relative mt-5 sm:mt-8">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-12 bg-gradient-to-r from-white via-white/80 to-transparent transition-opacity duration-300 sm:block ${
                  canScrollLeft ? "opacity-100" : "opacity-0"
                }`}
              />

              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-0 right-0 z-10 flex w-12 items-center justify-end bg-gradient-to-l from-white via-white/80 to-transparent pr-0.5 transition-opacity duration-300 sm:w-20 sm:pr-1 ${
                  canScrollRight ? "opacity-100" : "opacity-0"
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-[#0D1526] shadow-sm sm:h-9 sm:w-9">
                  <ChevronRight className="h-3.5 w-3.5 animate-nudge-x text-[#3B82F6] sm:h-4 sm:w-4" />
                </span>
              </div>

              <div
                ref={trackRef}
                onScroll={syncScrollState}
                className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 pr-6 sm:gap-5 sm:pr-8"
              >
                {sortedNotices.map((notice, idx) => {
                  const isLatest = idx === 0;
                  const cleanTitle = notice.title.replace(/—/g, "-");
                  const cleanSummary = notice.summary.replace(/—/g, "-");

                  return (
                    <article
                      key={notice.id}
                      className={`flex min-h-[205px] w-[47.5%] min-w-[172px] shrink-0 snap-start flex-col justify-between rounded-2xl p-3.5 transition-all duration-300 hover:-translate-y-0.5 sm:min-h-[270px] sm:w-[330px] sm:rounded-3xl sm:p-6 lg:w-[375px] ${
                        isLatest
                          ? "bg-[#0D1526] text-white shadow-sm"
                          : "bg-[#F5F7FA] text-[#0D1526] hover:bg-[#edf1f7]"
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] sm:gap-2 sm:text-xs">
                          <div className="flex items-center gap-1.5">
                            {isLatest && (
                              <span className="rounded-full bg-[#3B82F6] px-2 py-0.5 text-[10px] font-semibold text-white">
                                Latest
                              </span>
                            )}
                            <span
                              className={`hidden items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium sm:inline-flex ${
                                isLatest
                                  ? "bg-white/10 text-slate-200"
                                  : "bg-white text-slate-600"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isLatest ? "bg-[#38BDF8]" : "bg-[#3B82F6]"
                                }`}
                              />
                              {notice.category}
                            </span>
                          </div>

                          <span
                            className={`text-[10px] font-medium tabular-nums sm:text-xs ${
                              isLatest ? "text-slate-300" : "text-slate-500"
                            }`}
                          >
                            {formatIndianDate(notice.published_date)}
                          </span>
                        </div>

                        <h3
                          className={`mt-2.5 line-clamp-2 text-xs font-semibold leading-snug sm:mt-4 sm:line-clamp-3 sm:text-lg ${
                            isLatest ? "text-white" : "text-[#0D1526]"
                          }`}
                        >
                          {cleanTitle}
                        </h3>

                        <p
                          className={`mt-1.5 line-clamp-2 text-[11px] leading-relaxed sm:mt-2.5 sm:line-clamp-3 sm:text-sm ${
                            isLatest ? "text-slate-300" : "text-slate-600"
                          }`}
                        >
                          {cleanSummary}
                        </p>
                      </div>

                      <div
                        className={`mt-3 flex items-center justify-between gap-2 border-t pt-3 sm:mt-6 sm:pt-4 ${
                          isLatest ? "border-white/10" : "border-slate-200/80"
                        }`}
                      >
                        <span
                          className={`hidden truncate font-mono text-[11px] sm:inline ${
                            isLatest ? "text-slate-400" : "text-slate-500"
                          }`}
                        >
                          {notice.reference_no || "BSTTA Official"}
                        </span>

                        {notice.pdf_url ? (
                          <a
                            href={notice.pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex w-full items-center justify-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium transition sm:w-auto sm:px-4 sm:py-2 sm:text-xs ${
                              isLatest
                                ? "bg-white text-[#0D1526] hover:bg-slate-100"
                                : "bg-[#0D1526] text-white hover:bg-[#1a2845]"
                            }`}
                          >
                            View PDF
                            <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedNotice(notice)}
                            className={`inline-flex w-full items-center justify-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium transition cursor-pointer sm:w-auto sm:px-4 sm:py-2 sm:text-xs ${
                              isLatest
                                ? "bg-white text-[#0D1526] hover:bg-slate-100"
                                : "bg-[#0D1526] text-white hover:bg-[#1a2845]"
                            }`}
                          >
                            View PDF
                            <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {sortedNotices.length > 1 && (
              <div className="mt-3.5 flex items-center justify-between gap-3 sm:mt-5">
                <div className="flex items-center gap-1.5">
                  {sortedNotices.map((n, idx) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => scrollToCard(idx)}
                      aria-label={`Jump to notice ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === activeCardIdx
                          ? "w-6 bg-[#0D1526] sm:w-7"
                          : "w-1.5 bg-slate-200 hover:bg-slate-400 sm:w-2"
                      }`}
                    />
                  ))}
                </div>

                {canScrollRight ? (
                  <button
                    type="button"
                    onClick={() => scrollByCard("next")}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition hover:text-[#0D1526] cursor-pointer sm:text-xs"
                  >
                    <span>More notices</span>
                    <ChevronRight className="h-3.5 w-3.5 animate-nudge-x text-[#3B82F6]" />
                  </button>
                ) : (
                  <span className="text-[11px] font-medium text-slate-400 tabular-nums sm:text-xs">
                    All {sortedNotices.length} notices
                  </span>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Full Notice Modal */}
      <Modal
        open={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title.replace(/—/g, "-") ?? "Official Notice"}
        description={
          selectedNotice
            ? `${selectedNotice.category} · Published ${formatIndianDate(
                selectedNotice.published_date
              )}${
                selectedNotice.reference_no
                  ? ` · Ref: ${selectedNotice.reference_no}`
                  : ""
              }`
            : undefined
        }
      >
        {selectedNotice && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-700">
              {selectedNotice.summary.replace(/—/g, "-")}
            </p>
            {selectedNotice.body && (
              <div className="rounded-2xl bg-[#F5F7FA] p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {selectedNotice.body.replace(/—/g, "-")}
              </div>
            )}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
              <FileText className="h-4 w-4 shrink-0 text-[#3B82F6]" />
              <span>
                PDF circular attachment will open directly once uploaded via the
                BSTTA Admin CMS.
              </span>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
