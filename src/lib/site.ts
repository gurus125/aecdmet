import "server-only";
import { headers } from "next/headers";

/** Absolute origin of the site, e.g. https://aecdmet.vercel.app — for links in emails. */
export async function siteOrigin() {
  // Read at runtime (bracket access stops Next.js from freezing the build-time value into the bundle)
  const key = "NEXT_PUBLIC_SITE_URL";
  const env = (process.env[key] || "").trim().replace(/^["']|["']$/g, "").replace(/\/$/, "");
  if (env) return /^https?:\/\//.test(env) ? env : `https://${env}`;
  try {
    const h = await headers();
    const host = h.get("x-forwarded-host") || h.get("host");
    if (host) return `${h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https")}://${host}`;
  } catch {}
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
