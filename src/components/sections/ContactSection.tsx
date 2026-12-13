"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { submitPublicInquiry } from "@/actions/inquiries";
import type { SiteSettings } from "@/types/database";

export function ContactSection({ settings }: { settings: SiteSettings }) {
  const [submitting, setSubmitting] = React.useState(false);
  const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [form, setForm] = React.useState({
    sender_name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [consentAccepted, setConsentAccepted] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!consentAccepted) {
      setErrorMsg(
        "Please agree to the Terms & Conditions and Privacy Policy before sending your message."
      );
      return;
    }

    setSubmitting(true);

    const res = await submitPublicInquiry({
      sender_name: form.sender_name,
      email: form.email,
      phone: form.phone,
      message: form.message,
      category: "General",
      consent_accepted: consentAccepted,
    });

    setSubmitting(false);

    if (!res.success) {
      setErrorMsg(res.error ?? "Unable to send your message right now.");
      return;
    }

    setSuccessMsg(
      res.message ??
        "Thank you. Your message has been sent to the BSTTA Secretariat."
    );
    setForm({
      sender_name: "",
      email: "",
      phone: "",
      message: "",
    });
    setConsentAccepted(false);
  };

  return (
    <section
      id="contact"
      className="scroll-mt-16 border-t border-slate-100 bg-white py-10 sm:scroll-mt-24 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="mb-5 sm:mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 sm:px-4 sm:py-1.5 sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
            Contact
          </span>
          <h2 className="mt-2.5 text-2xl font-medium tracking-tight text-[#0D1526] sm:mt-3.5 sm:text-3xl lg:text-4xl">
            Get in touch
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
          {/* Left: Compact Dark Navy Secretariat Card */}
          <div className="flex flex-col justify-between rounded-2xl bg-[#0D1526] p-5 text-white sm:rounded-3xl sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium text-white sm:text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                Kolkata Secretariat
              </span>
              <h3 className="mt-3 text-lg font-medium tracking-tight text-white sm:mt-5 sm:text-2xl sm:font-normal">
                {settings.association_name}
              </h3>
            </div>

            <ul className="mt-5 grid grid-cols-1 gap-3.5 text-xs text-slate-200 sm:mt-8 sm:space-y-4 sm:text-sm">
              <li className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#38BDF8] sm:h-9 sm:w-9">
                  <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-slate-400 sm:text-xs">
                    Address
                  </p>
                  <p className="mt-0.5 leading-snug">
                    {settings.secretariat_address.replace(/—/g, "-")}
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#38BDF8] sm:h-9 sm:w-9">
                  <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-slate-400 sm:text-xs">
                    Email
                  </p>
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="mt-0.5 block font-medium text-white hover:text-[#38BDF8]"
                  >
                    {settings.contact_email}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#38BDF8] sm:h-9 sm:w-9">
                  <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-slate-400 sm:text-xs">
                    Phone
                  </p>
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="mt-0.5 block font-medium tabular-nums text-white hover:text-[#38BDF8]"
                  >
                    {settings.contact_phone}
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#38BDF8] sm:h-9 sm:w-9">
                  <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-medium text-slate-400 sm:text-xs">
                    Hours
                  </p>
                  <p className="mt-0.5 text-slate-300">
                    {settings.office_hours.replace(/[—–]/g, "to")}
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Right: Compact Cool-Gray Contact Form */}
          <div className="rounded-2xl bg-[#F5F7FA] p-5 sm:rounded-3xl sm:p-8 lg:col-span-7 lg:p-10">
            <h3 className="text-base font-semibold text-[#0D1526] sm:text-xl sm:font-medium">
              Send a message
            </h3>

            {successMsg && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-white p-3.5 text-xs text-emerald-800 sm:text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p>{successMsg}</p>
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-white p-3.5 text-xs text-red-700 sm:text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <p>{errorMsg}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3 sm:mt-6 sm:space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                <div>
                  <label
                    htmlFor="bstta_name"
                    className="mb-1 block text-xs font-medium text-[#0D1526]"
                  >
                    Name *
                  </label>
                  <input
                    id="bstta_name"
                    required
                    value={form.sender_name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, sender_name: e.target.value }))
                    }
                    placeholder="Full name"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#0D1526] placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none sm:h-12 sm:rounded-2xl sm:px-4"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bstta_email"
                    className="mb-1 block text-xs font-medium text-[#0D1526]"
                  >
                    Email *
                  </label>
                  <input
                    id="bstta_email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    placeholder="you@example.com"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#0D1526] placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none sm:h-12 sm:rounded-2xl sm:px-4"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="bstta_phone"
                  className="mb-1 block text-xs font-medium text-[#0D1526]"
                >
                  Phone
                </label>
                <input
                  id="bstta_phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  placeholder="+91 98XXX XXXXX"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm tabular-nums text-[#0D1526] placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none sm:h-12 sm:rounded-2xl sm:px-4"
                />
              </div>

              <div>
                <label
                  htmlFor="bstta_message"
                  className="mb-1 block text-xs font-medium text-[#0D1526]"
                >
                  Message *
                </label>
                <textarea
                  id="bstta_message"
                  required
                  rows={3}
                  minLength={10}
                  value={form.message}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, message: e.target.value }))
                  }
                  placeholder="Write your message..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-[#0D1526] placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none sm:rounded-2xl sm:p-4"
                />
              </div>

              {/* Mandatory Legal & DPDP Consent Checkbox */}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4">
                <label
                  htmlFor="bstta_legal_consent"
                  className="flex items-start gap-3 text-xs leading-relaxed text-[#0D1526] sm:text-sm cursor-pointer"
                >
                  <input
                    id="bstta_legal_consent"
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => {
                      setConsentAccepted(e.target.checked);
                      if (e.target.checked) setErrorMsg(null);
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#0D1526] accent-[#0D1526] focus:ring-2 focus:ring-[#3B82F6] cursor-pointer"
                  />
                  <span>
                    I agree to the{" "}
                    <a
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0D1526] underline decoration-[#3B82F6] underline-offset-2 transition hover:text-[#3B82F6]"
                    >
                      Terms &amp; Conditions
                    </a>{" "}
                    and{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0D1526] underline decoration-[#3B82F6] underline-offset-2 transition hover:text-[#3B82F6]"
                    >
                      Privacy Policy
                    </a>
                  </span>
                </label>
                <p className="mt-2 pl-7 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
                  Your name, email, phone, and message are collected solely to
                  respond to your inquiry and handled under our Privacy Policy.
                </p>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={submitting || !consentAccepted}
                  aria-disabled={submitting || !consentAccepted}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0D1526] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#1a2845] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 cursor-pointer sm:w-auto sm:text-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message
                      <ArrowUpRight
                        className={`h-4 w-4 ${
                          consentAccepted ? "text-[#38BDF8]" : "text-slate-400"
                        }`}
                      />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
