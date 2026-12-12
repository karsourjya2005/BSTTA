-- ============================================================================
-- Bengal State Table Tennis Association (BSTTA) — Streamlined Starter Seed Data
-- Run after supabase/schema.sql in Supabase SQL Editor
-- ============================================================================

-- 1. Site Settings & About Us (Singleton Row)
insert into public.site_settings (
  id,
  association_name,
  short_name,
  logo_url,
  affiliation_text,
  hero_badge,
  hero_title,
  hero_subtitle,
  hero_banner_url,
  hero_slides,
  instagram_url,
  facebook_url,
  youtube_url,
  ticker_enabled,
  ticker_text,
  ticker_link,
  about_heading,
  about_content,
  mission_pillars,
  affiliations,
  heritage_year,
  stat_districts_count,
  stat_districts_label,
  stat_clubs_count,
  stat_clubs_label,
  stat_players_count,
  stat_players_label,
  stat_tournaments_count,
  stat_tournaments_label,
  secretariat_address,
  contact_email,
  contact_phone,
  office_hours
) values (
  1,
  'Bengal State Table Tennis Association',
  'BSTTA',
  '/images/bstta-logo.png',
  'Affiliated to Table Tennis Federation of India (TTFI) & Bengal Olympic Association',
  'Est. 2020 · Affiliated to TTFI & BOA',
  'Advancing Table Tennis Across West Bengal',
  'Official state portal for sanctioned championships, verified results, Secretariat circulars, and table tennis governance across Bengal.',
  '/images/hero-action.jpg',
  '[
    {"src":"/images/hero-action.jpg","title":"West Bengal State Championship Rally","tag":"State Championships"},
    {"src":"/images/tourn-card-1.jpg","title":"Precision Serve & Match Play","tag":"State Ranking Circuit"},
    {"src":"/images/tourn-card-2.jpg","title":"Official ITTF Match Standards","tag":"Sanctioned Equipment"},
    {"src":"/images/bento-player.jpg","title":"Youth & Senior Coaching Pathways","tag":"Bengal Talent"}
  ]'::jsonb,
  null,
  null,
  null,
  true,
  'Entries now open for the 87th West Bengal State & Inter-District Table Tennis Championships 2026 at Khudiram Anushilan Kendra. Entry deadline: 28 Dec 2026.',
  '#tournaments',
  'Official State Governing Body',
  E'The Bengal State Table Tennis Association (BSTTA) is the recognised state body responsible for the promotion, development and governance of table tennis throughout Bengal. Founded in 2020, the Association brings together district associations, clubs, academies, coaches, officials and players under one transparent and accountable framework.\n\nTo make table tennis accessible to every district of Bengal, to identify and nurture talent from the grassroots, and to provide a fair, well-organised and professionally managed competitive structure that enables Bengal players to excel at national and international level.',
  array['District Access', 'Grassroots Talent', 'Fair Competition'],
  '[{"short_name":"TTFI","subtitle":"National Affiliate"},{"short_name":"BOA","subtitle":"State Olympic Body"}]'::jsonb,
  2020,
  18,
  'Affiliated Districts',
  240,
  'Registered Clubs',
  4500,
  'Active Paddlers',
  24,
  'Sanctioned Events / Year',
  '131/A, Kankulia Road, Ballygunge, Kolkata 700029, West Bengal, India',
  'bstta.2020@gmail.com',
  '+91 33 2248 4192',
  'Monday to Saturday, 11:00 AM to 6:00 PM IST'
) on conflict (id) do nothing;

-- 1b. Key Office Bearers (Displayed in About BSTTA Registry Card)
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

-- 2. Latest Notices & Circulars
insert into public.notices (
  title, reference_no, category, summary, body, pdf_url, is_pinned, is_published, published_date
) values
  (
    'BSTTA Annual Player Registration & Renewal for 2026-27 Season',
    'BSTTA/REG/2026',
    'Circular',
    'Players participating in BSTTA-recognised state and TTFI national tournaments must complete annual player registration routed through their respective affiliated district associations.',
    'All affiliated district associations and clubs are requested to verify player registration dossiers and age verification documents in compliance with Table Tennis Federation of India (TTFI) regulations. Enquiries may be directed to bstta.2020@gmail.com.',
    null,
    true,
    true,
    '2026-12-01'
  ),
  (
    'West Bengal State & Inter-District Table Tennis Championship Returns to Khudiram Anushilan Kendra',
    'BSTTA/CH/2026',
    'Tournament',
    'The marquee State and Inter-District Championship returned to Kolkata''s iconic Khudiram Anushilan Kendra after an eight-year gap, uniting district squads from across Bengal.',
    'Team and individual fixtures were conducted under BSTTA and TTFI technical supervision at Khudiram Anushilan Kendra, Eden Gardens, Kolkata.',
    null,
    true,
    true,
    '2026-11-20'
  ),
  (
    'West Bengal Claims Historic Double Gold in National Games Table Tennis Team Championships',
    'BSTTA/NAT/2026',
    'General',
    'BSTTA congratulates the West Bengal Men''s and Women''s squads on capturing both Team Championship gold medals against Maharashtra at the National Games.',
    'Both the Men''s and Women''s Bengal teams triumphed over Maharashtra in the finals to complete a memorable double gold at the National Games.',
    null,
    false,
    true,
    '2026-10-18'
  ),
  (
    'Chapter II (North Bengal & Siliguri) State Ranking Coordination & Club Entry Norms',
    'BSTTA/C2/2026',
    'Selection Trial',
    'Affiliated clubs and district associations across North Bengal are advised to route state ranking entries through the Chapter II Secretariat desk in Siliguri.',
    'Entries for state-sanctioned ranking meets and memorial tournaments must be endorsed by the respective District Secretary in accordance with BSTTA guidelines.',
    null,
    false,
    true,
    '2026-09-25'
  );

-- 3. Upcoming & Sanctioned Tournaments
insert into public.tournaments (
  title, slug, season_year, level, status, start_date, end_date, entry_deadline, venue, city, host_district, categories, banner_url, description, is_featured
) values
  (
    'STAG GOPINATH GHOSH MEMORIAL',
    'stag-gopinath-ghosh-memorial-2026',
    2026,
    'State Ranking',
    'Upcoming',
    '2026-08-08',
    '2026-08-12',
    '2026-08-01',
    'Mihir Ghosh Table Tennis Academy, Madral, Horitukitala, North 24 Parganas',
    'Naihati',
    'North 24 Parganas',
    array['Nursery', 'Cadet', 'Sub-Junior', 'Youth', 'Men', 'Women'],
    '/images/tourn-card-2.jpg',
    E'STAG GOPINATH GHOSH MEMORIAL TABLE TENNIS CHAMPIONSHIPS 2026\n(A STATE RANKING STAGE III TOURNAMENT)\n\nVenue: Mihir Ghosh Table Tennis Academy, Madral, Horitukitala, North 24 Parganas.\nDates: August 08th to 12th, 2026\n\nOrganised by: Mihir Ghosh Table Tennis Academy, Affiliated Unit of North 24 Parganas Table Tennis Association\nUnder the Guidance of: BENGAL STATE TABLE TENNIS ASSOCIATION\nUnder the Aegis of: TABLE TENNIS FEDERATION OF INDIA\n\nEntries Close: 11:00 PM on Thursday, July 30th, 2026\nDraw of Fixture: 12:00 Noon on Tuesday, August 04th, 2026\nLast Date for Withdrawal of Entry: Saturday, August 01st, 2026',
    true
  ),
  (
    'Saroj Ghosh Memorial',
    'saroj-ghosh-memorial-2026',
    2026,
    'State Ranking',
    'Completed',
    '2026-07-16',
    '2026-07-20',
    '2026-07-09',
    'Sakti Sangha, Naktala (Boys Events) & Garia Srirampur Kalyan Samity (Girls Events)',
    'Kolkata',
    'South 24 Parganas',
    array['Nursery', 'Cadet', 'Sub-Junior', 'Youth', 'Men''s / Women''s'],
    '/images/tourn-card-1.jpg',
    E'SAROJ GHOSH MEMORIAL ALL BENGAL TABLE TENNIS CHAMPIONSHIPS 2026\n(A STATE RANKING STAGE III TOURNAMENT)\n\nAssociated with:\n- Sakti Sangha, Naktala (BOYS EVENTS): 1/72 & 73, Naktala, Kolkata 700047 (between Surya Sen & Gitanjali Metro Station)\n- Garia Srirampur Kalyan Samity (GIRLS EVENTS): 121, Srirampur Road, Garia, Kolkata 700084 (Near Kavi Nazrul Metro Station)\n\nDates: July 16th to 20th, 2026\nOrganised by: South 24 Parganas District Table Tennis Association\nUnder the Guidance of: BENGAL STATE TABLE TENNIS ASSOCIATION\nUnder the Aegis of: TABLE TENNIS FEDERATION OF INDIA\n\nEntries Close: 11:00 PM on Sunday, July 05th, 2026\nDraw of Fixture: 12:00 Noon on Saturday, July 11th, 2026\nLast Date for Withdrawal of Entry: Thursday, July 09th, 2026',
    false
  ),
  (
    'West Bengal State & Inter-District Table Tennis Championship',
    'west-bengal-state-inter-district-championship-2026',
    2026,
    'State Championship',
    'Registration Open',
    '2027-01-08',
    '2027-01-14',
    '2026-12-28',
    'Khudiram Anushilan Kendra, Eden Gardens, Kolkata',
    'Kolkata',
    'Kolkata',
    array['Inter-District Team', 'Youth', 'Men''s / Women''s'],
    '/images/hero-action.jpg',
    E'WEST BENGAL STATE & INTER-DISTRICT TABLE TENNIS CHAMPIONSHIP\n\nVenue: Khudiram Anushilan Kendra, Eden Gardens, Kolkata\nDates: January 08th to 14th, 2027\n\nOrganised under the Guidance of: BENGAL STATE TABLE TENNIS ASSOCIATION\nUnder the Aegis of: TABLE TENNIS FEDERATION OF INDIA\n\nEntries must be routed through the respective affiliated District Table Tennis Association before the closing date.',
    false
  )
on conflict (slug) do nothing;

-- 4. Verified Results & Category Podiums
insert into public.results (
  event_title, season_year, event_date, venue, category, men_winner, women_winner, category_podiums, highlights, is_published
) values
  (
    'West Bengal State & Inter-District Table Tennis Championship',
    2026,
    '2026-01-14',
    'Khudiram Anushilan Kendra, Kolkata',
    'State Championship',
    'Puneet Biswas (BTTA)',
    'Srijani Chakraborty (West Bengal)',
    '[
      {"category":"Men''s Singles","winner":"Puneet Biswas (BTTA)","first_runner_up":"Abhimanyu Mitra (South Kolkata)","second_runner_up":"Semi-Finalists (See Official PDF)"},
      {"category":"Women''s Singles","winner":"Srijani Chakraborty (West Bengal)","first_runner_up":"Finalist (See Official PDF)","second_runner_up":"Semi-Finalists (See Official PDF)"},
      {"category":"Inter-District Team","winner":"BTTA / Hooghly / Howrah / North Kolkata","first_runner_up":"North 24 Parganas","second_runner_up":"District Semi-Finalists"}
    ]'::jsonb,
    'Puneet Biswas defeated Abhimanyu Mitra 4-3 in the Men''s Singles final to claim a double crown, while Srijani Chakraborty captured the Women''s Singles state title. BTTA, Hooghly, Howrah and North Kolkata won team titles.',
    true
  ),
  (
    'Saroj Ghosh Memorial',
    2026,
    '2026-07-20',
    'Sakti Sangha, Naktala & Garia Srirampur Kalyan Samity, Kolkata',
    'State Ranking Stage III',
    'To be updated via Admin CMS',
    'To be updated via Admin CMS',
    '[
      {"category":"Men''s Singles","winner":"Published in Official Result Sheet","first_runner_up":"Published in Official Result Sheet","second_runner_up":"Joint Semi-Finalists"},
      {"category":"Women''s Singles","winner":"Published in Official Result Sheet","first_runner_up":"Published in Official Result Sheet","second_runner_up":"Joint Semi-Finalists"},
      {"category":"Youth & Sub-Junior","winner":"Published in Official Result Sheet","first_runner_up":"Published in Official Result Sheet","second_runner_up":"Joint Semi-Finalists"}
    ]'::jsonb,
    'State Ranking Stage III Tournament organised by South 24 Parganas District Table Tennis Association under the guidance of BSTTA.',
    true
  ),
  (
    'National Games Table Tennis Team Championships',
    2025,
    '2025-02-12',
    'National Games Indoor Arena',
    'National Team Championships',
    'West Bengal Men''s Team',
    'West Bengal Women''s Team',
    '[
      {"category":"Men''s Team","winner":"West Bengal Men''s Team","first_runner_up":"Maharashtra","second_runner_up":"Joint Bronze Medallists"},
      {"category":"Women''s Team","winner":"West Bengal Women''s Team","first_runner_up":"Maharashtra","second_runner_up":"Joint Bronze Medallists"}
    ]'::jsonb,
    'West Bengal secured a historic double gold, defeating Maharashtra in both Men''s and Women''s Team finals.',
    true
  );

-- 5. Gallery Photos
insert into public.gallery_photos (
  title, album_tag, caption, location, event_date, photographer, image_url, display_order, is_published
) values
  (
    'Centre Court Arena Setup — Finals Day',
    'State Championships',
    'Sixteen championship blue tables aligned under full arena lighting ahead of the Singles Finals at Khudiram Anushilan Kendra.',
    'Kolkata',
    '2026-01-14',
    'BSTTA Media Wing',
    '/images/default-banner.jpg',
    1,
    true
  ),
  (
    'Official Match Table & Racket Control',
    'State Championships',
    'Pre-match ITTF racket verification and official championship match table inspection prior to the opening serve.',
    'Kolkata',
    '2026-01-13',
    'BSTTA Media Wing',
    '/images/og-image.jpg',
    2,
    true
  ),
  (
    'Hooghly State Ranking — Quarterfinal Session',
    'State Ranking Circuit',
    'Full-house indoor hall during the Men''s and Women''s Quarterfinal rounds in Serampore.',
    'Serampore, Hooghly',
    '2026-11-15',
    'Hooghly District Desk',
    '/images/default-banner.jpg',
    3,
    true
  ),
  (
    'North Bengal Hopes Development Clinic',
    'Youth & Coaching',
    'Technical service and footwork assessment session for Under-11 and Under-13 prospects across North Bengal.',
    'Siliguri, Darjeeling',
    '2026-08-22',
    'Siliguri Media Desk',
    '/images/og-image.jpg',
    4,
    true
  );
