import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS class names safely without conflicts.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Checks whether real Supabase environment variables are configured.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (
    url.includes("your-project-ref") ||
    key.includes("your-supabase-anon-key")
  ) {
    return false;
  }
  return url.startsWith("https://") || url.startsWith("http://");
}

/**
 * Formats an ISO date or timestamp in Indian English editorial style (e.g. "08 Jan 2027").
 */
export function formatIndianDate(
  dateInput: string | Date | null | undefined,
  options?: { includeTime?: boolean; shortMonth?: boolean }
): string {
  if (!dateInput) return "TBA";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return String(dateInput);

  const fmtOptions: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: options?.shortMonth === false ? "long" : "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  };

  if (options?.includeTime) {
    fmtOptions.hour = "2-digit";
    fmtOptions.minute = "2-digit";
    fmtOptions.hour12 = true;
  }

  return new Intl.DateTimeFormat("en-IN", fmtOptions).format(date);
}

/**
 * Formats a tournament date range in Indian style (e.g. "08 to 14 Jan 2027").
 */
export function formatDateRange(startDate: string, endDate: string): string {
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${startDate} - ${endDate}`;
  }
  if (startDate === endDate) {
    return formatIndianDate(startDate);
  }
  const sameMonth =
    start.getUTCFullYear() === end.getUTCFullYear() &&
    start.getUTCMonth() === end.getUTCMonth();

  if (sameMonth) {
    const startDay = new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      timeZone: "Asia/Kolkata",
    }).format(start);
    return `${startDay} - ${formatIndianDate(end)}`;
  }

  return `${formatIndianDate(start)} - ${formatIndianDate(end)}`;
}

/**
 * Generates a URL-safe slug from a title.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Converts an array of flat objects to an RFC 4180 CSV string.
 */
export function toCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: { key: keyof T; header: string }[]
): string {
  const escapeCell = (value: unknown): string => {
    const str = value === null || value === undefined ? "" : String(value);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = columns.map((c) => escapeCell(c.header)).join(",");
  const dataLines = rows.map((row) =>
    columns.map((c) => escapeCell(row[c.key])).join(",")
  );
  return [headerLine, ...dataLines].join("\r\n");
}

/**
 * Triggers a browser CSV download from client components.
 */
export function downloadCsv(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Returns the canonical site URL with no trailing slash.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://bstta.org";
  return raw.replace(/\/+$/, "");
}
