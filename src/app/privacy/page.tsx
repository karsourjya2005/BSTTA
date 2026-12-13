import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { Footer } from "@/components/sections/Footer";
import { getSiteSettings } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Official Privacy Policy of the Bengal State Table Tennis Association (BSTTA), compliant with India's Digital Personal Data Protection (DPDP) Act, 2023 and DPDP Rules, 2025.",
};

export const revalidate = 60;

const TOC_ITEMS = [
  { id: "data-fiduciary", label: "1. Identity of Data Fiduciary" },
  { id: "data-collected", label: "2. Personal Data Collected & Purpose" },
  { id: "lawful-basis", label: "3. Lawful Basis & Voluntary Consent" },
  { id: "childrens-data", label: "4. Protection of Children's Data" },
  { id: "security-infrastructure", label: "5. Storage, Security & Cross-Border Cloud" },
  { id: "retention-erasure", label: "6. Data Retention & Erasure" },
  { id: "breach-notification", label: "7. Personal Data Breach Notification" },
  { id: "data-principal-rights", label: "8. Rights of Data Principals" },
  { id: "data-principal-duties", label: "9. Duties of Data Principals" },
  { id: "grievance-officer", label: "10. Designated Grievance Officer" },
];

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  const orgName =
    settings.association_name || "Bengal State Table Tennis Association";
  const email = settings.contact_email || "bstta.2020@gmail.com";
  const phone = settings.contact_phone || "+91 33 2248 4192";
  const address = (
    settings.secretariat_address ||
    "131/A, Kankulia Road, Ballygunge, Kolkata 700029, West Bengal, India"
  ).replace(/—/g, "-");
  const officeHours = (
    settings.office_hours || "Mon to Sat, 11:00 AM to 6:00 PM IST"
  ).replace(/[—–]/g, "to");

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
                Official Legal &amp; Data Protection Portal
              </p>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/terms"
              className="hidden rounded-full border border-slate-200 bg-[#F5F7FA] px-4 py-2 text-xs font-medium text-[#0E172A] transition hover:border-slate-300 hover:bg-white sm:inline-flex"
            >
              Terms &amp; Conditions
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
                Privacy Policy
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E172A] px-3.5 py-1 text-xs font-medium text-white tabular-nums">
                <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
                Last Updated: December 2026 | Policy Version: v1.0
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#0E172A] sm:text-4xl lg:text-5xl">
              Privacy Policy &amp; Data Protection Notice
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
              The {orgName} ({settings.short_name || "BSTTA"}) is committed to
              protecting the personal data of players, parents, guardians,
              coaches, match officials, district administrators, and website
              visitors. This Privacy Policy explains how we collect, use, store,
              and safeguard personal data in compliance with India&apos;s Digital
              Personal Data Protection Act, 2023 (DPDP Act), the Digital
              Personal Data Protection Rules, 2025 (DPDP Rules), and the
              Information Technology Act, 2000.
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
                <nav aria-label="Privacy Policy Sections" className="mt-3.5 space-y-1">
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
                    Need to review website rules?
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Read our Terms &amp; Conditions covering tournament rules,
                    intellectual property, and permissible use.
                  </p>
                  <Link
                    href="/terms"
                    className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[#0E172A] hover:text-[#3B82F6]"
                  >
                    Read Terms &amp; Conditions
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </aside>

            {/* Legal Sections */}
            <div className="space-y-6 lg:col-span-8">
              {/* Section 1 */}
              <section
                id="data-fiduciary"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 1
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Identity of Data Fiduciary
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  For the purposes of the Digital Personal Data Protection Act,
                  2023, the Data Fiduciary determining the purpose and means of
                  processing personal data through this portal is the{" "}
                  <strong className="font-semibold text-[#0E172A]">
                    {orgName} ({settings.short_name || "BSTTA"})
                  </strong>
                  , established in {settings.heritage_year || 2020} and having
                  its registered Secretariat in Kolkata, West Bengal, India.
                  BSTTA is the recognised state governing body for table tennis
                  in West Bengal, affiliated with the Table Tennis Federation of
                  India (TTFI) and the Bengal Olympic Association (BOA).
                </p>
              </section>

              {/* Section 2 */}
              <section
                id="data-collected"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 2 · DPDP Section 5 &amp; Rule 3
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Itemised Personal Data Collected &amp; Specified Purpose
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  In accordance with Section 5 of the DPDP Act, 2023 and Rule 3
                  of the DPDP Rules, 2025, BSTTA provides below a clear,
                  itemised description of the personal data collected on this
                  website and the specific purposes for which each category is
                  processed:
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div className="rounded-2xl bg-[#F5F7FA] p-4 sm:p-5">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      A. Contact &amp; Grievance Inquiries
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <strong className="text-[#0E172A]">Data items:</strong>{" "}
                      Full name, email address, optional phone number, district,
                      inquiry subject, message content, consent confirmation,
                      consent timestamp, and policy version.
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <strong className="text-[#0E172A]">Purpose:</strong>{" "}
                      Responding to official queries, tournament or registration
                      questions, grievance redressal, and Secretariat
                      communication.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FA] p-4 sm:p-5">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      B. Official Sports Records Published Publicly
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <strong className="text-[#0E172A]">Data items:</strong>{" "}
                      Player names, district association codes/names, tournament
                      entries, age-group categories, match draws, verified
                      results, state rankings, office bearer names, and official
                      event photographs.
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <strong className="text-[#0E172A]">Purpose:</strong>{" "}
                      Transparent sports administration, publishing sanctioned
                      rankings and championship results, media documentation,
                      and historical archiving.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FA] p-4 sm:p-5">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      C. Admin Portal Accounts
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <strong className="text-[#0E172A]">Data items:</strong>{" "}
                      Official email address, administrator full name, role
                      designation, and encrypted authentication credentials.
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <strong className="text-[#0E172A]">Purpose:</strong>{" "}
                      Strictly restricted to authorized Secretariat and
                      Technical Committee officials to publish notices, manage
                      tournaments, verify results, and resolve inquiries.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FA] p-4 sm:p-5">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      D. Technical &amp; Security Logs
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <strong className="text-[#0E172A]">Data items:</strong>{" "}
                      Standard server request logs (IP address, timestamps,
                      request paths) and strictly necessary session cookies for
                      security and admin login sessions.
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      <strong className="text-[#0E172A]">Purpose:</strong>{" "}
                      Website reliability, abuse prevention, and auditability.
                      BSTTA does not deploy third-party advertising trackers,
                      cross-site tracking pixels, or behavioral profiling tools.
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 3 */}
              <section
                id="lawful-basis"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 3 · DPDP Sections 6 &amp; 7
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Lawful Basis &amp; Voluntary Consent
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  Under Section 6 of the DPDP Act, 2023, personal data submitted
                  through our Contact Us form is processed strictly on the basis
                  of your free, specific, informed, unconditional, and
                  unambiguous consent, recorded via a clear affirmative action
                  (ticking the unchecked consent checkbox prior to submission).
                  We record the consent status, timestamp, and policy version so
                  consent can be audited and verified.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  Where applicable, BSTTA may also process personal data for
                  certain Legitimate Uses permitted under Section 7 of the DPDP
                  Act, 2023, such as where a Data Principal voluntarily provides
                  personal data for a specified sporting or administrative
                  purpose (for example, submitting a tournament entry through an
                  affiliated district association), or where processing is
                  required to comply with any applicable Indian law, court
                  order, or statutory sports governance obligation.
                </p>
              </section>

              {/* Section 4 */}
              <section
                id="childrens-data"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 4 · DPDP Section 9 &amp; Rules 10-11
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Protection of Children&apos;s Personal Data &amp; Persons with
                  Disabilities
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  As a state sports governing body conducting Nursery, Cadet,
                  Sub-Junior, and Youth competitions across U-11, U-13, U-15,
                  U-17, and U-19 categories, BSTTA recognises the heightened
                  protection owed to children under 18 years of age and persons
                  with disabilities who have a lawful guardian under Section 9
                  of the DPDP Act, 2023 and Rules 10 and 11 of the DPDP Rules,
                  2025.
                </p>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      <strong className="text-[#0E172A]">
                        Verifiable Parent or Lawful Guardian Consent:
                      </strong>{" "}
                      Personal data of athletes under 18 years of age (or
                      persons with disabilities requiring a lawful guardian) is
                      collected and processed only with verifiable consent of a
                      parent or lawful guardian obtained through official
                      affiliated district association and tournament entry
                      workflows. Minors should not submit personal contact forms
                      independently without parent or guardian involvement.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      <strong className="text-[#0E172A]">
                        Strict Prohibition on Tracking &amp; Targeted Ads:
                      </strong>{" "}
                      BSTTA strictly prohibits behavioral monitoring, profiling,
                      detrimental processing, or targeted advertising directed
                      at children on this website or any BSTTA digital service.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      <strong className="text-[#0E172A]">
                        Guardian Takedown &amp; Correction Requests:
                      </strong>{" "}
                      Parents or lawful guardians may contact our Grievance
                      Officer at any time to review, update, or request removal
                      of a minor&apos;s event photograph or contact details.
                    </span>
                  </li>
                </ul>
              </section>

              {/* Section 5 */}
              <section
                id="security-infrastructure"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 5 · DPDP Sections 8 &amp; 16, Rules 6 &amp; 15
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Data Storage, Security Safeguards &amp; Cross-Border Cloud
                  Infrastructure
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  BSTTA implements reasonable technical and organisational
                  security safeguards pursuant to Section 8(5) of the DPDP Act,
                  2023 and Rule 6 of the DPDP Rules, 2025 to prevent personal
                  data breaches:
                </p>

                <div className="mt-4 rounded-2xl bg-[#F5F7FA] p-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0E172A]">
                    <Lock className="h-4 w-4 text-[#3B82F6]" />
                    Technical &amp; Organisational Safeguards
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    <li>
                      1. End-to-end TLS/HTTPS encryption for all data in transit
                      between your device and our servers.
                    </li>
                    <li>
                      2. Industry-standard AES-256 encryption at rest for hosted
                      databases, backups, and uploaded PDF/image storage.
                    </li>
                    <li>
                      3. PostgreSQL Row Level Security (RLS) enforcing strict
                      database-level isolation so public visitors can never read
                      private contact inquiries or admin profiles.
                    </li>
                    <li>
                      4. Role-based admin access control (RBAC) restricted to
                      verified BSTTA Secretariat and Technical Committee
                      accounts with server-side session verification.
                    </li>
                    <li>
                      5. Retention of relevant security and access logs for at
                      least 1 year to support detection, investigation, and
                      remediation of unauthorized access.
                    </li>
                  </ul>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  <strong className="font-semibold text-[#0E172A]">
                    Data Processors &amp; Cross-Border Hosting Disclosure:
                  </strong>{" "}
                  To provide fast, reliable portal availability, BSTTA engages
                  reputed cloud Data Processors under contractual security and
                  confidentiality obligations: (a){" "}
                  <strong className="text-[#0E172A]">Vercel Inc.</strong> for
                  web application hosting and global edge delivery, and (b){" "}
                  <strong className="text-[#0E172A]">Supabase Inc.</strong> for
                  managed PostgreSQL database, authentication, and file storage,
                  currently provisioned in the{" "}
                  <strong className="text-[#0E172A]">
                    ap-northeast-2 (Seoul)
                  </strong>{" "}
                  cloud region. Cross-border processing is conducted strictly in
                  compliance with Section 16 of the DPDP Act, 2023 and Rule 15
                  of the DPDP Rules, 2025, and remains subject to any Central
                  Government directions or country-level restrictions notified
                  from time to time.
                </p>
              </section>

              {/* Section 6 */}
              <section
                id="retention-erasure"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 6 · DPDP Rule 8
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Data Retention &amp; Erasure
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  BSTTA retains personal data only for as long as necessary to
                  fulfill the specified purpose or as required by Indian law:
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      <strong className="text-[#0E172A]">
                        Contact &amp; Grievance Inquiries:
                      </strong>{" "}
                      Retained only until the inquiry or grievance is resolved
                      and for a reasonable administrative or audit period
                      thereafter. Once the purpose is no longer served, personal
                      data is securely erased in accordance with Rule 8 of the
                      DPDP Rules, 2025, with advance notice provided where
                      applicable.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      <strong className="text-[#0E172A]">
                        Official Championship Results &amp; Sporting Archives:
                      </strong>{" "}
                      Verified tournament results, state ranking lists, and
                      official association circulars are preserved as permanent
                      historical sporting records under applicable archiving and
                      publicly available sporting record exemptions.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      <strong className="text-[#0E172A]">Security Logs:</strong>{" "}
                      Access and security audit logs are retained for a minimum
                      period of 1 year as required under Rule 6 of the DPDP
                      Rules, 2025.
                    </span>
                  </li>
                </ul>
              </section>

              {/* Section 7 */}
              <section
                id="breach-notification"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 7 · DPDP Rule 7
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Personal Data Breach Notification
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  In the unlikely event of a personal data breach affecting
                  personal data held by BSTTA, we will promptly notify both the{" "}
                  <strong className="text-[#0E172A]">
                    Data Protection Board of India (DPBI)
                  </strong>{" "}
                  and each affected Data Principal without delay in accordance
                  with Section 8(6) of the DPDP Act, 2023 and Rule 7 of the DPDP
                  Rules, 2025. Such notification will describe the nature,
                  extent, and timing of the breach, likely consequences,
                  remedial and mitigation measures implemented by BSTTA, safety
                  steps affected individuals can take, and contact details of
                  our designated Grievance Officer.
                </p>
              </section>

              {/* Section 8 */}
              <section
                id="data-principal-rights"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 8 · DPDP Sections 11-14 &amp; Rule 14
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Rights of Data Principals
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  Under Sections 11 to 14 of the DPDP Act, 2023 and Rule 14 of
                  the DPDP Rules, 2025, every Data Principal has the following
                  rights, which may be exercised by emailing our Grievance
                  Officer at{" "}
                  <a
                    href={`mailto:${email}`}
                    className="font-semibold text-[#0E172A] underline decoration-[#3B82F6] underline-offset-2"
                  >
                    {email}
                  </a>{" "}
                  with reasonable proof of identity:
                </p>

                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl bg-[#F5F7FA] p-4">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      1. Right to Access Information
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      Request a clear summary of your personal data being
                      processed by BSTTA, the processing activities undertaken,
                      and the identities of Data Processors or third parties
                      with whom such data has been shared.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FA] p-4">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      2. Right to Correction, Completion, Updating &amp; Erasure
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      Request correction of inaccurate or misleading personal
                      data, completion of incomplete data, updating of contact
                      records, or erasure of personal data no longer necessary
                      for the stated purpose (subject to legal retention
                      requirements).
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FA] p-4">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      3. Right to Withdraw Consent
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      Withdraw your consent at any time with comparable ease by
                      sending a simple email to our Grievance Officer with the
                      subject line &ldquo;Withdraw Consent&rdquo;. Upon
                      verification, BSTTA will cease processing the relevant
                      personal data within a reasonable period, without
                      affecting the legality of processing carried out prior to
                      withdrawal.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FA] p-4">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      4. Right to Nominate
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      Nominate another individual who may exercise your Data
                      Principal rights under the DPDP Act in the event of your
                      death or incapacity, by submitting a written nomination
                      request to the BSTTA Secretariat.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F5F7FA] p-4">
                    <h3 className="text-sm font-semibold text-[#0E172A]">
                      5. Right to Grievance Redressal
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      Lodge a formal grievance regarding any act or omission by
                      BSTTA in performing its data protection obligations. If
                      your grievance remains unresolved after exhausting
                      BSTTA&apos;s internal redressal mechanism, you have the
                      right to escalate the complaint to the Data Protection
                      Board of India (DPBI).
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 9 */}
              <section
                id="data-principal-duties"
                className="scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#0E172A]">
                  Section 9 · DPDP Section 15
                </span>
                <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#0E172A] sm:text-2xl">
                  Duties of Data Principals
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                  While exercising rights or submitting data on this portal,
                  Section 15 of the DPDP Act, 2023 requires every Data Principal
                  to:
                </p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Comply with all applicable Indian laws while exercising
                      rights under the DPDP Act.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Not impersonate another player, parent, coach, or district
                      official while providing personal data.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Provide only verifiably authentic information when
                      requesting correction, erasure, or tournament
                      documentation, and not suppress material facts.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>
                      Not register false or frivolous grievances or complaints
                      with BSTTA or the Data Protection Board of India.
                    </span>
                  </li>
                </ul>
              </section>

              {/* Section 10: Grievance Officer Navy Box */}
              <section
                id="grievance-officer"
                className="scroll-mt-24 rounded-3xl bg-[#0E172A] p-6 text-white sm:p-8 lg:p-10"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                  Section 10 · DPDP Rule 9 Contact
                </span>
                <h2 className="mt-3.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  Designated Grievance Officer &amp; Data Protection Contact
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  For any privacy inquiry, consent withdrawal, access,
                  correction, erasure, nomination request, or data protection
                  grievance, please contact our designated officer:
                </p>

                <div className="mt-6 rounded-2xl bg-white/8 p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
                    Designation
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    Honorary Secretary / Designated Data Protection &amp;
                    Grievance Officer, {orgName}
                  </p>

                  <dl className="mt-4 grid grid-cols-1 gap-3.5 text-sm text-slate-200 sm:grid-cols-2">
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
                          Secretariat Address
                        </dt>
                        <dd className="mt-0.5 leading-relaxed">{address}</dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 sm:col-span-2">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                      <div>
                        <dt className="text-xs text-slate-400">
                          Office Hours &amp; Expected Response Timeline
                        </dt>
                        <dd className="mt-0.5 leading-relaxed text-slate-300">
                          {officeHours}. We acknowledge grievances within 7
                          working days and aim to resolve all valid requests
                          within 30 days (and strictly within the statutory
                          timeline prescribed under the DPDP Rules, 2025).
                        </dd>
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
