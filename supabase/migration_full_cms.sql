-- ============================================================================
-- BSTTA Full Website CMS Upgrade Migration (Safe & Idempotent)
-- Paste this into Supabase -> SQL Editor and click "Run".
-- Preserves all existing data, admin accounts, notices, tournaments & results.
-- ============================================================================

-- 1. Add editable Branding, Hero Slider, Social Links & About Us fields to site_settings
alter table public.site_settings
  add column if not exists logo_url text default '/images/bstta-logo.png',
  add column if not exists hero_slides jsonb not null default '[]'::jsonb,
  add column if not exists instagram_url text,
  add column if not exists facebook_url text,
  add column if not exists youtube_url text,
  add column if not exists mission_pillars text[] not null default array['District Access', 'Grassroots Talent', 'Fair Competition'],
  add column if not exists affiliations jsonb not null default '[{"short_name":"TTFI","subtitle":"National Affiliate"},{"short_name":"BOA","subtitle":"State Olympic Body"}]'::jsonb;

-- Populate defaults on singleton row (id = 1) without overwriting existing edits
update public.site_settings
set
  logo_url = coalesce(nullif(logo_url, ''), '/images/bstta-logo.png'),
  hero_badge = case
    when hero_badge is null or trim(hero_badge) = '' then 'Est. 2020 · Affiliated to TTFI & BOA'
    else hero_badge
  end,
  about_heading = case
    when about_heading is null or trim(about_heading) = '' or about_heading = 'About BSTTA'
      then 'Official State Governing Body'
    else about_heading
  end,
  hero_slides = case
    when hero_slides is null or jsonb_array_length(hero_slides) = 0 then
      '[
        {"src":"/images/hero-action.jpg","title":"West Bengal State Championship Rally","tag":"State Championships"},
        {"src":"/images/tourn-card-1.jpg","title":"Precision Serve & Match Play","tag":"State Ranking Circuit"},
        {"src":"/images/tourn-card-2.jpg","title":"Official ITTF Match Standards","tag":"Sanctioned Equipment"},
        {"src":"/images/bento-player.jpg","title":"Youth & Senior Coaching Pathways","tag":"Bengal Talent"}
      ]'::jsonb
    else hero_slides
  end,
  mission_pillars = case
    when mission_pillars is null or array_length(mission_pillars, 1) is null
      then array['District Access', 'Grassroots Talent', 'Fair Competition']
    else mission_pillars
  end,
  affiliations = case
    when affiliations is null or jsonb_array_length(affiliations) = 0 then
      '[{"short_name":"TTFI","subtitle":"National Affiliate"},{"short_name":"BOA","subtitle":"State Olympic Body"}]'::jsonb
    else affiliations
  end
where id = 1;

-- Ensure results table has tournament_id & category_podiums columns (for older setups)
alter table public.results
  add column if not exists tournament_id uuid references public.tournaments(id) on delete set null,
  add column if not exists category_podiums jsonb not null default '[]'::jsonb;

create index if not exists idx_results_tournament_id on public.results (tournament_id);

-- Ensure inquiries table has DPDP legal consent audit columns
alter table public.inquiries
  add column if not exists consent_accepted boolean not null default false,
  add column if not exists consent_timestamp timestamptz,
  add column if not exists policy_version text;

-- 2. Create Office Bearers table for editable About Us -> Office Bearers registry
create table if not exists public.office_bearers (
  id uuid primary key default gen_random_uuid(),
  role_title text not null,
  full_name text not null,
  display_order integer not null default 10,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_office_bearers_order
  on public.office_bearers (display_order asc, created_at asc);

drop trigger if exists trg_office_bearers_updated_at on public.office_bearers;
create trigger trg_office_bearers_updated_at
  before update on public.office_bearers
  for each row execute function public.set_updated_at();

-- Enable RLS & policies on office_bearers
alter table public.office_bearers enable row level security;

drop policy if exists "Public can read active office bearers" on public.office_bearers;
create policy "Public can read active office bearers"
  on public.office_bearers for select
  using (is_active = true or public.is_bstta_admin());

drop policy if exists "Admins can manage office bearers" on public.office_bearers;
create policy "Admins can manage office bearers"
  on public.office_bearers for all
  using (public.is_bstta_admin())
  with check (public.is_bstta_admin());

-- Seed the 4 official BSTTA Office Bearers (only if table is currently empty)
insert into public.office_bearers (role_title, full_name, display_order, is_active)
select v.role_title, v.full_name, v.display_order, true
from (
  values
    ('President', 'Sri Swapan Banerjee', 1),
    ('Hony. Secretary', 'Smt. Sharmi Sengupta', 2),
    ('Hony. Jt. Gen. Secy', 'Smt. Mantu Ghosh', 3),
    ('Hony. Jt. Secy (Ch. II)', 'Sri Rajat Das', 4)
) as v(role_title, full_name, display_order)
where not exists (select 1 from public.office_bearers);

-- 3. Ensure non-recursive super_admin helper & Storage Buckets exist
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

drop policy if exists "Super admins can manage admin profiles" on public.admin_profiles;
create policy "Super admins can manage admin profiles"
  on public.admin_profiles for all
  using (public.is_bstta_super_admin())
  with check (public.is_bstta_super_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('documents', 'documents', true, 15728640, array['application/pdf']),
  ('gallery', 'gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp']),
  ('banners', 'banners', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
