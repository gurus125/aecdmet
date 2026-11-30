import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "AEC-DMET | Association of Ex-Cadets of DMET Kolkata",
    template: "%s | AEC-DMET",
  },
  description:
    "Connecting generations of DMET ex-cadets through a shared legacy of maritime engineering, professional excellence and lifelong association.",
  icons: { icon: "/favicon.svg" },
  openGraph: { type: "website", siteName: "AEC-DMET", images: ["/art/sea.svg"] },
};

export const viewport: Viewport = { themeColor: "#102A43" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
