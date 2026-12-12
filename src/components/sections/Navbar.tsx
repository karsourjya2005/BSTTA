"use client";

import * as React from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SiteSettings } from "@/types/database";

const NAV_LINKS = [
  { id: "about", label: "About Us" },
  { id: "notices", label: "Notices" },
  { id: "tournaments", label: "Tournaments" },
  { id: "results", label: "Results" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

export function Navbar({ settings }: { settings: SiteSettings }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string>("about");

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.35] }
    );

    NAV_LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-6 lg:px-8">
        {/* Left: Crest + Balanced Brand Name */}
        <a
          href="#top"
          className="flex min-w-0 items-center gap-2.5 justify-self-start sm:gap-3"
        >
          <img
            src={settings.logo_url || "/images/bstta-logo.png"}
            alt={`${settings.association_name} Logo`}
            className="h-9 w-9 shrink-0 rounded-full object-contain sm:h-12 sm:w-12"
          />
          <span className="max-w-[180px] text-xs font-semibold leading-tight tracking-tight text-[#0D1526] sm:max-w-[215px] sm:text-[15px] sm:leading-snug">
            {settings.association_name || "Bengal State Table Tennis Association"}
          </span>
        </a>

        {/* Center: True Viewport-Centered Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center justify-center gap-1 justify-self-center lg:flex xl:gap-1.5"
        >
          {NAV_LINKS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn(
                  "group relative whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] transition-all duration-200 xl:px-4 xl:text-sm",
                  active
                    ? "border border-slate-200 bg-[#F5F7FA] font-medium text-[#0D1526]"
                    : "border border-transparent font-normal text-slate-600 hover:-translate-y-0.5 hover:bg-[#F5F7FA] hover:text-[#0D1526]"
                )}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-4 bottom-1 h-[2px] origin-center rounded-full bg-[#3B82F6] transition-transform duration-200",
                    active
                      ? "scale-x-100 opacity-85"
                      : "scale-x-0 group-hover:scale-x-100"
                  )}
                />
              </a>
            );
          })}
        </nav>

        {/* Right: Single Compact Dark Navy Pill CTA + Mobile Hamburger */}
        <div className="flex shrink-0 items-center gap-2 justify-self-end">
          <a
            href="#contact"
            className="group hidden whitespace-nowrap items-center gap-1.5 rounded-full bg-[#0D1526] px-5 py-2.5 text-xs font-medium text-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1a2845] hover:shadow-md sm:inline-flex"
          >
            Contact Us
            <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-[#0D1526] transition active:scale-95 hover:bg-[#F5F7FA] lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Compact Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex min-h-[42px] items-center justify-center rounded-2xl px-3 py-2 text-xs font-medium transition",
                  activeId === item.id
                    ? "bg-[#0D1526] text-white"
                    : "bg-[#F5F7FA] text-slate-700 active:bg-slate-200"
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#contact"
            onClick={() => setMobileOpen(false)}
            className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-[#0D1526] px-5 py-2.5 text-xs font-medium text-white"
          >
            Contact Us
            <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8]" />
          </a>
        </div>
      )}
    </header>
  );
}
