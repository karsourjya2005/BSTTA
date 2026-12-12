import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/utils";
import type {
  AdminProfile,
  GalleryPhoto,
  Notice,
  OfficeBearer,
  SiteSettings,
  Tournament,
  TournamentResult,
} from "@/types/database";

export async function createClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[]
        ) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component; middleware refreshes session cookies.
          }
        },
      },
    }
  );
}

const ALLOWED_ADMIN_ROLES = new Set(["super_admin", "admin", "editor"]);

/**
 * Verifies the current request belongs to an authenticated, active BSTTA admin.
 */
export async function getAuthenticatedAdmin(): Promise<{
  supabase: SupabaseClient;
  admin: AdminProfile;
} | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    if (userError) {
      console.error("[getAuthenticatedAdmin] auth.getUser failed:", {
        code: userError.code,
        message: userError.message,
      });
    }
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("[getAuthenticatedAdmin] admin_profiles query failed:", {
      userId: user.id,
      email: user.email,
      code: profileError.code,
      message: profileError.message,
      details: profileError.details,
      hint: profileError.hint,
    });
    return null;
  }

  if (!profile) {
    console.error("[getAuthenticatedAdmin] No admin_profiles row found:", {
      userId: user.id,
      email: user.email,
    });
    return null;
  }

  const role = String(profile.role ?? "").trim().toLowerCase();
  if (!profile.is_active || !ALLOWED_ADMIN_ROLES.has(role)) {
    console.error("[getAuthenticatedAdmin] Inactive or disallowed role:", {
      userId: user.id,
      role: profile.role,
      is_active: profile.is_active,
    });
    return null;
  }

  return { supabase, admin: profile as AdminProfile };
}

// ============================================================================
// Starter Fallback Data (rendered gracefully if DB tables aren't seeded yet)
// ============================================================================

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  association_name: "Bengal State Table Tennis Association",
  short_name: "BSTTA",
  logo_url: "/images/bstta-logo.png",
  affiliation_text:
    "Affiliated to Table Tennis Federation of India (TTFI) & Bengal Olympic Association",
  hero_badge: "Est. 2020 · Affiliated to TTFI & BOA",
  hero_title: "Advancing Table Tennis Across West Bengal",
  hero_subtitle:
    "Official state portal for sanctioned championships, verified results, Secretariat circulars, and table tennis governance across Bengal.",
  hero_banner_url: "/images/hero-action.jpg",
  hero_slides: [
    {
      src: "/images/hero-action.jpg",
      title: "West Bengal State Championship Rally",
      tag: "State Championships",
    },
    {
      src: "/images/tourn-card-1.jpg",
      title: "Precision Serve & Match Play",
      tag: "State Ranking Circuit",
    },
    {
      src: "/images/tourn-card-2.jpg",
      title: "Official ITTF Match Standards",
      tag: "Sanctioned Equipment",
    },
    {
      src: "/images/bento-player.jpg",
      title: "Youth & Senior Coaching Pathways",
      tag: "Bengal Talent",
    },
  ],
  instagram_url: null,
  facebook_url: null,
  youtube_url: null,
  ticker_enabled: true,
  ticker_text:
    "West Bengal State & Inter-District Table Tennis Championship returns to Khudiram Anushilan Kendra, Kolkata. Annual player registration open through affiliated district associations.",
  ticker_link: "#tournaments",
  about_heading: "Official State Governing Body",
  about_content:
    "The Bengal State Table Tennis Association (BSTTA) is the recognised state body responsible for the promotion, development and governance of table tennis throughout Bengal. Founded in 2020, the Association brings together district associations, clubs, academies, coaches, officials and players under one transparent and accountable framework.\n\nTo make table tennis accessible to every district of Bengal, to identify and nurture talent from the grassroots, and to provide a fair, well-organised and professionally managed competitive structure that enables Bengal players to excel at national and international level.",
  mission_pillars: [
    "District Access",
    "Grassroots Talent",
    "Fair Competition",
  ],
  affiliations: [
    { short_name: "TTFI", subtitle: "National Affiliate" },
    { short_name: "BOA", subtitle: "State Olympic Body" },
  ],
  heritage_year: 2020,
  stat_districts_count: 20,
  stat_districts_label: "Affiliated Districts",
  stat_clubs_count: 240,
  stat_clubs_label: "Registered Clubs",
  stat_players_count: 4500,
  stat_players_label: "Registered Players",
  stat_tournaments_count: 24,
  stat_tournaments_label: "Annual Tournaments",
  secretariat_address:
    "131/A, Kankulia Road, Ballygunge, Kolkata 700029, West Bengal, India",
  contact_email: "bstta.2020@gmail.com",
  contact_phone: "+91 33 2248 4192",
  office_hours: "Mon to Sat, 11:00 AM to 6:00 PM IST",
  updated_at: "2026-12-10T00:00:00.000Z",
};

export const FALLBACK_OFFICE_BEARERS: OfficeBearer[] = [
  {
    id: "ob-1",
    role_title: "President",
    full_name: "Sri Swapan Banerjee",
    display_order: 1,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "ob-2",
    role_title: "Hony. Secretary",
    full_name: "Smt. Sharmi Sengupta",
    display_order: 2,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "ob-3",
    role_title: "Hony. Jt. Gen. Secy",
    full_name: "Smt. Mantu Ghosh",
    display_order: 3,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "ob-4",
    role_title: "Hony. Jt. Secy (Ch. II)",
    full_name: "Sri Rajat Das",
    display_order: 4,
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  },
];

const FALLBACK_NOTICES: Notice[] = [
  {
    id: "notice-1",
    title:
      "BSTTA Annual Player Registration & Renewal for 2026-27 Season",
    reference_no: "BSTTA/REG/2026",
    category: "Circular",
    summary:
      "Players participating in BSTTA-recognised state and TTFI national tournaments must complete annual player registration routed through their respective affiliated district associations.",
    body: "All affiliated district associations and clubs are requested to verify player registration dossiers and age verification documents in compliance with Table Tennis Federation of India (TTFI) regulations. Enquiries may be directed to bstta.2020@gmail.com.",
    pdf_url: null,
    is_pinned: true,
    is_published: true,
    published_date: "2026-12-01",
    created_at: "2026-12-01T06:00:00.000Z",
    updated_at: "2026-12-01T06:00:00.000Z",
  },
  {
    id: "notice-2",
    title:
      "West Bengal State & Inter-District Table Tennis Championship Returns to Khudiram Anushilan Kendra",
    reference_no: "BSTTA/CH/2026",
    category: "Tournament",
    summary:
      "The marquee State and Inter-District Championship returned to Kolkata's iconic Khudiram Anushilan Kendra after an eight-year gap, uniting district squads from across Bengal.",
    body: "Team and individual fixtures were conducted under BSTTA and TTFI technical supervision at Khudiram Anushilan Kendra, Eden Gardens, Kolkata.",
    pdf_url: null,
    is_pinned: true,
    is_published: true,
    published_date: "2026-11-20",
    created_at: "2026-11-20T06:00:00.000Z",
    updated_at: "2026-11-20T06:00:00.000Z",
  },
  {
    id: "notice-3",
    title:
      "West Bengal Claims Historic Double Gold in National Games Table Tennis Team Championships",
    reference_no: "BSTTA/NAT/2026",
    category: "General",
    summary:
      "BSTTA congratulates the West Bengal Men's and Women's squads on capturing both Team Championship gold medals against Maharashtra at the National Games.",
    body: "Both the Men's and Women's Bengal teams triumphed over Maharashtra in the finals to complete a memorable double gold at the National Games.",
    pdf_url: null,
    is_pinned: false,
    is_published: true,
    published_date: "2026-10-18",
    created_at: "2026-10-18T06:00:00.000Z",
    updated_at: "2026-10-18T06:00:00.000Z",
  },
  {
    id: "notice-4",
    title:
      "Chapter II (North Bengal & Siliguri) State Ranking Coordination & Club Entry Norms",
    reference_no: "BSTTA/C2/2026",
    category: "Selection Trial",
    summary:
      "Affiliated clubs and district associations across North Bengal are advised to route state ranking entries through the Chapter II Secretariat desk in Siliguri.",
    body: "Entries for state-sanctioned ranking meets and memorial tournaments must be endorsed by the respective District Secretary in accordance with BSTTA guidelines.",
    pdf_url: null,
    is_pinned: false,
    is_published: true,
    published_date: "2026-09-25",
    created_at: "2026-09-25T06:00:00.000Z",
    updated_at: "2026-09-25T06:00:00.000Z",
  },
];

const FALLBACK_TOURNAMENTS: Tournament[] = [
  {
    id: "tourn-1",
    title: "STAG GOPINATH GHOSH MEMORIAL",
    slug: "stag-gopinath-ghosh-memorial-2026",
    season_year: 2026,
    level: "State Ranking",
    status: "Upcoming",
    start_date: "2026-08-08",
    end_date: "2026-08-12",
    entry_deadline: "2026-08-01",
    venue:
      "Mihir Ghosh Table Tennis Academy, Madral, Horitukitala, North 24 Parganas",
    city: "Naihati",
    host_district: "North 24 Parganas",
    categories: ["Nursery", "Cadet", "Sub-Junior", "Youth", "Men", "Women"],
    banner_url: "/images/tourn-card-2.jpg",
    description:
      "STAG GOPINATH GHOSH MEMORIAL TABLE TENNIS CHAMPIONSHIPS 2026\n(A STATE RANKING STAGE III TOURNAMENT)\n\nVenue: Mihir Ghosh Table Tennis Academy, Madral, Horitukitala, North 24 Parganas.\nDates: August 08th to 12th, 2026\n\nOrganised by: Mihir Ghosh Table Tennis Academy, Affiliated Unit of North 24 Parganas Table Tennis Association\nUnder the Guidance of: BENGAL STATE TABLE TENNIS ASSOCIATION\nUnder the Aegis of: TABLE TENNIS FEDERATION OF INDIA\n\nEntries Close: 11:00 PM on Thursday, July 30th, 2026\nDraw of Fixture: 12:00 Noon on Tuesday, August 04th, 2026\nLast Date for Withdrawal of Entry: Saturday, August 01st, 2026",
    prospectus_url: null,
    is_featured: true,
    created_at: "2026-07-01T00:00:00.000Z",
    updated_at: "2026-07-20T00:00:00.000Z",
  },
  {
    id: "tourn-2",
    title: "Saroj Ghosh Memorial",
    slug: "saroj-ghosh-memorial-2026",
    season_year: 2026,
    level: "State Ranking",
    status: "Completed",
    start_date: "2026-07-16",
    end_date: "2026-07-20",
    entry_deadline: "2026-07-09",
    venue:
      "Sakti Sangha, Naktala (Boys Events) & Garia Srirampur Kalyan Samity (Girls Events)",
    city: "Kolkata",
    host_district: "South 24 Parganas",
    categories: [
      "Nursery",
      "Cadet",
      "Sub-Junior",
      "Youth",
      "Men's / Women's",
    ],
    banner_url: "/images/tourn-card-1.jpg",
    description:
      "SAROJ GHOSH MEMORIAL ALL BENGAL TABLE TENNIS CHAMPIONSHIPS 2026\n(A STATE RANKING STAGE III TOURNAMENT)\n\nAssociated with:\n- Sakti Sangha, Naktala (BOYS EVENTS): 1/72 & 73, Naktala, Kolkata 700047 (between Surya Sen & Gitanjali Metro Station)\n- Garia Srirampur Kalyan Samity (GIRLS EVENTS): 121, Srirampur Road, Garia, Kolkata 700084 (Near Kavi Nazrul Metro Station)\n\nDates: July 16th to 20th, 2026\nOrganised by: South 24 Parganas District Table Tennis Association\nUnder the Guidance of: BENGAL STATE TABLE TENNIS ASSOCIATION\nUnder the Aegis of: TABLE TENNIS FEDERATION OF INDIA\n\nEntries Close: 11:00 PM on Sunday, July 05th, 2026\nDraw of Fixture: 12:00 Noon on Saturday, July 11th, 2026\nLast Date for Withdrawal of Entry: Thursday, July 09th, 2026",
    prospectus_url: null,
    is_featured: false,
    created_at: "2026-06-15T00:00:00.000Z",
    updated_at: "2026-07-21T00:00:00.000Z",
  },
  {
    id: "tourn-3",
    title: "West Bengal State & Inter-District Table Tennis Championship",
    slug: "west-bengal-state-inter-district-championship-2026",
    season_year: 2026,
    level: "State Championship",
    status: "Registration Open",
    start_date: "2027-01-08",
    end_date: "2027-01-14",
    entry_deadline: "2026-12-28",
    venue: "Khudiram Anushilan Kendra, Eden Gardens, Kolkata",
    city: "Kolkata",
    host_district: "Kolkata",
    categories: ["Inter-District Team", "Youth", "Men's / Women's"],
    banner_url: "/images/hero-action.jpg",
    description:
      "WEST BENGAL STATE & INTER-DISTRICT TABLE TENNIS CHAMPIONSHIP\n\nVenue: Khudiram Anushilan Kendra, Eden Gardens, Kolkata\nDates: January 08th to 14th, 2027\n\nOrganised under the Guidance of: BENGAL STATE TABLE TENNIS ASSOCIATION\nUnder the Aegis of: TABLE TENNIS FEDERATION OF INDIA\n\nEntries must be routed through the respective affiliated District Table Tennis Association before the closing date.",
    prospectus_url: null,
    is_featured: false,
    created_at: "2026-11-01T00:00:00.000Z",
    updated_at: "2026-12-08T00:00:00.000Z",
  },
];

const FALLBACK_RESULTS: TournamentResult[] = [
  {
    id: "res-1",
    tournament_id: "tourn-3",
    event_title:
      "West Bengal State & Inter-District Table Tennis Championship",
    season_year: 2026,
    event_date: "2026-01-14",
    venue: "Khudiram Anushilan Kendra, Kolkata",
    category: "State Championship",
    men_winner: "Puneet Biswas (BTTA)",
    women_winner: "Srijani Chakraborty (West Bengal)",
    category_podiums: [
      {
        category: "Men's Singles",
        winner: "Puneet Biswas (BTTA)",
        first_runner_up: "Abhimanyu Mitra (South Kolkata)",
        second_runner_up: "Joint Semi-Finalists",
      },
      {
        category: "Women's Singles",
        winner: "Srijani Chakraborty (West Bengal)",
        first_runner_up: "Finalist (Official Sheet)",
        second_runner_up: "Joint Semi-Finalists",
      },
      {
        category: "Inter-District Team",
        winner: "BTTA / Hooghly / Howrah / North Kolkata",
        first_runner_up: "North 24 Parganas",
        second_runner_up: "District Semi-Finalists",
      },
    ],
    highlights:
      "Puneet Biswas defeated Abhimanyu Mitra 4-3 in the Men's Singles final to claim a double crown, while Srijani Chakraborty captured the Women's Singles state title.",
    result_pdf_url: null,
    draws_pdf_url: null,
    is_published: true,
    created_at: "2026-01-15T00:00:00.000Z",
    updated_at: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "res-2",
    tournament_id: "tourn-2",
    event_title: "Saroj Ghosh Memorial",
    season_year: 2026,
    event_date: "2026-07-20",
    venue:
      "Sakti Sangha, Naktala & Garia Srirampur Kalyan Samity, Kolkata",
    category: "State Ranking Stage III",
    men_winner: null,
    women_winner: null,
    category_podiums: [
      {
        category: "Men's Singles",
        winner: "See Official Result Sheet",
        first_runner_up: "See Official Result Sheet",
        second_runner_up: "Joint Semi-Finalists",
      },
      {
        category: "Women's Singles",
        winner: "See Official Result Sheet",
        first_runner_up: "See Official Result Sheet",
        second_runner_up: "Joint Semi-Finalists",
      },
      {
        category: "Youth (Boys & Girls)",
        winner: "See Official Result Sheet",
        first_runner_up: "See Official Result Sheet",
        second_runner_up: "Joint Semi-Finalists",
      },
      {
        category: "Sub-Junior & Cadet",
        winner: "See Official Result Sheet",
        first_runner_up: "See Official Result Sheet",
        second_runner_up: "Joint Semi-Finalists",
      },
      {
        category: "Nursery",
        winner: "See Official Result Sheet",
        first_runner_up: "See Official Result Sheet",
        second_runner_up: "Joint Semi-Finalists",
      },
    ],
    highlights:
      "State Ranking Stage III Tournament organised by South 24 Parganas District Table Tennis Association under the guidance of BSTTA.",
    result_pdf_url: null,
    draws_pdf_url: null,
    is_published: true,
    created_at: "2026-07-21T00:00:00.000Z",
    updated_at: "2026-07-21T00:00:00.000Z",
  },
  {
    id: "res-3",
    tournament_id: null,
    event_title: "National Games Table Tennis Team Championships",
    season_year: 2025,
    event_date: "2025-02-12",
    venue: "National Games Indoor Arena",
    category: "National Team Championships",
    men_winner: "West Bengal Men's Team",
    women_winner: "West Bengal Women's Team",
    category_podiums: [
      {
        category: "Men's Team",
        winner: "West Bengal Men's Team",
        first_runner_up: "Maharashtra",
        second_runner_up: "Joint Bronze Medallists",
      },
      {
        category: "Women's Team",
        winner: "West Bengal Women's Team",
        first_runner_up: "Maharashtra",
        second_runner_up: "Joint Bronze Medallists",
      },
    ],
    highlights:
      "West Bengal secured a historic double gold, defeating Maharashtra in both Men's and Women's team finals.",
    result_pdf_url: null,
    draws_pdf_url: null,
    is_published: true,
    created_at: "2025-02-13T00:00:00.000Z",
    updated_at: "2025-02-13T00:00:00.000Z",
  },
];

const FALLBACK_GALLERY: GalleryPhoto[] = [
  {
    id: "gal-1",
    title: "Centre Court Arena Setup, Finals Day",
    album_tag: "State Championships",
    caption:
      "Sixteen championship blue tables aligned under full arena lighting ahead of the Singles Finals at Khudiram Anushilan Kendra.",
    location: "Kolkata",
    event_date: "2026-01-14",
    photographer: "BSTTA Media Wing",
    image_url: "/images/hero-action.jpg",
    display_order: 1,
    is_published: true,
    created_at: "2026-01-15T00:00:00.000Z",
    updated_at: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "gal-2",
    title: "Official Match Table & Racket Control",
    album_tag: "State Championships",
    caption:
      "Pre-match ITTF racket verification and official championship match table inspection prior to the opening serve.",
    location: "Kolkata",
    event_date: "2026-01-13",
    photographer: "BSTTA Media Wing",
    image_url: "/images/tourn-card-2.jpg",
    display_order: 2,
    is_published: true,
    created_at: "2026-01-15T00:00:00.000Z",
    updated_at: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "gal-3",
    title: "Hooghly State Ranking Quarterfinal Session",
    album_tag: "State Ranking Circuit",
    caption:
      "Full-house indoor hall during the Men's and Women's Quarterfinal rounds in Serampore.",
    location: "Serampore, Hooghly",
    event_date: "2026-11-15",
    photographer: "Hooghly District Desk",
    image_url: "/images/tourn-card-1.jpg",
    display_order: 3,
    is_published: true,
    created_at: "2026-11-16T00:00:00.000Z",
    updated_at: "2026-11-16T00:00:00.000Z",
  },
  {
    id: "gal-4",
    title: "North Bengal Hopes Development Clinic",
    album_tag: "Youth & Coaching",
    caption:
      "Technical service and footwork assessment session for Under-11 and Under-13 prospects across North Bengal.",
    location: "Siliguri, Darjeeling",
    event_date: "2026-08-22",
    photographer: "Siliguri Media Desk",
    image_url: "/images/bento-player.jpg",
    display_order: 4,
    is_published: true,
    created_at: "2026-08-23T00:00:00.000Z",
    updated_at: "2026-08-23T00:00:00.000Z",
  },
  {
    id: "gal-5",
    title: "Inter-District Team Trophy Presentation",
    album_tag: "State Championships",
    caption:
      "District captains and Secretariat officials at the closing ceremony in Eden Gardens, Kolkata.",
    location: "Kolkata",
    event_date: "2026-01-14",
    photographer: "BSTTA Media Wing",
    image_url: "/images/default-banner.jpg",
    display_order: 5,
    is_published: true,
    created_at: "2026-01-15T00:00:00.000Z",
    updated_at: "2026-01-15T00:00:00.000Z",
  },
  {
    id: "gal-6",
    title: "Durgapur Steel City Finals Evening",
    album_tag: "State Ranking Circuit",
    caption:
      "Championship court lighting during the Senior Singles deciders at DSP Indoor Stadium.",
    location: "Durgapur",
    event_date: "2026-09-22",
    photographer: "Bardhaman Media Desk",
    image_url: "/images/og-image.jpg",
    display_order: 6,
    is_published: true,
    created_at: "2026-09-23T00:00:00.000Z",
    updated_at: "2026-09-23T00:00:00.000Z",
  },
];

// ============================================================================
// Public Data Fetchers (Supabase-backed with graceful fallback)
// ============================================================================

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await createClient();
  if (!supabase) return DEFAULT_SITE_SETTINGS;

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) return DEFAULT_SITE_SETTINGS;
  const row = data as Partial<SiteSettings>;
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...row,
    logo_url: row.logo_url || DEFAULT_SITE_SETTINGS.logo_url,
    hero_slides:
      Array.isArray(row.hero_slides) && row.hero_slides.length > 0
        ? row.hero_slides
        : DEFAULT_SITE_SETTINGS.hero_slides,
    mission_pillars:
      Array.isArray(row.mission_pillars) && row.mission_pillars.length > 0
        ? row.mission_pillars
        : DEFAULT_SITE_SETTINGS.mission_pillars,
    affiliations:
      Array.isArray(row.affiliations) && row.affiliations.length > 0
        ? row.affiliations
        : DEFAULT_SITE_SETTINGS.affiliations,
  };
}

export async function getOfficeBearers(): Promise<OfficeBearer[]> {
  const supabase = await createClient();
  if (!supabase) return FALLBACK_OFFICE_BEARERS;

  const { data, error } = await supabase
    .from("office_bearers")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data || data.length === 0) return FALLBACK_OFFICE_BEARERS;
  return data as OfficeBearer[];
}

export async function getPublishedNotices(): Promise<Notice[]> {
  const supabase = await createClient();
  if (!supabase) return FALLBACK_NOTICES;

  const { data, error } = await supabase
    .from("notices")
    .select("*")
    .eq("is_published", true)
    .order("is_pinned", { ascending: false })
    .order("published_date", { ascending: false });

  if (error || !data || data.length === 0) return FALLBACK_NOTICES;
  return data as Notice[];
}

export async function getPublicTournaments(): Promise<Tournament[]> {
  const supabase = await createClient();
  if (!supabase) return FALLBACK_TOURNAMENTS;

  const { data, error } = await supabase
    .from("tournaments")
    .select("*")
    .order("start_date", { ascending: true });

  if (error || !data || data.length === 0) return FALLBACK_TOURNAMENTS;
  return data as Tournament[];
}

export async function getPublishedResults(): Promise<TournamentResult[]> {
  const supabase = await createClient();
  if (!supabase) return FALLBACK_RESULTS;

  const { data, error } = await supabase
    .from("results")
    .select("*")
    .eq("is_published", true)
    .order("event_date", { ascending: false });

  if (error || !data || data.length === 0) return FALLBACK_RESULTS;
  return data as TournamentResult[];
}

export async function getPublishedGalleryPhotos(): Promise<GalleryPhoto[]> {
  const supabase = await createClient();
  if (!supabase) return FALLBACK_GALLERY;

  const { data, error } = await supabase
    .from("gallery_photos")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true })
    .order("event_date", { ascending: false });

  if (error || !data || data.length === 0) return FALLBACK_GALLERY;
  return data as GalleryPhoto[];
}
