import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { NewsFilterGrid } from "@/components/site/FilterGrid";
import { NEWS_CATEGORIES } from "@/lib/categories";
import { q } from "@/lib/queries";

export const metadata: Metadata = { title: "News", description: "News and announcements from the Association of Ex-Cadets of DMET Kolkata." };

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const news = await q.news();
  const initial = NEWS_CATEGORIES.some((c) => c.slug === category) ? category! : "all";
  return (
    <>
      <PageHero
        eyebrow="News & Announcements"
        title="Latest Updates"
        subtitle="News and announcements from the Association of Ex-Cadets of DMET Kolkata."
        crumbs={[{ label: "News" }]}
        art="/art/document.svg"
      />
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <NewsFilterGrid items={news} cats={NEWS_CATEGORIES.map((c) => ({ slug: c.slug, label: c.label }))} initial={initial} />
        </div>
      </section>
    </>
  );
}
