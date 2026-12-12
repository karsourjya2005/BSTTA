"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  ExternalLink,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Trophy,
  X,
} from "lucide-react";
import { signOutAdmin } from "@/actions/auth";
import { cn } from "@/lib/utils";
import type { AdminProfile } from "@/types/database";

const ADMIN_NAV = [
  {
    href: "/admin",
    label: "Dashboard & Settings",
    icon: LayoutDashboard,
    exact: true,
  },
  { href: "/admin/notices", label: "Latest Notices", icon: FileText },
  { href: "/admin/tournaments", label: "Tournaments", icon: Trophy },
  { href: "/admin/results", label: "Results & PDFs", icon: Award },
  { href: "/admin/gallery", label: "Gallery Photos", icon: Images },
  { href: "/admin/inquiries", label: "Contact Inquiries", icon: Inbox },
];

export function AdminSidebar({ admin }: { admin: AdminProfile }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const SidebarContent = (
    <div className="flex h-full flex-col bg-navy-950 text-slate-200">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1">
          <img
            src="/images/bstta-logo.png"
            alt="BSTTA Crest"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="font-editorial text-base font-bold text-white">
            BSTTA CMS
          </p>
          <p className="truncate text-[11px] font-medium text-gold-500">
            Secretariat Admin Panel
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-crimson-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5 text-gold-500" />
        </Link>

        <div className="rounded-lg bg-white/5 px-3 py-2.5">
          <p className="truncate text-xs font-bold text-white">
            {admin.full_name}
          </p>
          <p className="truncate text-[11px] text-slate-400">{admin.email}</p>
        </div>

        <form action={signOutAdmin}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-crimson-500/40 hover:bg-crimson-600/20 hover:text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-navy-950 px-4 py-3 text-white lg:hidden">
        <span className="font-editorial text-base font-bold">
          BSTTA Admin CMS
        </span>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
          className="rounded-lg p-1.5 hover:bg-white/10 cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div className="h-full w-72" onClick={(e) => e.stopPropagation()}>
            {SidebarContent}
          </div>
        </div>
      )}

      <aside className="hidden w-64 shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {SidebarContent}
      </aside>
    </>
  );
}
