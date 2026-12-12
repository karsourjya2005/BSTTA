"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatIndianDate } from "@/lib/utils";
import type { GalleryPhoto } from "@/types/database";

export function GallerySection({ photos }: { photos: GalleryPhoto[] }) {
  const albumTags = React.useMemo(
    () => ["All", ...Array.from(new Set(photos.map((p) => p.album_tag)))],
    [photos]
  );

  const [activeTag, setActiveTag] = React.useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  const filtered = React.useMemo(
    () =>
      activeTag === "All"
        ? photos
        : photos.filter((p) => p.album_tag === activeTag),
    [photos, activeTag]
  );

  React.useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, filtered.length]);

  return (
    <section
      id="gallery"
      className="scroll-mt-16 border-t border-slate-100 bg-white py-10 sm:scroll-mt-24 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 sm:px-4 sm:py-1.5 sm:text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                Gallery
              </span>
              <h2 className="mt-2.5 text-2xl font-medium tracking-tight text-[#0D1526] sm:mt-3.5 sm:text-3xl lg:text-4xl">
                Highlights
              </h2>
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 sm:hidden">
              Swipe
              <ChevronRight className="h-3.5 w-3.5 animate-nudge-x text-[#3B82F6]" />
            </span>
          </div>

          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto sm:gap-2">
            {albumTags.map((tag) => {
              const active = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setActiveTag(tag);
                    setLightboxIndex(null);
                  }}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer sm:px-4 sm:py-2 ${
                    active
                      ? "bg-[#0D1526] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-[#0D1526]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile: 2-card side-scroll | Tablet/Desktop: 2-3 Column Grid */}
        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-[#F5F7FA] p-10 text-center text-xs text-slate-500 sm:rounded-3xl sm:text-sm">
            No photographs published in this album yet.
          </div>
        ) : (
          <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 pr-6 sm:mt-8 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:pb-0 sm:pr-0 lg:grid-cols-3">
            {filtered.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group w-[47%] min-w-[165px] shrink-0 snap-start overflow-hidden rounded-2xl bg-[#F5F7FA] text-left transition hover:bg-[#edf1f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] cursor-pointer sm:w-auto sm:rounded-3xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#0D1526] sm:rounded-3xl">
                  <img
                    src={photo.image_url}
                    alt={photo.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-full border border-white/25 bg-[#0D1526]/65 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md sm:left-4 sm:top-4 sm:px-3 sm:py-1 sm:text-[11px]">
                    {photo.album_tag}
                  </span>
                </div>
                <div className="p-3 sm:p-5">
                  <p className="line-clamp-1 text-xs font-medium text-[#0D1526] sm:text-sm">
                    {photo.title.replace(/—/g, "-")}
                  </p>
                  {photo.caption && (
                    <p className="mt-1 hidden line-clamp-2 text-xs leading-relaxed text-slate-600 sm:block">
                      {photo.caption.replace(/—/g, "-")}
                    </p>
                  )}
                  <p className="mt-1 text-[10px] font-medium text-slate-400 tabular-nums sm:mt-2.5 sm:text-[11px]">
                    {formatIndianDate(photo.event_date)}
                    {photo.location ? ` · ${photo.location}` : ""}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && filtered[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery photo lightbox"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0D1526]/92 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + filtered.length) % filtered.length
                  );
                }}
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % filtered.length);
                }}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-h-[85vh] max-w-5xl overflow-hidden rounded-2xl bg-[#0D1526] shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={filtered[lightboxIndex].image_url}
              alt={filtered[lightboxIndex].title}
              className="mx-auto max-h-[68vh] w-auto object-contain"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-xs text-slate-200 sm:px-6 sm:py-4">
              <div>
                <p className="text-xs font-medium text-white sm:text-sm">
                  {filtered[lightboxIndex].title.replace(/—/g, "-")}
                </p>
                {filtered[lightboxIndex].caption && (
                  <p className="mt-0.5 text-[11px] text-slate-300 sm:text-xs">
                    {filtered[lightboxIndex].caption.replace(/—/g, "-")}
                  </p>
                )}
              </div>
              <span className="tabular-nums text-slate-400">
                {lightboxIndex + 1} / {filtered.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
