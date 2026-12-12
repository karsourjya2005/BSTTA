import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { getSiteUrl } from "@/lib/utils";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Bengal State Table Tennis Association (BSTTA)",
    template: "%s | BSTTA",
  },
  description:
    "Official website of the Bengal State Table Tennis Association (BSTTA), affiliated to TTFI. View official West Bengal state rankings, sanctioned tournaments, selection circulars, district associations, and competition rules.",
  keywords: [
    "BSTTA",
    "Bengal State Table Tennis Association",
    "West Bengal Table Tennis",
    "TTFI",
    "Kolkata Table Tennis",
    "West Bengal State Rankings",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Bengal State Table Tennis Association (BSTTA)",
    title: "Bengal State Table Tennis Association (BSTTA)",
    description:
      "Official West Bengal State Rankings, Tournaments, Circulars, and District Associations.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Bengal State Table Tennis Association Official Portal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bengal State Table Tennis Association (BSTTA)",
    description:
      "Official West Bengal State Rankings, Tournaments, Circulars, and Affiliated Districts.",
    images: ["/images/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${plusJakarta.variable} ${playfair.variable}`}
    >
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-crimson-600/15 selection:text-crimson-700">
        {children}
      </body>
    </html>
  );
}
