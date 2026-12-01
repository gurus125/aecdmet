import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const inter = localFont({
  src: [{ path: "./fonts/inter-normal.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter",
  display: "swap",
});

const playfair = localFont({
  src: [
    { path: "./fonts/playfair-normal.woff2", weight: "400 900", style: "normal" },
    { path: "./fonts/playfair-italic.woff2", weight: "400 900", style: "italic" },
  ],
  variable: "--font-playfair",
  display: "swap",
});

/** Tolerates values like "aecdmet.vercel.app", stray quotes/spaces, or nothing at all. */
function siteUrl() {
  const key = "NEXT_PUBLIC_SITE_URL";
  const raw = (process.env[key] || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || "localhost:3000")
    .trim()
    .replace(/^["']|["']$/g, "");
  try {
    return new URL(/^https?:\/\//.test(raw) ? raw : `https://${raw}`);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default: "AEC-DMET | Association of Ex-Cadets of DMET Kolkata",
    template: "%s | AEC-DMET",
  },
  description:
    "Connecting generations of DMET ex-cadets through a shared legacy of maritime engineering, professional excellence and lifelong association.",
  icons: { icon: "/favicon.svg" },
  openGraph: { type: "website", siteName: "AEC-DMET", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#102A43" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
