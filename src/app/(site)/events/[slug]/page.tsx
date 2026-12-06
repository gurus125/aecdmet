import Link from "next/link";
import { Markdown } from "@/components/site/Markdown";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, MapPin, Tag } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CurtainReveal, Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { Gallery } from "@/components/site/Gallery";
import { EventCard } from "@/components/site/Cards";
import { VideoPlayer } from "@/components/site/VideoPlayer";
import { RsvpForm } from "@/components/site/Forms";
import { eventCategoryLabel } from "@/lib/categories";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { img } from "@/lib/img";

type P = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  return prisma.event.findFirst({
    where: { slug, published: true },
    include: { gallery: { where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "desc" }] } },
  }).catch(() => null);
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const e = await load((await params).slug);
  return e ? { title: e.title, description: e.summary || undefined, openGraph: e.cover ? { images: [e.cover] } : undefined } : {};
}

export default async function EventPage({ params }: P) {
  const e = await load((await params).slug);
  if (!e) notFound();
  const rsvp = e.rsvpEnabled
    ? await prisma.rsvp.aggregate({ where: { eventId: e.id }, _count: true, _sum: { guests: true } }).catch(() => null)
    : null;
  const taken = rsvp ? rsvp._count + (rsvp._sum.guests ?? 0) : 0;
  const closed = !!e.rsvpDeadline && e.rsvpDeadline.getTime() + 86400 * 1000 < Date.now();
  const full = e.capacity > 0 && taken >= e.capacity;
  const more = await prisma.event.findMany({ where: { published: true, NOT: { id: e.id } }, orderBy: [{ date: { sort: "desc", nulls: "last" } }], take: 3 }).catch(() => []);

  return (
    <>
      <PageHero
        eyebrow={eventCategoryLabel(e.category)}
        title={e.title}
        crumbs={[{ href: "/events", label: "Events & Gallery" }, { label: "Event" }]}
        image={e.cover || undefined}
      >
        <div className="mt-8 flex flex-wrap gap-6 text-sm text-white/75">
          {e.date && (
            <span className="flex items-center gap-2">
              <Calendar size={15} className="text-gold" /> {formatDate(e.date)}
            </span>
          )}
          {e.venue && (
            <span className="flex items-center gap-2">
              <MapPin size={15} className="text-gold" /> {e.venue}
            </span>
          )}
        </div>
      </PageHero>

      <section className="py-20 sm:py-28">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {e.cover && (
              <CurtainReveal className="mb-12 aspect-[3/2] shadow-lift rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(e.cover, 1200)} alt={e.title} className="h-full w-full object-cover" />
              </CurtainReveal>
            )}
            <Reveal className="text-[17px] text-ink">
              <Markdown source={e.body || e.summary} dropCap />
              {!e.body && !e.summary && <p>A report on this event will be published soon.</p>}
            </Reveal>
            {e.video && (
              <Reveal className="mt-12">
                <VideoPlayer url={e.video} title={e.title} />
              </Reveal>
            )}
          </div>
          <aside className="lg:col-span-4">
            <Reveal delay={0.1} className={`${e.rsvpEnabled ? "" : "sticky top-28"} border border-line bg-paper p-8`}>
              <p className="eyebrow mb-6">Event details</p>
              <dl className="space-y-5 text-[15px]">
                <div className="flex gap-4">
                  <Calendar size={18} className="mt-0.5 text-gold-ink" />
                  <div>
                    <dt className="text-xs text-muted">Date</dt>
                    <dd className="text-ink">{e.date ? formatDate(e.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "To be confirmed"}</dd>
                  </div>
                </div>
                <div className="flex gap-4">
                  <MapPin size={18} className="mt-0.5 text-gold-ink" />
                  <div>
                    <dt className="text-xs text-muted">Venue</dt>
                    <dd className="text-ink">{e.venue || "To be confirmed"}</dd>
                  </div>
                </div>
                <div className="flex gap-4">
                  <Tag size={18} className="mt-0.5 text-gold-ink" />
                  <div>
                    <dt className="text-xs text-muted">Category</dt>
                    <dd>
                      <Link href={`/events?category=${e.category}`} className="text-ink underline-offset-4 hover:underline">
                        {eventCategoryLabel(e.category)}
                      </Link>
                    </dd>
                  </div>
                </div>
              </dl>
              <Link href="/events" className="link-arrow mt-8">
                <ArrowLeft size={14} /> All events
              </Link>
            </Reveal>
            {e.rsvpEnabled && (
              <Reveal delay={0.15} id="register" className="mt-6 scroll-mt-28 border border-gold/50 bg-white p-8 rounded-2xl">
                <p className="eyebrow mb-2">Registration</p>
                <h2 className="text-2xl">Register to attend</h2>
                {e.rsvpDeadline && <p className="mt-1 text-sm text-muted">Closes {formatDate(e.rsvpDeadline)}</p>}
                <div className="mt-6">
                  {closed ? (
                    <p className="text-sm">Registration for this event has closed.</p>
                  ) : full ? (
                    <p className="text-sm">This event is fully booked.</p>
                  ) : (
                    <RsvpForm eventId={e.id} placesLeft={e.capacity > 0 ? e.capacity - taken : null} />
                  )}
                </div>
              </Reveal>
            )}
          </aside>
        </div>
      </section>

      {e.gallery.length > 0 && (
        <section className="bg-paper py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="Gallery" title="Photographs" />
            <Gallery className="mt-12" items={e.gallery} />
          </div>
        </section>
      )}

      {more.length > 0 && (
        <section className="py-20 sm:py-28">
          <div className="container-x">
            <SectionHeading eyebrow="More Events" title="Other association activities" />
            <Stagger className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((m, i) => (
                <StaggerItem key={m.id}>
                  <EventCard e={m} i={i + 1} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}
    </>
  );
}
