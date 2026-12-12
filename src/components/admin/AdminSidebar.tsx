"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  FileText,
  Home,
  Images,
  Inbox,
  LayoutGrid,
  LayoutTemplate,
  LogOut,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { signOutAdmin } from "@/actions/auth";
import { cn } from "@/lib/utils";
import type { AdminProfile } from "@/types/database";

const ADMIN_NAV = [
  {
    href: "/admin",
    label: "Dashboard",
    shortLabel: "Home",
    hint: "All website sections",
    icon: Home,
    exact: true,
  },
  {
    href: "/admin/hero",
    label: "Hero & Logo",
    shortLabel: "Hero",
    hint: "Banner, logo & slides",
    icon: LayoutTemplate,
  },
  {
    href: "/admin/about",
    label: "About & Officers",
    shortLabel: "About",
    hint: "Mission & office bearers",
    icon: Users,
  },
  {
    href: "/admin/notices",
    label: "Notices",
    shortLabel: "Notices",
    hint: "Circulars & PDFs",
    icon: FileText,
  },
  {
    href: "/admin/tournaments",
    label: "Tournaments",
    shortLabel: "Events",
    hint: "Posters & schedules",
    icon: Trophy,
  },
  {
    href: "/admin/results",
    label: "Results",
    shortLabel: "Results",
    hint: "Winners & Runner-Up",
    icon: Award,
  },
  {
    href: "/admin/gallery",
    label: "Gallery",
    shortLabel: "Photos",
    hint: "Event photos",
    icon: Images,
  },
  {
    href: "/admin/inquiries",
    label: "Contact & Inbox",
    shortLabel: "Inbox",
    hint: "Office info & messages",
    icon: Inbox,
  },
];

const BOTTOM_TABS = [
  ADMIN_NAV[0], // Home
  ADMIN_NAV[3], // Notices
  ADMIN_NAV[4], // Events
  ADMIN_NAV[5], // Results
];

export function AdminSidebar({
  admin,
  logoUrl = "/images/bstta-logo.png",
}: {
  admin: AdminProfile;
  logoUrl?: string;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const activePillRef = React.useRef<HTMLAnchorElement | null>(null);

  const isActive = React.useCallback(
    (item: (typeof ADMIN_NAV)[number]) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href),
    [pathname]
  );

  const currentNav = ADMIN_NAV.find(isActive) ?? ADMIN_NAV[0];

  React.useEffect(() => {
    setDrawerOpen(false);
    activePillRef.current?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [pathname]);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  return (
    <>
      {/* Mobile & Tablet Clean App Header + Smooth Auto-Centering Section Strip */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md lg:hidden">
        <div className="flex h-14 items-center justify-between gap-2 px-3.5 sm:px-6">
          <Link href="/admin" className="flex min-w-0 items-center gap-2.5">
            <img
              src={logoUrl}
              alt="BSTTA Logo"
              className="h-8 w-8 shrink-0 rounded-full object-contain"
            />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold leading-tight text-[#0D1526]">
                {currentNav.label}
              </p>
              <p className="truncate text-[11px] leading-tight text-slate-500">
                BSTTA Admin
              </p>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-9 items-center gap-1 rounded-full border border-slate-200 bg-[#F5F7FA] px-3 text-xs font-semibold text-[#0D1526] active:scale-95 transition"
            >
              Live Site
              <ArrowUpRight className="h-3.5 w-3.5 text-[#3B82F6]" />
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open all sections"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0D1526] text-white active:scale-95 transition cursor-pointer"
            >
              <LayoutGrid className="h-4 w-4 text-[#38BDF8]" />
            </button>
          </div>
        </div>

        {/* Smooth Horizontal Section Pills */}
        <nav
          aria-label="Admin Sections"
          className="no-scrollbar flex gap-1.5 overflow-x-auto border-t border-slate-100 px-3.5 py-2 sm:px-6"
        >
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                ref={active ? activePillRef : null}
                className={cn(
                  "inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95",
                  active
                    ? "bg-[#0D1526] text-white shadow-2xs"
                    : "bg-[#F5F7FA] text-slate-600 hover:text-[#0D1526]"
                )}
              >
                <Icon
                  className={cn(
                    "h-3.5 w-3.5",
                    active ? "text-[#38BDF8]" : "text-[#3B82F6]"
                  )}
                />
                {item.shortLabel}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Mobile Fixed Thumb-Friendly Bottom Tab Bar */}
      <nav
        aria-label="Quick Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(13,21,38,0.06)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {BOTTOM_TABS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[11px] font-semibold transition active:scale-95",
                  active
                    ? "bg-[#0D1526] text-white"
                    : "text-slate-500 hover:text-[#0D1526]"
                )}
              >
                <Icon
                  className={cn(
                    "h-[18px] w-[18px]",
                    active ? "text-[#38BDF8]" : "text-slate-400"
                  )}
                />
                <span className="truncate">{item.shortLabel}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={cn(
              "flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1 text-[11px] font-semibold transition active:scale-95 cursor-pointer",
              drawerOpen
                ? "bg-[#0D1526] text-white"
                : "text-slate-500 hover:text-[#0D1526]"
            )}
          >
            <LayoutGrid
              className={cn(
                "h-[18px] w-[18px]",
                drawerOpen ? "text-[#38BDF8]" : "text-slate-400"
              )}
            />
            <span>All</span>
          </button>
        </div>
      </nav>

      {/* Mobile Bottom-Sheet All Sections Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-[#0D1526]/55 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="All Admin Sections"
        >
          <div
            className="w-full max-h-[88dvh] overflow-y-auto rounded-t-[28px] bg-white px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-slate-200" />

            <div className="flex items-center justify-between pb-3">
              <div>
                <h2 className="text-base font-semibold text-[#0D1526]">
                  All Website Sections
                </h2>
                <p className="text-xs text-slate-500">
                  Signed in as {admin.full_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F7FA] text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const active = isActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-2xl border p-3 transition active:scale-[0.98]",
                      active
                        ? "border-[#0D1526] bg-[#0D1526] text-white"
                        : "border-slate-200/80 bg-[#F5F7FA]/80 text-[#0D1526]"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                        active
                          ? "bg-white/10 text-[#38BDF8]"
                          : "bg-white text-[#3B82F6]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold leading-tight">
                        {item.label}
                      </p>
                      <p
                        className={cn(
                          "mt-0.5 truncate text-[10px]",
                          active ? "text-slate-300" : "text-slate-500"
                        )}
                      >
                        {item.hint}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
              <Link
                href="/"
                target="_blank"
                onClick={() => setDrawerOpen(false)}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-[#F5F7FA] px-4 text-xs font-semibold text-[#0D1526]"
              >
                Live Website
                <ArrowUpRight className="h-3.5 w-3.5 text-[#3B82F6]" />
              </Link>

              <form action={signOutAdmin}>
                <button
                  type="submit"
                  className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 text-xs font-semibold text-red-600 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Clean White Sidebar matching Public Website */}
      <aside className="hidden w-68 shrink-0 border-r border-slate-200/80 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <img
            src={logoUrl}
            alt="BSTTA Logo"
            className="h-10 w-10 shrink-0 rounded-full object-contain"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold tracking-tight text-[#0D1526]">
              BSTTA Admin
            </p>
            <p className="truncate text-[11px] text-slate-500">
              Website Manager
            </p>
          </div>
        </div>

        {/* Plain-English Navigation List */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-all",
                  active
                    ? "bg-[#0D1526] text-white shadow-xs"
                    : "text-slate-600 hover:bg-[#F5F7FA] hover:text-[#0D1526]"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                    active
                      ? "bg-white/10 text-[#38BDF8]"
                      : "bg-[#F5F7FA] text-[#3B82F6]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight">
                    {item.label}
                  </p>
                  <p
                    className={cn(
                      "truncate text-[11px]",
                      active ? "text-slate-300" : "text-slate-400"
                    )}
                  >
                    {item.hint}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Actions: View Live Website + Signed-in Profile + Sign Out */}
        <div className="space-y-3 border-t border-slate-100 p-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-full border border-slate-200 bg-[#F5F7FA] px-4 py-2.5 text-xs font-medium text-[#0D1526] transition hover:border-[#0D1526] hover:bg-white"
          >
            <span>Open Live Website</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#3B82F6]" />
          </Link>

          <div className="rounded-2xl bg-[#F5F7FA] px-3.5 py-3">
            <p className="truncate text-xs font-semibold text-[#0D1526]">
              {admin.full_name}
            </p>
            <p className="truncate text-[11px] text-slate-500">{admin.email}</p>
          </div>

          <form action={signOutAdmin}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
