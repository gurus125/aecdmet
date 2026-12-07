import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { q as queries } from "@/lib/queries";
import { SITE_PAGES } from "@/lib/sitePages";
import { eventCategoryLabel, newsCategoryLabel } from "@/lib/categories";
import { formatDate } from "@/lib/utils";

export const runtime = "nodejs";

export type SearchResult = { type: "page" | "event" | "blog" | "person" | "faq"; title: string; subtitle: string; href: string };

/** Public site search: pages, published events and blogs, committee and FAQs. Never searches private member data. */
export async function GET(req: Request) {
  const term = (new URL(req.url).searchParams.get("q") ?? "").trim().slice(0, 60);
  if (term.length < 2) return NextResponse.json({ results: [] });
  const ci = { contains: term, mode: "insensitive" as const };
  const words = term.toLowerCase().split(/\s+/).filter(Boolean);
  const pageHit = (p: (typeof SITE_PAGES)[number]) => words.every((w) => `${p.title} ${p.desc} ${p.keywords}`.toLowerCase().includes(w));

  const [events, blogs, committee, faqs] = await Promise.all([
    prisma.event
      .findMany({ where: { published: true, OR: [{ title: ci }, { summary: ci }, { venue: ci }] }, orderBy: [{ date: { sort: "desc", nulls: "last" } }], take: 5 })
      .catch(() => []),
    prisma.newsPost
      .findMany({ where: { published: true, OR: [{ title: ci }, { excerpt: ci }, { author: ci }] }, orderBy: [{ date: { sort: "desc", nulls: "last" } }], take: 5 })
      .catch(() => []),
    queries.committee(),
    prisma.faq.findMany({ where: { published: true, OR: [{ question: ci }, { answer: ci }] }, take: 4 }).catch(() => []),
  ]);
  const people = committee.filter((m) => `${m.name} ${m.role} ${m.batch}`.toLowerCase().includes(term.toLowerCase())).slice(0, 5);

  const results: SearchResult[] = [
    ...SITE_PAGES.filter(pageHit).slice(0, 5).map((p) => ({ type: "page" as const, title: p.title, subtitle: p.desc, href: p.href })),
    ...events.map((e) => ({
      type: "event" as const,
      title: e.title,
      subtitle: [eventCategoryLabel(e.category), e.date && formatDate(e.date)].filter(Boolean).join(" · "),
      href: `/events/${e.slug}`,
    })),
    ...blogs.map((b) => ({
      type: "blog" as const,
      title: b.title,
      subtitle: [newsCategoryLabel(b.category), b.author && `By ${b.author}`].filter(Boolean).join(" · "),
      href: `/blogs/${b.slug}`,
    })),
    ...people.map((m) => ({ type: "person" as const, title: m.name, subtitle: m.role, href: "/committee" })),
    ...faqs.map((f) => ({ type: "faq" as const, title: f.question, subtitle: "Membership FAQ", href: "/membership#faq" })),
  ];
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
