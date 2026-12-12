# AGENTS.md — Bengal State Table Tennis Association (BSTTA)

Shared workspace architecture, coding standards, and visual design rules for the BSTTA single-page public website and 6-module Admin CMS.

## Architecture & Team Ownership
- **Stack**: Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Supabase (`@supabase/ssr` + PostgreSQL + RLS + Storage), Lucide Icons, Zod.
- **Public Website (`src/app/page.tsx`, `src/components/sections/*`)**: Single scrolling editorial portal composed of 1 file per section for zero merge conflicts (`Navbar`, `HeroSection`, `AboutSection`, `NoticesSection`, `TournamentsSection`, `ResultsSection`, `GallerySection`, `ContactSection`, `Footer`).
- **Admin CMS (`src/app/admin/*`, `src/app/login/*`, `src/components/admin/*`)**: 6 focused modules (`page.tsx` dashboard + site settings/stats, `notices`, `tournaments`, `results`, `gallery`, `inquiries`) protected by `src/middleware.ts`, `src/app/admin/layout.tsx`, and every mutating Server Action in `src/actions/*`.
- **Shared Core (`src/types/database.ts`, `src/lib/*`, `src/actions/*`, `src/components/ui/*`, `supabase/*`)**: Single source of truth between public sections and admin CMS.

## Visual & Editorial Design Rules
- **Palette**:
  - Heritage Navy (`#0B1F3A`, `#102A4C`) for primary headers, navigation, and multi-column footer.
  - Championship Crimson (`#C81E3A`) for live ticker badges, primary CTAs, and active highlights.
  - Crest Gold (`#C9972C`) for championship highlights and affiliation accents.
  - Crisp Paper (`#F8FAFC` / `#FFFFFF`) with slate hairlines (`#E2E8F0`) for editorial readability.
- **Typography**:
  - Editorial display serif (`Playfair Display`) for association headlines and section headings.
  - Geometric sans (`Plus Jakarta Sans`) for UI, cards, tables, and body text.
  - Always apply `tabular-nums` to stats, dates, and reference numbers.
- **Indian Locale Formatting**:
  - Always use `formatIndianDate` (`DD MMM YYYY`, `en-IN`) and IST context for circulars, deadlines, and tournament calendars.

## Security & Data Rules
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to client code or commit `.env.local`.
- Every admin Server Action must verify both an authenticated Supabase user and a matching active row in `public.admin_profiles`.
- Always call `revalidatePath("/")` and the matching `/admin/*` route after any database mutation.
- Keep `supabase/schema.sql`, `supabase/seed.sql`, and `src/types/database.ts` strictly synchronized.
