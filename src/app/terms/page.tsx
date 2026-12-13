import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
  Scale,
} from "lucide-react";
import { Footer } from "@/components/sections/Footer";
import { getSiteSettings } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Official Terms & Conditions governing use of the Bengal State Table Tennis Association (BSTTA) website and digital portal.",
};

export const revalidate = 60;

const TOC_ITEMS = [
  { id: "acceptance", label: "1. Acceptance of Terms & Eligibility" },
  { id: "role-communications", label: "2. Role of BSTTA & Official Communications" },
  { id: "tournaments-conduct", label: "3. Tournament Entries, Rankings & Code of Conduct" },
  { id: "permitted-use", label: "4. Permitted Use & Prohibited Conduct" },
  { id: "intellectual-property", label: "5. Intellectual Property Rights" },
  { id: "external-links", label: "6. External Links & Third-Party Services" },
  { id: "disclaimers-liability", label: "7. Disclaimers & Limitation of Liability" },
  { id: "indemnification-changes", label: "8. Indemnification, Modifications & Severability" },
  { id: "governing-law", label: "9. Grievance Redressal & Governing Law" },
];

export default async function TermsAndConditionsPage() {
  const settings = await getSiteSettings();
  const orgName =
    settings.association_name || "Bengal State Table Tennis Association";
  const shortName = settings.short_name || "BSTTA";
  const email = settings.contact_email || "bstta.2020@gmail.com";
  const phone = settings.contact_phone || "+91 33 2248 4192";
  const address = (
    settings.secretariat_address ||
    "131/A, Kankulia Road, Ballygunge, Kolkata 700029, West Bengal, India"
  ).replace(/—/g, "-");

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0E172A]">
      {/* Sticky Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-slate-100/90 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <img
              src={settings.logo_url || "/images/bstta-logo.png"}
              alt={`${orgName} Logo`}
              className="h-9 w-9 shrink-0 rounded-full object-contain sm:h-11 sm:w-11"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold leading-tight text-[#0E172A] sm:text-sm">
                {orgName}
              </p>
              <p className="text-[11px] text-slate-500">
                Official Legal &amp; Portal Terms
              </p>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/privacy"
              className="hidden rounded-full border border-slate-200 bg-[#F5F7FA] px-4 py-2 text-xs font-medium text-[#0E172A] transition hover:border-slate-300 hover:bg-white sm:inline-flex"
            >
              Privacy Policy
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0E172A] px-4 py-2 text-xs font-medium text-white shadow-2xs transition hover:bg-[#1a2845] sm:px-5 sm:py-2.5"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#38BDF8]" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 py-8 sm:py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Hero Header Panel */}
          <div className="rounded-3xl bg-[#F5F7FA] p-6 sm:p-10 lg:p-12">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                Terms &amp; Conditions
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E172A] px-3.5 py-1 text-xs font-medium text-white tabular-nums">
                <Scale className="h-3.5 w-3.5 text-[#38BDF8]" />
                Last Updated: December 2026
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#0E172A] sm:text-4xl lg:text-5xl">
              Terms &amp; Conditions of Use
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Please read these Terms &amp; Conditions carefully before using
              the official website of the {orgName} ({shortName}). By accessing,
              browsing, downloading circulars, or submitting forms on this
              portal, you agree to be bound by these Terms, our{" "}
              <Link
                href="/privacy"
                className="font-semibold text-[#0E172A] underline decoration-[#3B82F6] underline-offset-2"
              >
                Privacy Policy
              </Link>
              , and all applicable laws of India, including the Indian Contract
              Act, 1872, the Information Technology Act, 2000, the Copyright
              Act, 1957, and the Digital Personal Data Protection Act, 2023.
            </p>
          </div>

          {/* Body Layout: Sticky TOC + Editorial Clauses */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Table of Contents */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-3xl bg-[#F5F7FA] p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Table of Contents
                </p>
                <nav
                  aria-label="Terms & Conditions Sections"
                  className="mt-3.5 space-y-1"
                >
                  {TOC_ITEMS.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className="flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-[#0E172A] sm:text-sm"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#3B82F6]" />
                    </a>
                  ))}
                </nav>

                <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-4 text-xs text-slate-600">
                  <p className="font-semibold text-[#0E172A]">
                    How we handle personal data
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Review our DPDP Act, 2023 compliant Privacy Policy for full
                    details on data collection, children&apos;s data, and your
                    rights.
                  </p>
                  <Link
                    href="/privacy"
                    className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[#0E172A] hover:text-[#3B82F6]"
                  >
                    Read Privacy Policy
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Legal Clauses */}
            <div className="space-y-6 lg:col-span-8">
              {/* Clause 1 */}
              <section
                id="acceptance"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Clause 1
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Acceptance of Terms &amp; Eligibility
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  This document is an electronic record published in accordance
                  with the Information Technology Act, 2000 and the rules framed
                  thereunder, and does not require any physical or digital
                  signature. By accessing or using this website, you confirm
                  that you have read, understood, and accepted these Terms &amp;
                  Conditions as a binding agreement under the Indian Contract
                  Act, 1872.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  If you are under 18 years of age (a minor), you may browse
                  publicly available schedules and results, but any submission
                  of personal contact forms, grievance letters, or tournament
                  registration details must be carried out under the supervision
                  and verifiable consent of a parent or lawful guardian.
                </p>
              </section>

              {/* Clause 2 */}
              <section
                id="role-communications"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Clause 2
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Role of {shortName} &amp; Official Communications
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  This website serves as the official digital information portal
                  of the {orgName} for publishing Secretariat circulars,
                  sanctioned tournament calendars, entry deadlines, state
                  rankings, verified championship results, and event media.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  While {shortName} strives for accuracy across every web
                  summary, in the event of any discrepancy or typographical
                  error between text displayed on a webpage and an official
                  signed PDF circular, prospectus, draw sheet, or applicable
                  Table Tennis Federation of India (TTFI) / {shortName}{" "}
                  competition regulation, the official signed PDF document and
                  governing competition rules shall prevail.
                </p>
              </section>

              {/* Clause 3 */}
              <section
                id="tournaments-conduct"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Clause 3
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Tournament Entries, Rankings &amp; Code of Conduct
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  All players, coaches, district associations, clubs, and
                  officials participating in {shortName}-sanctioned events agree
                  to comply strictly with:
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      The Constitution, Rules, and Regulations of {shortName},
                      the Table Tennis Federation of India (TTFI), and the
                      International Table Tennis Federation (ITTF).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Mandatory annual player registration, district endorsement
                      procedures, and authentic age-verification documentation
                      for all Cadet, Sub-Junior, and Youth categories.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Applicable standards of fair play, sportsmanship,
                      anti-doping (NADA / WADA), and disciplinary directives
                      issued by the Executive or Technical Committee.
                    </span>
                  </li>
                </ul>
              </section>

              {/* Clause 4 */}
              <section
                id="permitted-use"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Clause 4
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Permitted Use &amp; Prohibited Conduct
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  You may use this website solely for lawful informational,
                  sporting, and official communication purposes. You strictly
                  agree not to:
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Attempt unauthorized access to the protected{" "}
                      <code className="rounded bg-[#F5F7FA] px-1.5 py-0.5 text-xs text-[#0E172A]">
                        /admin
                      </code>{" "}
                      management panel, underlying databases, APIs, or hosting
                      infrastructure.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Use automated scrapers, bots, crawlers, or harvesting
                      scripts to extract player details, photographs, or bulk
                      portal data without prior written authorization from{" "}
                      {shortName}.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Impersonate any athlete, parent, coach, or district
                      association office bearer, or submit false, defamatory,
                      malicious, or spam messages through the Contact Us form.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Upload or transmit viruses, malicious code, or content
                      that disrupts the availability or security of this portal
                      in violation of the Information Technology Act, 2000.
                    </span>
                  </li>
                </ul>
              </section>

              {/* Clause 5 */}
              <section
                id="intellectual-property"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Clause 5 · Copyright Act, 1957
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Intellectual Property Rights
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  All content published on this portal, including the{" "}
                  {orgName} name, official emblem/crest, circulars, website
                  design, graphics, compilation of rankings, and official event
                  photographs, is the intellectual property of {shortName} or
                  its licensed contributors and is protected under the Copyright
                  Act, 1957 and applicable Indian intellectual property laws.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  Players, affiliated district units, and bona fide sports press
                  may download and cite official circulars, schedules, and
                  results for personal, non-commercial, or news reporting
                  purposes with clear attribution to {shortName}. Commercial
                  reproduction, logo misuse, or misrepresentation of official
                  association endorsement is strictly prohibited without prior
                  written consent.
                </p>
              </section>

              {/* Clause 6 */}
              <section
                id="external-links"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Clause 6
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  External Links &amp; Third-Party Services
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  This portal may include links to external websites, hosted PDF
                  prospectuses, social media handles, Table Tennis Federation of
                  India (TTFI) portals, Bengal Olympic Association (BOA) pages,
                  or affiliated district association sites. {shortName} does not
                  control and is not responsible for the availability, accuracy,
                  security, or privacy practices of external third-party
                  websites. Accessing external links is at your own discretion.
                </p>
              </section>

              {/* Clause 7 */}
              <section
                id="disclaimers-liability"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Clause 7
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Disclaimer of Warranties &amp; Limitation of Liability
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  This website and all information, circulars, and schedules
                  displayed on it are provided on an &ldquo;as is&rdquo; and
                  &ldquo;as available&rdquo; basis without warranties of any
                  kind, whether express or implied. While {shortName} makes
                  reasonable efforts to maintain uninterrupted availability, we
                  do not guarantee that the portal will be error-free or
                  continuously accessible without maintenance or network
                  interruptions.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  To the fullest extent permitted by Indian law, {shortName},
                  its Executive Committee, office bearers, and Secretariat staff
                  shall not be liable for any indirect, incidental, or
                  consequential loss arising out of your use of this website,
                  temporary hosting outages, third-party cloud disruptions, or
                  missed tournament entry deadlines caused by user connectivity
                  or technical issues.
                </p>
              </section>

              {/* Clause 8 */}
              <section
                id="indemnification-changes"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Clause 8
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Indemnification, Modification of Terms &amp; Severability
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  <strong className="text-[#0E172A]">Indemnification:</strong>{" "}
                  You agree to indemnify and hold harmless {shortName} and its
                  officials against any claims, losses, or liabilities resulting
                  from your breach of these Terms, misuse of the portal, or
                  violation of any third-party rights or applicable laws.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  <strong className="text-[#0E172A]">
                    Modification of Terms:
                  </strong>{" "}
                  {shortName} reserves the right to revise these Terms &amp;
                  Conditions at any time to reflect changes in sports governance
                  regulations, portal features, or Indian law. Updated Terms
                  take effect immediately upon publication with a revised
                  &ldquo;Last Updated&rdquo; date.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  <strong className="text-[#0E172A]">Severability:</strong> If
                  any provision of these Terms is held invalid or unenforceable
                  by a competent court, the remaining provisions shall continue
                  in full force and effect.
                </p>
              </section>

              {/* Clause 9: Governing Law Navy Box */}
              <section
                id="governing-law"
                className="scroll-mt-24 rounded-3xl bg-[#0E172A] p-6 text-white sm:p-8 lg:p-10"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                  Clause 9 · Jurisdiction
                </span>
                <h2 className="mt-3.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  Grievance Redressal &amp; Governing Law
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  These Terms &amp; Conditions are governed by and construed
                  exclusively in accordance with the laws of India. Any dispute,
                  claim, or proceeding arising out of or relating to this
                  website or these Terms shall be subject to the exclusive
                  jurisdiction of the competent courts in{" "}
                  <strong className="text-white">
                    Kolkata, West Bengal, India
                  </strong>
                  .
                </p>

                <div className="mt-6 rounded-2xl bg-white/8 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
                    Secretariat Contact &amp; Grievance Desk
                  </p>
                  <dl className="mt-3 grid grid-cols-1 gap-3 text-sm text-slate-200 sm:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                      <div>
                        <dt className="text-xs text-slate-400">Official Email</dt>
                        <dd className="mt-0.5 font-medium">
                          <a
                            href={`mailto:${email}`}
                            className="hover:text-[#38BDF8]"
                          >
                            {email}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                      <div>
                        <dt className="text-xs text-slate-400">Telephone</dt>
                        <dd className="mt-0.5 font-medium tabular-nums">
                          <a
                            href={`tel:${phone}`}
                            className="hover:text-[#38BDF8]"
                          >
                            {phone}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 sm:col-span-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                      <div>
                        <dt className="text-xs text-slate-400">
                          Registered Secretariat
                        </dt>
                        <dd className="mt-0.5 leading-relaxed">{address}</dd>
                      </div>
                    </div>
                  </dl>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
