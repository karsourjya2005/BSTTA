"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { signInAdmin } from "@/actions/auth";

function LoginFormContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const nextPath = searchParams.get("next") || "/admin";

  const [loading, setLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await signInAdmin(formData);
    setLoading(false);

    if (!result.success) {
      setError(result.error ?? "Sign-in failed.");
      return;
    }

    const target = nextPath.startsWith("/admin") ? nextPath : "/admin";
    window.location.assign(target);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0D1526]">
      {/* Minimal Top Bar matching Public Navbar */}
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3">
            <img
              src="/images/bstta-logo.png"
              alt="Bengal State Table Tennis Association Logo"
              className="h-9 w-9 shrink-0 rounded-full object-contain sm:h-11 sm:w-11"
            />
            <span className="max-w-[180px] text-xs font-semibold leading-tight tracking-tight text-[#0D1526] sm:max-w-none sm:text-[15px]">
              Bengal State Table Tennis Association
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#0D1526] transition hover:border-[#0D1526] hover:bg-[#F5F7FA]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Website</span>
          </Link>
        </div>
      </header>

      {/* Main Split Sign-In Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid w-full max-w-4xl grid-cols-1 gap-5 md:grid-cols-12">
          {/* Left Dark Navy Brand Panel (Desktop/Tablet) */}
          <div className="relative hidden flex-col justify-between overflow-hidden rounded-3xl bg-[#0D1526] p-8 text-white md:col-span-5 md:flex lg:p-9">
            <img
              src="/images/hero-action.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0D1526]/85 via-[#0D1526]/80 to-[#0D1526]/95" />

            <div className="relative">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />
                Secretariat CMS · Est. 2020
              </span>

              <h1 className="mt-6 text-2xl font-medium leading-snug tracking-tight text-white lg:text-3xl">
                BSTTA Admin Portal
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Publish official circulars, upload tournament posters and
                brochures, update category winners, and review inquiries from
                one unified dashboard.
              </p>
            </div>

            <div className="relative space-y-3 border-t border-white/10 pt-5 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>Protected by Supabase Auth &amp; Row Level Security</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Affiliated to TTFI &amp; Bengal Olympic Association
              </p>
            </div>
          </div>

          {/* Right Soft Cool-Gray Sign-In Form */}
          <div className="rounded-3xl bg-[#F5F7FA] p-6 sm:p-8 md:col-span-7 lg:p-10">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-[11px] font-medium text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                Admin Sign In
              </span>

              <h2 className="mt-4 text-2xl font-medium tracking-tight text-[#0D1526] sm:text-3xl">
                Sign in to continue
              </h2>
              <p className="mt-1.5 text-xs text-slate-500 sm:text-sm">
                Authorized Secretariat &amp; Technical Committee access only.
              </p>
            </div>

            {reason === "setup" && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-white p-3.5 text-xs text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-semibold">Supabase Setup Required</p>
                  <p className="mt-0.5 leading-relaxed text-slate-600">
                    Add your Supabase URL and anon key to{" "}
                    <code className="font-mono text-[#0D1526]">.env.local</code>
                    , run{" "}
                    <code className="font-mono text-[#0D1526]">
                      supabase/schema.sql
                    </code>
                    , and add your user to{" "}
                    <code className="font-mono text-[#0D1526]">
                      admin_profiles
                    </code>
                    .
                  </p>
                </div>
              </div>
            )}

            {reason === "unauthorized" && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-white p-3.5 text-xs text-amber-900">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-semibold">Admin Verification Required</p>
                  <p className="mt-0.5 leading-relaxed text-slate-600">
                    Your session could not verify an active{" "}
                    <code className="font-mono text-[#0D1526]">
                      admin_profiles
                    </code>{" "}
                    row. Check the server console for the exact Supabase error
                    and sign in again.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-white p-3.5 text-xs font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-medium text-[#0D1526]"
                >
                  Official Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="bstta.2020@gmail.com"
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-[#0D1526] placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none sm:h-12"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-medium text-[#0D1526]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-4 pr-11 text-sm text-[#0D1526] placeholder:text-slate-400 focus:border-[#3B82F6] focus:outline-none sm:h-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-[#0D1526] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0D1526] px-6 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1a2845] hover:shadow-md disabled:pointer-events-none disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <span>Sign In to Admin CMS</span>
                      <ArrowUpRight className="h-4 w-4 text-[#38BDF8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-slate-200/80 pt-4 text-xs text-slate-500">
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-medium text-[#0D1526] transition hover:text-[#3B82F6]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Public Website
              </Link>
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-[#3B82F6]" />
                Protected by RLS
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-500">
          Loading sign-in portal...
        </div>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}
