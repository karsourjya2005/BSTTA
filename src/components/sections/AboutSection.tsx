import {
  ArrowUpRight,
  Building2,
  ChevronRight,
  Compass,
  Landmark,
  Mail,
  MapPin,
  ShieldCheck,
  Target,
} from "lucide-react";
import type { OfficeBearer, SiteSettings } from "@/types/database";

const OFFICIAL_WHO_WE_ARE =
  "The Bengal State Table Tennis Association (BSTTA) is the recognised state body responsible for the promotion, development and governance of table tennis throughout Bengal. Founded in 2020, the Association brings together district associations, clubs, academies, coaches, officials and players under one transparent and accountable framework.";

const OFFICIAL_MISSION =
  "To make table tennis accessible to every district of Bengal, to identify and nurture talent from the grassroots, and to provide a fair, well-organised and professionally managed competitive structure that enables Bengal players to excel at national and international level.";

const DEFAULT_MISSION_PILLARS = [
  "District Access",
  "Grassroots Talent",
  "Fair Competition",
];

const DEFAULT_AFFILIATIONS = [
  { short_name: "TTFI", subtitle: "National Affiliate" },
  { short_name: "BOA", subtitle: "State Olympic Body" },
];

const DEFAULT_OFFICE_BEARERS = [
  { id: "ob-1", role_title: "President", full_name: "Sri Swapan Banerjee" },
  {
    id: "ob-2",
    role_title: "Hony. Secretary",
    full_name: "Smt. Sharmi Sengupta",
  },
  {
    id: "ob-3",
    role_title: "Hony. Jt. Gen. Secy",
    full_name: "Smt. Mantu Ghosh",
  },
  {
    id: "ob-4",
    role_title: "Hony. Jt. Secy (Ch. II)",
    full_name: "Sri Rajat Das",
  },
];

export function AboutSection({
  settings,
  officeBearers = [],
}: {
  settings: SiteSettings;
  officeBearers?: OfficeBearer[];
}) {
  const rawParagraphs = settings.about_content
    .replace(/—/g, ",")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const whoWeAreText = rawParagraphs[0] || OFFICIAL_WHO_WE_ARE;
  const missionText = rawParagraphs[1] || OFFICIAL_MISSION;
  const missionPillars =
    Array.isArray(settings.mission_pillars) && settings.mission_pillars.length > 0
      ? settings.mission_pillars
      : DEFAULT_MISSION_PILLARS;
  const affiliations =
    Array.isArray(settings.affiliations) && settings.affiliations.length > 0
      ? settings.affiliations
      : DEFAULT_AFFILIATIONS;
  const officers =
    officeBearers.length > 0
      ? officeBearers
      : DEFAULT_OFFICE_BEARERS;

  return (
    <section
      id="about"
      className="scroll-mt-16 bg-white pt-5 pb-10 sm:scroll-mt-24 sm:pt-8 sm:pb-16 lg:pt-10 lg:pb-20"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Compact Header */}
        <div className="flex flex-wrap items-end justify-between gap-2.5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 sm:px-4 sm:py-1.5 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              About BSTTA
            </span>
            <h2 className="mt-2.5 text-2xl font-medium tracking-tight text-[#0D1526] sm:mt-3.5 sm:text-3xl lg:text-4xl">
              {settings.about_heading && settings.about_heading !== "About BSTTA"
                ? settings.about_heading.replace(/—/g, "-")
                : "Official State Governing Body"}
            </h2>
          </div>

          <div className="hidden items-center gap-2 rounded-full bg-[#F5F7FA] px-4 py-2 text-xs font-medium text-[#0D1526] sm:inline-flex">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#3B82F6]" />
            <span>
              Affiliated to TTFI &amp; BOA · Est. {settings.heritage_year}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 lg:hidden">
            Swipe cards
            <ChevronRight className="h-3.5 w-3.5 animate-nudge-x text-[#3B82F6]" />
          </span>
        </div>

        {/* Mobile: Side-scroll (~2 cards side-by-side) | Desktop: 12-Column Modular Bento Grid */}
        <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 pr-4 sm:mt-7 lg:grid lg:grid-cols-12 lg:gap-5 lg:overflow-visible lg:pb-0 lg:pr-0">
          {/* Module 1: Who We Are */}
          <div className="flex w-[64vw] min-w-[235px] shrink-0 snap-start flex-col justify-center rounded-2xl bg-[#F5F7FA] p-4 sm:w-[46vw] sm:rounded-3xl sm:p-7 lg:col-span-7 lg:w-auto lg:p-8">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#0D1526] shadow-2xs sm:h-9 sm:w-9 sm:rounded-2xl">
                <Compass className="h-4 w-4 text-[#3B82F6]" />
              </span>
              <h3 className="text-sm font-semibold text-[#0D1526] sm:text-base">
                Who we are
              </h3>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-700 sm:mt-4 sm:text-[15px] lg:text-base">
              {whoWeAreText}
            </p>
          </div>

          {/* Module 2: Official Registry & Key Office Bearers */}
          <div className="flex w-[64vw] min-w-[235px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-4 sm:w-[46vw] sm:rounded-3xl sm:p-7 lg:col-span-5 lg:w-auto lg:p-8">
            <div className="flex items-center gap-2.5">
              <img
                src={settings.logo_url || "/images/bstta-logo.png"}
                alt="BSTTA Official Emblem"
                className="h-8 w-8 shrink-0 rounded-full object-contain sm:h-10 sm:w-10"
              />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Official Registry
                </p>
                <h3 className="text-sm font-semibold text-[#0D1526] sm:text-base">
                  Office Bearers
                </h3>
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3">
              {officers.map((officer) => (
                <div
                  key={officer.id}
                  className="rounded-xl bg-[#F5F7FA] p-2.5 sm:rounded-2xl sm:p-3.5"
                >
                  <p className="truncate text-[10px] font-medium text-slate-500 sm:text-[11px]">
                    {officer.role_title}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold leading-snug text-[#0D1526] sm:mt-1 sm:text-sm">
                    {officer.full_name}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Module 3: Our Mission */}
          <div className="flex w-[64vw] min-w-[235px] shrink-0 snap-start flex-col justify-between rounded-2xl bg-[#0D1526] p-4 text-white sm:w-[46vw] sm:rounded-3xl sm:p-7 lg:col-span-7 lg:w-auto lg:p-8">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-[#38BDF8] sm:h-9 sm:w-9 sm:rounded-2xl">
                  <Target className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-semibold text-white sm:text-base">
                  Our mission
                </h3>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-200 sm:mt-4 sm:text-[15px] lg:text-base">
                {missionText}
              </p>
            </div>

            <div className="mt-4 hidden flex-wrap gap-2 border-t border-white/10 pt-4 sm:flex">
              {missionPillars.map((pillar) => (
                <span
                  key={pillar}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                  {pillar}
                </span>
              ))}
            </div>
          </div>

          {/* Module 4: Affiliations & Registered Office */}
          <div className="flex w-[64vw] min-w-[235px] shrink-0 snap-start flex-col justify-between gap-2.5 rounded-2xl bg-[#F5F7FA] p-4 sm:w-[46vw] sm:gap-4 sm:rounded-3xl sm:p-7 lg:col-span-5 lg:w-auto lg:p-8">
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {affiliations.slice(0, 4).map((aff, idx) => (
                <div
                  key={`${aff.short_name}-${idx}`}
                  className="rounded-xl bg-white p-3 sm:rounded-2xl sm:p-4"
                >
                  {idx % 2 === 0 ? (
                    <Landmark className="h-4 w-4 text-[#3B82F6]" />
                  ) : (
                    <Building2 className="h-4 w-4 text-[#3B82F6]" />
                  )}
                  <p className="mt-2 text-xs font-semibold text-[#0D1526]">
                    {aff.short_name}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-slate-500 sm:text-[11px]">
                    {aff.subtitle}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-white p-3 sm:rounded-2xl sm:p-4">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Registered Office
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#0D1526] sm:text-xs sm:leading-relaxed">
                    {settings.secretariat_address.replace(/—/g, "-")}
                  </p>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2.5">
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="inline-flex items-center gap-1 truncate text-[11px] font-medium text-[#0D1526] hover:text-[#3B82F6] sm:text-xs"
                >
                  <Mail className="h-3 w-3 shrink-0 text-[#3B82F6] sm:h-3.5 sm:w-3.5" />
                  <span className="truncate">{settings.contact_email}</span>
                </a>
                <a
                  href="#contact"
                  className="inline-flex shrink-0 items-center gap-0.5 text-[11px] font-medium text-slate-500 hover:text-[#0D1526] sm:text-xs"
                >
                  Contact
                  <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
