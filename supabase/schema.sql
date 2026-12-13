-- ============================================================================
-- Bengal State Table Tennis Association (BSTTA) — Streamlined Supabase Schema
-- Covers all 6 public sections + Protected Admin CMS + RLS + Storage Buckets
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper: updated_at trigger function
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Admin Profiles (links Supabase Auth users to CMS permissions)
-- ----------------------------------------------------------------------------
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'admin' check (role in ('super_admin', 'admin', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_admin_profiles_updated_at on public.admin_profiles;
create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

create or replace function public.is_bstta_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and is_active = true
      and role in ('super_admin', 'admin', 'editor')
  );
$$;

create or replace function public.is_bstta_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and role = 'super_admin'
      and is_active = true
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. Site Settings & About Us Stats (singleton row: id = 1)
-- ----------------------------------------------------------------------------
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  association_name text not null default 'Bengal State Table Tennis Association',
  short_name text not null default 'BSTTA',
  logo_url text default '/images/bstta-logo.png',
  affiliation_text text not null default 'Affiliated to Table Tennis Federation of India (TTFI) & Bengal Olympic Association',
  hero_badge text not null default 'Est. 2020 · Affiliated to TTFI & BOA',
  hero_title text not null default 'Advancing Table Tennis Across West Bengal',
  hero_subtitle text not null default 'Official state portal for sanctioned championships, verified results, Secretariat circulars, and table tennis governance across Bengal.',
  hero_banner_url text default '/images/default-banner.jpg',
  hero_slides jsonb not null default '[]'::jsonb,
  instagram_url text,
  facebook_url text,
  youtube_url text,
  ticker_enabled boolean not null default true,
  ticker_text text not null default 'Entries now open for the 87th West Bengal State & Inter-District Table Tennis Championships 2026 - Last date: 28 Dec 2026.',
  ticker_link text default '#tournaments',
  about_heading text not null default 'Official State Governing Body',
  about_content text not null default E'The Bengal State Table Tennis Association (BSTTA) is the recognised state body responsible for the promotion, development and governance of table tennis throughout Bengal. Founded in 2020, the Association brings together district associations, clubs, academies, coaches, officials and players under one transparent and accountable framework.\n\nTo make table tennis accessible to every district of Bengal, to identify and nurture talent from the grassroots, and to provide a fair, well-organised and professionally managed competitive structure that enables Bengal players to excel at national and international level.',
  mission_pillars text[] not null default array['District Access', 'Grassroots Talent', 'Fair Competition'],
  affiliations jsonb not null default '[{"short_name":"TTFI","subtitle":"National Affiliate"},{"short_name":"BOA","subtitle":"State Olympic Body"}]'::jsonb,
  heritage_year integer not null default 2020,
  stat_districts_count integer not null default 18 check (stat_districts_count >= 0),
  stat_districts_label text not null default 'Affiliated Districts',
  stat_clubs_count integer not null default 240 check (stat_clubs_count >= 0),
  stat_clubs_label text not null default 'Registered Clubs',
  stat_players_count integer not null default 4500 check (stat_players_count >= 0),
  stat_players_label text not null default 'Active Paddlers',
  stat_tournaments_count integer not null default 24 check (stat_tournaments_count >= 0),
  stat_tournaments_label text not null default 'Sanctioned Events / Year',
  secretariat_address text not null default '131/A, Kankulia Road, Ballygunge, Kolkata 700029, West Bengal, India',
  contact_email text not null default 'bstta.2020@gmail.com',
  contact_phone text not null default '+91 33 2248 4192',
  office_hours text not null default 'Monday to Saturday, 11:00 AM to 6:00 PM IST',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2b. Office Bearers (Displayed in About BSTTA Registry Card)
-- ----------------------------------------------------------------------------
create table if not exists public.office_bearers (
  id uuid primary key default gen_random_uuid(),
  role_title text not null,
  full_name text not null,
  display_order integer not null default 10,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_office_bearers_order on public.office_bearers (display_order asc, created_at asc);

drop trigger if exists trg_office_bearers_updated_at on public.office_bearers;
create trigger trg_office_bearers_updated_at
  before update on public.office_bearers
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Latest Notices & Circular PDFs (Section 2)
-- ----------------------------------------------------------------------------
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  reference_no text,
  category text not null default 'Circular' check (category in ('Circular', 'Selection Trial', 'Tournament', 'General', 'Urgent')),
  summary text not null,
  body text,
  pdf_url text,
  is_pinned boolean not null default false,
  is_published boolean not null default true,
  published_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notices_published_date on public.notices (is_pinned desc, published_date desc);
create index if not exists idx_notices_category on public.notices (category);

drop trigger if exists trg_notices_updated_at on public.notices;
create trigger trg_notices_updated_at
  before update on public.notices
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Upcoming & Sanctioned Tournaments (Section 3)
-- ----------------------------------------------------------------------------
create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  season_year integer not null default 2026,
  level text not null default 'State Ranking' check (level in ('State Championship', 'State Ranking', 'Inter-District', 'Selection Trial', 'Zonal', 'National')),
  status text not null default 'Upcoming' check (status in ('Upcoming', 'Registration Open', 'Ongoing', 'Completed', 'Postponed')),
  start_date date not null,
  end_date date not null,
  entry_deadline date,
  venue text not null,
  city text not null,
  host_district text not null,
  categories text[] not null default '{}',
  banner_url text,
  description text not null,
  prospectus_url text,
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tournaments_season_dates on public.tournaments (season_year desc, start_date asc);
create index if not exists idx_tournaments_status on public.tournaments (status);

drop trigger if exists trg_tournaments_updated_at on public.tournaments;
create trigger trg_tournaments_updated_at
  before update on public.tournaments
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Official Results & Result PDFs (Section 4)
-- ----------------------------------------------------------------------------
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid references public.tournaments(id) on delete set null,
  event_title text not null,
  season_year integer not null default 2026,
  event_date date not null default current_date,
  venue text not null,
  category text not null default 'All Categories',
  men_winner text,
  women_winner text,
  category_podiums jsonb not null default '[]'::jsonb,
  highlights text not null,
  result_pdf_url text,
  draws_pdf_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_results_season_date on public.results (season_year desc, event_date desc);
create index if not exists idx_results_tournament_id on public.results (tournament_id);

drop trigger if exists trg_results_updated_at on public.results;
create trigger trg_results_updated_at
  before update on public.results
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Gallery Photos (Section 5)
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  album_tag text not null default 'State Championships',
  caption text,
  location text,
  event_date date not null default current_date,
  photographer text,
  image_url text not null,
  display_order integer not null default 100,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gallery_photos_order on public.gallery_photos (display_order asc, event_date desc);

drop trigger if exists trg_gallery_photos_updated_at on public.gallery_photos;
create trigger trg_gallery_photos_updated_at
  before update on public.gallery_photos
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Contact & Grievance Inquiries (Section 6)
-- ----------------------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null,
  email text not null,
  phone text,
  district text,
  category text not null default 'General' check (
    category in (
      'General',
      'Player Registration',
      'Tournament Entry',
      'District Affiliation',
      'Grievance / Appeal',
      'Media'
    )
  ),
  subject text not null,
  message text not null,
  status text not null default 'New' check (status in ('New', 'In Review', 'Resolved', 'Archived')),
  admin_notes text,
  consent_accepted boolean not null default false,
  consent_timestamp timestamptz,
  policy_version text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_inquiries_status_created on public.inquiries (status, created_at desc);

drop trigger if exists trg_inquiries_updated_at on public.inquiries;
create trigger trg_inquiries_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();

-- ============================================================================
-- Row Level Security (RLS) Policies
-- ============================================================================
alter table public.admin_profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.office_bearers enable row level security;
alter table public.notices enable row level security;
alter table public.tournaments enable row level security;
alter table public.results enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.inquiries enable row level security;

-- admin_profiles
drop policy if exists "Admins can read admin profiles" on public.admin_profiles;
create policy "Admins can read admin profiles"
  on public.admin_profiles for select
  using (auth.uid() = id or public.is_bstta_admin());

drop policy if exists "Super admins can manage admin profiles" on public.admin_profiles;
create policy "Super admins can manage admin profiles"
  on public.admin_profiles for all
  using (public.is_bstta_super_admin())
  with check (public.is_bstta_super_admin());

-- site_settings
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select using (true);

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings for all
  using (public.is_bstta_admin())
  with check (public.is_bstta_admin());

-- office_bearers
drop policy if exists "Public can read active office bearers" on public.office_bearers;
create policy "Public can read active office bearers"
  on public.office_bearers for select
  using (is_active = true or public.is_bstta_admin());

drop policy if exists "Admins can manage office bearers" on public.office_bearers;
create policy "Admins can manage office bearers"
  on public.office_bearers for all
  using (public.is_bstta_admin())
  with check (public.is_bstta_admin());

-- notices
drop policy if exists "Public can read published notices" on public.notices;
create policy "Public can read published notices"
  on public.notices for select
  using (is_published = true or public.is_bstta_admin());

drop policy if exists "Admins can manage notices" on public.notices;
create policy "Admins can manage notices"
  on public.notices for all
  using (public.is_bstta_admin())
  with check (public.is_bstta_admin());

-- tournaments
drop policy if exists "Public can read tournaments" on public.tournaments;
create policy "Public can read tournaments"
  on public.tournaments for select using (true);

drop policy if exists "Admins can manage tournaments" on public.tournaments;
create policy "Admins can manage tournaments"
  on public.tournaments for all
  using (public.is_bstta_admin())
  with check (public.is_bstta_admin());

-- results
drop policy if exists "Public can read published results" on public.results;
create policy "Public can read published results"
  on public.results for select
  using (is_published = true or public.is_bstta_admin());

drop policy if exists "Admins can manage results" on public.results;
create policy "Admins can manage results"
  on public.results for all
  using (public.is_bstta_admin())
  with check (public.is_bstta_admin());

-- gallery_photos
drop policy if exists "Public can read published gallery photos" on public.gallery_photos;
create policy "Public can read published gallery photos"
  on public.gallery_photos for select
  using (is_published = true or public.is_bstta_admin());

drop policy if exists "Admins can manage gallery photos" on public.gallery_photos;
create policy "Admins can manage gallery photos"
  on public.gallery_photos for all
  using (public.is_bstta_admin())
  with check (public.is_bstta_admin());

-- inquiries
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries for insert
  with check (true);

drop policy if exists "Admins can view and manage inquiries" on public.inquiries;
create policy "Admins can view and manage inquiries"
  on public.inquiries for select
  using (public.is_bstta_admin());

drop policy if exists "Admins can update inquiries" on public.inquiries;
create policy "Admins can update inquiries"
  on public.inquiries for update
  using (public.is_bstta_admin())
  with check (public.is_bstta_admin());

drop policy if exists "Admins can delete inquiries" on public.inquiries;
create policy "Admins can delete inquiries"
  on public.inquiries for delete
  using (public.is_bstta_admin());

-- ============================================================================
-- Supabase Storage Buckets & Policies
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('documents', 'documents', true, 15728640, array['application/pdf']),
  ('gallery', 'gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('banners', 'banners', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Public read access for BSTTA storage buckets" on storage.objects;
create policy "Public read access for BSTTA storage buckets"
  on storage.objects for select
  using (bucket_id in ('documents', 'gallery', 'banners'));

drop policy if exists "Admins can upload to BSTTA storage buckets" on storage.objects;
create policy "Admins can upload to BSTTA storage buckets"
  on storage.objects for insert
  with check (
    bucket_id in ('documents', 'gallery', 'banners')
    and public.is_bstta_admin()
  );

drop policy if exists "Admins can update BSTTA storage objects" on storage.objects;
create policy "Admins can update BSTTA storage objects"
  on storage.objects for update
  using (
    bucket_id in ('documents', 'gallery', 'banners')
    and public.is_bstta_admin()
  );

drop policy if exists "Admins can delete BSTTA storage objects" on storage.objects;
create policy "Admins can delete BSTTA storage objects"
  on storage.objects for delete
  using (
    bucket_id in ('documents', 'gallery', 'banners')
    and public.is_bstta_admin()
  );
