import Link from "next/link";
import {
  ArrowRight,
  Award,
  FileText,
  Images,
  Inbox,
  Trophy,
} from "lucide-react";
import { SiteSettingsForm } from "@/components/admin/SiteSettingsForm";
import { Badge } from "@/components/ui/Badge";
import {
  getAuthenticatedAdmin,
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
    noticesRes,
    tournamentsRes,
    resultsRes,
    galleryRes,
    newInquiriesRes,
    recentInquiriesRes,
  ] = await Promise.all([
    getSiteSettings(),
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

  const cards = [
    {
      label: "Latest Notices",
      value: noticesRes.count ?? 0,
      href: "/admin/notices",
      icon: FileText,
    },
    {
      label: "Tournaments",
      value: tournamentsRes.count ?? 0,
      href: "/admin/tournaments",
      icon: Trophy,
    },
    {
      label: "Results & PDFs",
      value: resultsRes.count ?? 0,
      href: "/admin/results",
      icon: Award,
    },
    {
      label: "Gallery Photos",
      value: galleryRes.count ?? 0,
      href: "/admin/gallery",
      icon: Images,
    },
    {
      label: "Unread Inquiries",
      value: newInquiriesRes.count ?? 0,
      href: "/admin/inquiries",
      icon: Inbox,
      highlight: (newInquiriesRes.count ?? 0) > 0,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-crimson-600">
            Secretariat Control Centre
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-navy-900">
            Welcome back, {admin.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage all 6 public homepage sections — About Us stats, Notices,
            Tournaments, Results, Gallery, and Inquiries.
          </p>
        </div>
        <Link
          href="/admin/notices"
          className="inline-flex items-center gap-2 rounded-lg bg-crimson-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-crimson-700"
        >
          Publish Notice
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className={`group rounded-2xl border bg-white p-5 shadow-2xs transition hover:border-navy-900/30 hover:shadow-md ${
                card.highlight ? "border-crimson-600/40" : "border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`rounded-xl p-2 ${
                    card.highlight
                      ? "bg-crimson-600 text-white"
                      : "bg-navy-900/5 text-navy-900"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-navy-900" />
              </div>
              <p className="mt-4 font-editorial text-2xl font-bold text-navy-900 tabular-nums">
                {card.value}
              </p>
              <p className="mt-0.5 text-xs font-semibold text-slate-500">
                {card.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Inline Site Settings & About Us Stats Form */}
      <SiteSettingsForm initial={settings} />

      {/* Recent Contact Messages */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-navy-900">
              Recent Contact Messages
            </h2>
            <p className="text-xs text-slate-500">
              Latest submissions from Section 6 (Contact Form)
            </p>
          </div>
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-1 text-xs font-bold text-navy-900 hover:text-crimson-600"
          >
            Open Inbox
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentInquiries.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-slate-500">
            No inquiries received yet.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentInquiries.map((inq) => (
              <div
                key={inq.id}
                className="flex flex-col justify-between gap-2 px-6 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        inq.status === "New"
                          ? "crimson"
                          : inq.status === "In Review"
                          ? "amber"
                          : "emerald"
                      }
                    >
                      {inq.status}
                    </Badge>
                    <Badge tone="slate">{inq.category}</Badge>
                    <span className="text-xs font-semibold text-navy-900">
                      {inq.sender_name}
                    </span>
                    <span className="text-xs text-slate-400">
                      ({inq.email})
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm font-medium text-slate-800">
                    {inq.subject}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-slate-500 tabular-nums">
                  {formatIndianDate(inq.created_at, { includeTime: true })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
