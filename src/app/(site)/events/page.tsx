import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { EventFilterGrid } from "@/components/site/FilterGrid";
import { Gallery } from "@/components/site/Gallery";
import { EmptyState } from "@/components/site/EmptyState";
import { CTA } from "@/components/site/CTA";
import { EVENT_CATEGORIES } from "@/lib/categories";
import { q } from "@/lib/queries";

export const metadata: Metadata = { title: "Events & Gallery", description: "DMET Day celebrations, technical paper meets, alumni reunions, cadet interaction, awards and more." };

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [events, gallery] = await Promise.all([q.events(), q.gallery()]);
  const initial = EVENT_CATEGORIES.some((c) => c.slug === category) ? category! : "all";

  return (
    <>
      <PageHero
        eyebrow="Events & Gallery"
        title="Association Activities"
        subtitle="DMET Day celebrations, technical paper meets, alumni reunions, cadet interaction, awards and more."
        crumbs={[{ label: "Events & Gallery" }]}
        art="/art/vessel-profile.svg"
      />
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-x">
          <EventFilterGrid items={events} cats={EVENT_CATEGORIES.map((c) => ({ slug: c.slug, label: c.label }))} initial={initial} />
        </div>
      </section>
      <section id="gallery" className="scroll-mt-20 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Gallery"
            title="Moments from the association"
            description="Select a photograph or video to view it full screen. Use the arrow keys to move between images."
          />
          {gallery.length ? (
            <Gallery className="mt-14" items={gallery} />
          ) : (
            <EmptyState className="mt-14" title="Photographs coming soon" text="Photographs and videos from association events will be published here." />
          )}
        </div>
      </section>
      <CTA />
    </>
  );
}
