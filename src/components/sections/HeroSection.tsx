"use client";

import * as React from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { GalleryPhoto, HeroSlide, SiteSettings } from "@/types/database";

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    src: "/images/hero-action.jpg",
    title: "West Bengal State Championship Rally",
    tag: "State Championships",
  },
  {
    src: "/images/tourn-card-1.jpg",
    title: "Precision Serve & Match Play",
    tag: "State Ranking Circuit",
  },
  {
    src: "/images/tourn-card-2.jpg",
    title: "Official ITTF Match Standards",
    tag: "Sanctioned Equipment",
  },
  {
    src: "/images/bento-player.jpg",
    title: "Youth & Senior Coaching Pathways",
    tag: "Bengal Talent",
  },
  {
    src: "/images/default-banner.jpg",
    title: "Khudiram Anushilan Kendra Arena",
    tag: "Kolkata Venue",
  },
];

export function HeroSection({
  settings,
  photos = [],
}: {
  settings: SiteSettings;
  photos?: GalleryPhoto[];
}) {
  const slides = React.useMemo<HeroSlide[]>(() => {
    const seen = new Set<string>();
    const list: HeroSlide[] = [];

    // 1. Admin-managed Hero Slides (highest priority)
    if (Array.isArray(settings.hero_slides) && settings.hero_slides.length > 0) {
      for (const s of settings.hero_slides) {
        if (s.src && !seen.has(s.src)) {
          seen.add(s.src);
          list.push({
            src: s.src,
            title: (s.title || settings.association_name).replace(/—/g, "-"),
            tag: (s.tag || `Est. ${settings.heritage_year}`).replace(/—/g, "-"),
          });
        }
      }
    }

    // 2. Fallback to hero_banner_url + gallery photos if no custom slides set
    if (list.length === 0) {
      if (
        settings.hero_banner_url &&
        settings.hero_banner_url !== "/images/default-banner.jpg"
      ) {
        seen.add(settings.hero_banner_url);
        list.push({
          src: settings.hero_banner_url,
          title: settings.association_name,
          tag: `Est. ${settings.heritage_year}`,
        });
      }

      for (const p of photos) {
        if (p.image_url && !seen.has(p.image_url)) {
          seen.add(p.image_url);
          list.push({
            src: p.image_url,
            title: p.title.replace(/—/g, "-"),
            tag: p.album_tag,
          });
        }
      }
    }

    if (list.length === 0) {
      for (const fallback of DEFAULT_SLIDES) {
        if (!seen.has(fallback.src)) {
          seen.add(fallback.src);
          list.push(fallback);
        }
      }
    }

    return list;
  }, [
    photos,
    settings.hero_slides,
    settings.hero_banner_url,
    settings.association_name,
    settings.heritage_year,
  ]);

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section id="top" className="bg-white pt-2 pb-3 sm:pt-4 sm:pb-6">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#F5F7FA] p-4 sm:rounded-[28px] sm:p-8 lg:p-11">
          <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Side: Compact Writing + Two Pill Buttons */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 sm:px-4 sm:py-1.5 sm:text-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                  {settings.hero_badge
                    ? settings.hero_badge.replace(/—/g, "-")
                    : `Est. ${settings.heritage_year} · Affiliated to TTFI & BOA`}
                </span>

                <h1 className="mt-3.5 text-2xl font-semibold tracking-tight text-[#0D1526] leading-[1.15] sm:mt-5 sm:text-4xl sm:font-medium lg:text-5xl lg:leading-[1.1]">
                  {settings.hero_title.replace(/—/g, "-")}
                </h1>

                <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-slate-600 line-clamp-2 sm:mt-4 sm:text-base sm:line-clamp-none">
                  {settings.hero_subtitle.replace(/—/g, "-")}
                </p>

                {/* Two Action Buttons: compact 2-col row on mobile, inline flex on desktop */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  <a
                    href="#tournaments"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0D1526] px-3.5 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-[#1a2845] sm:px-6 sm:py-3.5 sm:text-sm"
                  >
                    <span>View Tournaments</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" />
                  </a>
                  <a
                    href="#notices"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-[#0D1526] transition hover:border-[#0D1526] hover:bg-slate-50 sm:px-6 sm:py-3.5 sm:text-sm"
                  >
                    <span>Latest Notices</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" />
                  </a>
                </div>
              </div>

              {/* Desktop-only subtle footer links inside hero (hidden on mobile to save space) */}
              <div className="mt-8 hidden flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-5 text-xs text-slate-500 sm:flex">
                <span className="font-medium text-[#0D1526]">
                  Kolkata Secretariat · West Bengal
                </span>
                <div className="flex items-center gap-4 font-medium text-slate-600">
                  <a
                    href={settings.instagram_url || "#contact"}
                    target={settings.instagram_url ? "_blank" : undefined}
                    rel={settings.instagram_url ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1 transition hover:text-[#0D1526]"
                  >
                    Instagram
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={settings.facebook_url || "#contact"}
                    target={settings.facebook_url ? "_blank" : undefined}
                    rel={settings.facebook_url ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1 transition hover:text-[#0D1526]"
                  >
                    Facebook
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={settings.youtube_url || "#contact"}
                    target={settings.youtube_url ? "_blank" : undefined}
                    rel={settings.youtube_url ? "noopener noreferrer" : undefined}
                    className="inline-flex items-center gap-1 transition hover:text-[#0D1526]"
                  >
                    YouTube
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Side: Compact Auto-Scrolling Image Showcase */}
            <div className="lg:col-span-6">
              <div
                className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#0D1526] shadow-sm sm:aspect-[16/11] sm:rounded-3xl lg:aspect-auto lg:h-[440px]"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
              >
                <div
                  className="flex h-full w-full transition-transform duration-700 ease-out"
                  style={{
                    transform: `translateX(-${activeIndex * 100}%)`,
                  }}
                >
                  {slides.map((slide, idx) => (
                    <div
                      key={`${slide.src}-${idx}`}
                      className="relative h-full w-full shrink-0"
                    >
                      <img
                        src={slide.src}
                        alt={slide.title}
                        className="h-full w-full object-cover object-center"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0D1526]/80 via-[#0D1526]/10 to-transparent" />
                    </div>
                  ))}
                </div>

                {/* Top-Left Category Pill */}
                <div className="pointer-events-none absolute left-3 top-3 sm:left-5 sm:top-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/20 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-md sm:px-3.5 sm:py-1 sm:text-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                    {slides[activeIndex]?.tag}
                  </span>
                </div>

                {/* Bottom Overlay */}
                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-3 sm:inset-x-5 sm:bottom-5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-white sm:text-base">
                      {slides[activeIndex]?.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1 sm:mt-2 sm:gap-1.5">
                      {slides.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Show slide ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === activeIndex
                              ? "w-5 bg-white sm:w-7"
                              : "w-1.5 bg-white/45 hover:bg-white/75 sm:w-2"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {slides.length > 1 && (
                    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous image"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 sm:h-9 sm:w-9 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next image"
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 sm:h-9 sm:w-9 cursor-pointer"
                      >
                        <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
