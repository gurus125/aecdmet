import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteOrigin } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await siteOrigin();
  const pages = ["", "/about", "/history", "/committee", "/membership", "/events", "/cadet-support", "/news", "/contact", "/finance"].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: (p === "" || p === "/news" || p === "/events" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
  const [events, news] = await Promise.all([
    prisma.event.findMany({ where: { published: true }, select: { slug: true, createdAt: true } }).catch(() => []),
    prisma.newsPost.findMany({ where: { published: true }, select: { slug: true, createdAt: true } }).catch(() => []),
  ]);
  return [
    ...pages,
    ...events.map((e) => ({ url: `${base}/events/${e.slug}`, lastModified: e.createdAt, priority: 0.6 })),
    ...news.map((n) => ({ url: `${base}/news/${n.slug}`, lastModified: n.createdAt, priority: 0.6 })),
  ];
}
