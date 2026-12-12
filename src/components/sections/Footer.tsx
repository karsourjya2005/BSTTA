import Link from "next/link";
import type { SiteSettings } from "@/types/database";

const JUMP_LINKS = [
  { href: "#about", label: "About Us" },
  { href: "#notices", label: "Notices" },
  { href: "#tournaments", label: "Tournaments" },
  { href: "#results", label: "Results" },
  { href: "#gallery", label: "Gallery" },
  { href: "#contact", label: "Contact" },
];

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <a href="#top" className="flex items-center gap-2.5 sm:gap-3">
            <img
              src={settings.logo_url || "/images/bstta-logo.png"}
              alt={`${settings.association_name} Logo`}
              className="h-9 w-9 shrink-0 rounded-full object-contain sm:h-10 sm:w-10"
            />
            <div>
              <p className="text-xs font-semibold text-[#0D1526] sm:text-sm">
                {settings.association_name}
              </p>
              <p className="text-[11px] text-slate-500 sm:text-xs">
                Est. {settings.heritage_year} · West Bengal
              </p>
            </div>
          </a>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 sm:gap-x-6 sm:text-sm"
          >
            {JUMP_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition hover:text-[#0D1526]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-[11px] text-slate-400 sm:mt-8 sm:pt-6 sm:text-xs">
          <p>
            © {year} {settings.association_name}
          </p>
          <Link
            href="/login"
            className="font-medium text-slate-400 transition hover:text-[#0D1526]"
          >
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
