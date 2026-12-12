import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-24 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-gold-500 shadow-lg">
        <Compass className="h-8 w-8" />
      </div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-crimson-600">
        Error 404
      </p>
      <h1 className="mt-2 font-editorial text-4xl font-bold text-navy-900 sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600">
        The link you requested could not be found on the Bengal State Table
        Tennis Association portal.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Homepage
        </Link>
        <Link
          href="/#tournaments"
          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          Upcoming Tournaments
        </Link>
      </div>
    </div>
  );
}
