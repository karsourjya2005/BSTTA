import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  FileText,
  Images,
  Inbox,
  LayoutTemplate,
  Trophy,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  getAuthenticatedAdmin,
  getOfficeBearers,
  getSiteSettings,
} from "@/lib/supabase/server";
import { formatIndianDate } from "@/lib/utils";
import type { Inquiry } from "@/types/database";

export default async function AdminDashboardPage() {
  const auth = await getAuthenticatedAdmin();
  if (!auth) return null;

  const { supabase, admin } = auth;

  const [
    settings,
    officeBearers,
    noticesRes,
    tournamentsRes,
    resultsRes,
    galleryRes,
    newInquiriesRes,
    recentInquiriesRes,
  ] = await Promise.all([
    getSiteSettings(),
    getOfficeBearers(),
    supabase.from("notices").select("id", { count: "exact", head: true }),
    supabase.from("tournaments").select("id", { count: "exact", head: true }),
    supabase.from("results").select("id", { count: "exact", head: true }),
    supabase
      .from("gallery_photos")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "New"),
    supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const recentInquiries = (recentInquiriesRes.data ?? []) as Inquiry[];
  const firstName = admin.full_name.split(" ")[0] || admin.full_name;
  const heroSlidesCount = settings.hero_slides?.length ?? 0;

  const websiteSections = [
    {
      step: "Section 1",
      label: "Hero & Logo",
      description: "Edit logo, top headline, sliding hero photos & social links",
      meta: `${heroSlidesCount} slider photo${heroSlidesCount === 1 ? "" : "s"}`,
      href: "/admin/hero",
      icon: LayoutTemplate,
    },
    {
      step: "Section 2",
      label: "About & Officers",
      description: "Update Who We Are, Mission, Affiliations & Office Bearers",
      meta: `${officeBearers.length} office bearer${officeBearers.length === 1 ? "" : "s"}`,
      href: "/admin/about",
      icon: Users,
    },
    {
      step: "Section 3",
      label: "Latest Notices",
      description: "Publish official circulars, pin urgent updates & upload PDFs",
      meta: `${noticesRes.count ?? 0} notice${(noticesRes.count ?? 0) === 1 ? "" : "s"}`,
      href: "/admin/notices",
      icon: FileText,
    },
    {
      step: "Section 4",
      label: "Tournaments",
      description: "Add upcoming championships, posters, dates & prospectus PDFs",
      meta: `${tournamentsRes.count ?? 0} tournament${(tournamentsRes.count ?? 0) === 1 ? "" : "s"}`,
      href: "/admin/tournaments",
      icon: Trophy,
    },
    {
      step: "Section 5",
      label: "Results",
      description: "Enter Winners & Runner-Up by category and attach Result PDFs",
      meta: `${resultsRes.count ?? 0} result sheet${(resultsRes.count ?? 0) === 1 ? "" : "s"}`,
      href: "/admin/results",
      icon: Award,
    },
    {
      step: "Section 6",
      label: "Photo Gallery",
      description: "Upload, organize, reorder & caption event photographs",
      meta: `${galleryRes.count ?? 0} photo${(galleryRes.count ?? 0) === 1 ? "" : "s"}`,
      href: "/admin/gallery",
      icon: Images,
    },
    {
      step: "Section 7",
      label: "Contact & Inbox",
      description: "Edit Secretariat office info and read visitor messages",
      meta: `${newInquiriesRes.count ?? 0} unread message${(newInquiriesRes.count ?? 0) === 1 ? "" : "s"}`,
      href: "/admin/inquiries",
      icon: Inbox,
      highlight: (newInquiriesRes.count ?? 0) > 0,
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* Clean Welcome Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            Admin Dashboard
          </span>
          <h1 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0D1526] sm:mt-3 sm:text-3xl sm:font-medium">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-500 sm:text-sm">
            Tap any section below to update the live BSTTA website.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="hidden w-fit items-center gap-2 rounded-full bg-[#0D1526] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1a2845] sm:inline-flex sm:text-sm"
        >
          Open Live Website
          <ArrowUpRight className="h-4 w-4 text-[#38BDF8]" />
        </Link>
      </div>

      {/* All 7 Editable Website Sections — 2-Col Compact Tap Tiles on Mobile */}
      <div>
        <div className="mb-2.5 flex items-center justify-between sm:mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 sm:text-sm sm:normal-case sm:tracking-normal sm:text-[#0D1526]">
            Website Sections
          </h2>
          <span className="text-[11px] text-slate-400 sm:text-xs">
            Live on save
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-3 xl:grid-cols-4">
          {websiteSections.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className={`group flex flex-col justify-between rounded-2xl border p-3.5 transition-all active:scale-[0.98] sm:rounded-3xl sm:p-5 sm:hover:-translate-y-0.5 sm:hover:shadow-md ${
                  card.highlight
                    ? "border-[#3B82F6]/40 bg-[#0D1526] text-white"
                    : "border-slate-200/80 bg-white text-[#0D1526]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl sm:h-10 sm:w-10 sm:rounded-2xl ${
                      card.highlight
                        ? "bg-white/10 text-[#38BDF8]"
                        : "bg-[#F5F7FA] text-[#3B82F6]"
                    }`}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      card.highlight
                        ? "bg-white/10 text-slate-200"
                        : "bg-[#F5F7FA] text-slate-500"
                    }`}
                  >
                    {card.step}
                  </span>
                </div>

                <div className="mt-3 sm:mt-4">
                  <h3 className="text-sm font-semibold leading-snug tracking-tight sm:text-base">
                    {card.label}
                  </h3>
                  <p
                    className={`mt-1 line-clamp-2 text-[11px] leading-relaxed sm:line-clamp-none sm:text-xs ${
                      card.highlight ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {card.description}
                  </p>
                </div>

                <div
                  className={`mt-3 flex items-center justify-between border-t pt-2.5 text-[11px] font-semibold sm:mt-4 sm:pt-3 sm:text-xs ${
                    card.highlight
                      ? "border-white/10 text-[#38BDF8]"
                      : "border-slate-100 text-[#0D1526]"
                  }`}
                >
                  <span className="truncate tabular-nums">{card.meta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Contact Messages */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs sm:rounded-3xl">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#0D1526] sm:text-base">
              Recent Messages
            </h2>
            <p className="truncate text-[11px] text-slate-500 sm:text-xs">
              Latest questions from the Contact section
            </p>
          </div>
          <Link
            href="/admin/inquiries"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F5F7FA] px-3 py-1.5 text-xs font-semibold text-[#0D1526] transition hover:bg-[#0D1526] hover:text-white"
          >
            Inbox
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentInquiries.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-slate-500 sm:px-6 sm:py-10 sm:text-sm">
            No messages received yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentInquiries.map((inq) => (
              <Link
                key={inq.id}
                href="/admin/inquiries"
                className="flex flex-col justify-between gap-1.5 px-4 py-3.5 transition active:bg-[#F5F7FA] hover:bg-[#F5F7FA]/60 sm:flex-row sm:items-center sm:px-6 sm:py-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <Badge
                      tone={
                        inq.status === "New"
                          ? "sky"
                          : inq.status === "In Review"
                          ? "amber"
                          : "emerald"
                      }
                    >
                      {inq.status}
                    </Badge>
                    <span className="text-xs font-semibold text-[#0D1526]">
                      {inq.sender_name}
                    </span>
                    <span className="hidden text-xs text-slate-400 sm:inline">
                      ({inq.email})
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-700 sm:text-sm">
                    {inq.subject}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400 tabular-nums sm:text-xs">
                  {formatIndianDate(inq.created_at, { includeTime: true })}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
