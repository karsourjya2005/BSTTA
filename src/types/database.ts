export type AdminRole = "super_admin" | "admin" | "editor";

export interface AdminProfile {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface HeroSlide {
  src: string;
  title: string;
  tag: string;
}

export interface AffiliationItem {
  short_name: string;
  subtitle: string;
}

export interface OfficeBearer {
  id: string;
  role_title: string;
  full_name: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: number;
  association_name: string;
  short_name: string;
  logo_url: string | null;
  affiliation_text: string;
  hero_badge: string;
  hero_title: string;
  hero_subtitle: string;
  hero_banner_url: string | null;
  hero_slides: HeroSlide[];
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  ticker_enabled: boolean;
  ticker_text: string;
  ticker_link: string | null;
  about_heading: string;
  about_content: string;
  mission_pillars: string[];
  affiliations: AffiliationItem[];
  heritage_year: number;
  stat_districts_count: number;
  stat_districts_label: string;
  stat_clubs_count: number;
  stat_clubs_label: string;
  stat_players_count: number;
  stat_players_label: string;
  stat_tournaments_count: number;
  stat_tournaments_label: string;
  secretariat_address: string;
  contact_email: string;
  contact_phone: string;
  office_hours: string;
  updated_at: string;
}

export const NOTICE_CATEGORIES = [
  "Circular",
  "Selection Trial",
  "Tournament",
  "General",
  "Urgent",
] as const;
export type NoticeCategory = (typeof NOTICE_CATEGORIES)[number];

export interface Notice {
  id: string;
  title: string;
  reference_no: string | null;
  category: NoticeCategory;
  summary: string;
  body: string | null;
  pdf_url: string | null;
  is_pinned: boolean;
  is_published: boolean;
  published_date: string;
  created_at: string;
  updated_at: string;
}

export const TOURNAMENT_LEVELS = [
  "State Championship",
  "State Ranking",
  "Inter-District",
  "Selection Trial",
  "Zonal",
  "National",
] as const;
export type TournamentLevel = (typeof TOURNAMENT_LEVELS)[number];

export const TOURNAMENT_STATUSES = [
  "Upcoming",
  "Registration Open",
  "Ongoing",
  "Completed",
  "Postponed",
] as const;
export type TournamentStatus = (typeof TOURNAMENT_STATUSES)[number];

export const AGE_CATEGORIES = [
  "Men",
  "Women",
  "U-19 Boys",
  "U-19 Girls",
  "U-17 Boys",
  "U-17 Girls",
  "U-15 Boys",
  "U-15 Girls",
  "U-13 Boys",
  "U-13 Girls",
  "U-11 Boys",
  "U-11 Girls",
] as const;

export interface Tournament {
  id: string;
  title: string;
  slug: string;
  season_year: number;
  level: TournamentLevel;
  status: TournamentStatus;
  start_date: string;
  end_date: string;
  entry_deadline: string | null;
  venue: string;
  city: string;
  host_district: string;
  categories: string[];
  banner_url: string | null;
  description: string;
  prospectus_url: string | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoryPodium {
  category: string;
  winner: string;
  first_runner_up: string;
  second_runner_up: string;
}

export interface TournamentResult {
  id: string;
  tournament_id?: string | null;
  event_title: string;
  season_year: number;
  event_date: string;
  venue: string;
  category: string;
  men_winner: string | null;
  women_winner: string | null;
  category_podiums?: CategoryPodium[] | null;
  highlights: string;
  result_pdf_url: string | null;
  draws_pdf_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  album_tag: string;
  caption: string | null;
  location: string | null;
  event_date: string;
  photographer: string | null;
  image_url: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export const INQUIRY_CATEGORIES = [
  "General",
  "Player Registration",
  "Tournament Entry",
  "District Affiliation",
  "Grievance / Appeal",
  "Media",
] as const;
export type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number];

export const INQUIRY_STATUSES = [
  "New",
  "In Review",
  "Resolved",
  "Archived",
] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export interface Inquiry {
  id: string;
  sender_name: string;
  email: string;
  phone: string | null;
  district: string | null;
  category: InquiryCategory;
  subject: string;
  message: string;
  status: InquiryStatus;
  admin_notes: string | null;
  consent_accepted?: boolean;
  consent_timestamp?: string | null;
  policy_version?: string | null;
  created_at: string;
  updated_at: string;
}

export const BENGAL_DISTRICTS = [
  "Alipurduar",
  "Bankura",
  "Birbhum",
  "Cooch Behar",
  "Dakshin Dinajpur",
  "Darjeeling",
  "Hooghly",
  "Howrah",
  "Jalpaiguri",
  "Jhargram",
  "Kalimpong",
  "Kolkata",
  "Malda",
  "Murshidabad",
  "Nadia",
  "North 24 Parganas",
  "Paschim Bardhaman",
  "Paschim Medinipur",
  "Purba Bardhaman",
  "Purba Medinipur",
  "Purulia",
  "South 24 Parganas",
  "Uttar Dinajpur",
] as const;

export interface ActionResult<T = undefined> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}
