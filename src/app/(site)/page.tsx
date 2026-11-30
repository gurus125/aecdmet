import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { HomeHero } from "@/components/site/HomeHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CurtainReveal, Parallax, Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { EventCard, MemberCard, NewsCard } from "@/components/site/Cards";
import { Counter } from "@/components/site/Counter";
import { CTA } from "@/components/site/CTA";
import { EmptyState } from "@/components/site/EmptyState";
import { EVENT_CATEGORIES } from "@/lib/categories";
import { getSettings } from "@/lib/settings";
import { q } from "@/lib/queries";
import { paragraphs } from "@/lib/utils";

export default async function HomePage() {
  const [s, milestones, committee, events, news, gallery] = await Promise.all([getSettings(), q.milestones(), q.committee(), q.events(), q.news(3), q.gallery(12)]);
  const h = s.home;
  const leaders = (committee.some((c) => c.showOnHome) ? committee.filter((c) => c.showOnHome) : committee.filter((c) => c.group === "office")).slice(0, 4);
  const homeEvents = [...events.filter((e) => e.featured), ...events.filter((e) => !e.featured)].slice(0, 3);
  const stats = [
    { v: h.statExCadets, l: "Ex-cadets" },
    { v: h.statCountries, l: "Countries represented" },
    { v: h.statYears, l: "Years of legacy" },
  ].filter((x) => x.v);
  const photos = gallery.filter((g) => g.type === "image");

  return (
    <>
      <HomeHero
        eyebrow={h.heroEyebrow}
        title1={h.heroTitle1}
        title2={h.heroTitle2}
        subtitle={h.heroSubtitle}
        video={h.heroVideo}
        image={h.heroImage}
        facts={[
          { value: h.fact1Value, label: h.fact1Label },
          { value: h.fact2Value, label: h.fact2Label },
          { value: h.fact3Value, label: h.fact3Label },
        ].filter((f) => f.value)}
      />

      {/* About */}
      <section className="overflow-hidden py-24 sm:py-32">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          <div>
            <SectionHeading eyebrow="About the Association" title={<>An Association<br />Built on Legacy</>} />
            <Reveal delay={0.1}>
              <p className="mt-8 text-xl leading-relaxed text-ink">{s.about.intro1}</p>
              <p className="mt-5 leading-relaxed">{s.about.intro2}</p>
              <Link href="/about" className="btn btn-navy mt-10">
                Learn More About Us <ArrowRight size={14} />
              </Link>
            </Reveal>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:mr-0">
            <Reveal x={30} y={0} className="absolute -bottom-6 -right-6 left-6 top-6 border border-gold/50" >
              <span />
            </Reveal>
            <CurtainReveal className="relative aspect-[4/5] shadow-lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={h.aboutImage || "/art/body-plan.svg"} alt={h.aboutImage ? "Members of the association at a gathering" : ""} className="h-full w-full object-cover" />
            </CurtainReveal>
            <Reveal delay={0.5} className="absolute -bottom-8 -left-6 max-w-[80%] bg-navy px-6 py-5 shadow-lift sm:-left-12">
              <p className="font-serif text-lg italic leading-snug text-white">A shared professional identity and institutional legacy.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Legacy timeline (horizontal) */}
      <section className="bg-paper py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our Legacy"
            title={<>Decades of Maritime<br />Engineering Excellence</>}
            action={
              <div className="max-w-sm">
                <p className="text-[15px]">The institutional story of DMET Kolkata — the dates below refer to the institute&apos;s history, not the founding of the association.</p>
                <Link href="/history" className="link-arrow mt-4">
                  Read the History of DMET <ArrowRight size={14} />
                </Link>
              </div>
            }
          />
          <Stagger className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            <div className="absolute left-0 right-0 top-[7px] hidden h-px bg-gold/30 lg:block" />
            {milestones.map((m) => (
              <StaggerItem key={m.id} className="group relative">
                <span className="relative z-10 mb-8 block h-3.5 w-3.5 rotate-45 border border-gold bg-paper transition-colors duration-500 group-hover:bg-gold" />
                <p className="font-serif text-5xl text-gold transition-transform duration-500 group-hover:-translate-y-1">{m.year}</p>
                <h3 className="mt-4 text-xl">{m.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed">{m.summary}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* President's message */}
      {h.presidentMessage && (
        <section className="relative overflow-hidden py-24 sm:py-32">
          <div className="container-x grid items-center gap-14 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <div className="relative mx-auto aspect-[4/5] max-w-xs overflow-hidden bg-navy shadow-lift">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={h.presidentPhoto || "/art/portrait.svg"} alt={h.presidentName || "President"} className="h-full w-full object-cover" />
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-8">
              <p className="eyebrow mb-6">Message from the President</p>
              <Quote size={44} className="text-gold" strokeWidth={1} />
              <div className="mt-4 space-y-5 font-serif text-2xl leading-relaxed text-navy sm:text-[28px]">
                {paragraphs(h.presidentMessage).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <div className="mt-8 flex items-center gap-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {h.presidentSignature && <img src={h.presidentSignature} alt="" className="h-14 w-auto" />}
                <div>
                  <p className="font-serif text-xl text-navy">{h.presidentName}</p>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-ink uppercase">President, {s.general.shortName}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Leadership */}
      {leaders.length > 0 && (
        <section className="bg-mist py-24 sm:py-32">
          <div className="container-x">
            <SectionHeading
              eyebrow="Leadership"
              title="Leadership & Executive Committee"
              action={
                <Link href="/committee" className="btn btn-ghost">
                  View All Committee Members <ArrowRight size={14} />
                </Link>
              }
            />
            <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {leaders.map((m) => (
                <StaggerItem key={m.id}>
                  <MemberCard m={m} />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {/* Events */}
      <section className="py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Events"
            title="Association Activities"
            description="Gatherings, celebrations and professional engagement that keep the ex-cadet community connected."
            action={
              <Link href="/events" className="link-arrow">
                Explore All Events <ArrowRight size={14} />
              </Link>
            }
          />
          {homeEvents.length ? (
            <Stagger className="mt-14 grid gap-8 lg:grid-cols-3">
              {homeEvents.map((e, i) => (
                <StaggerItem key={e.id} className={i === 0 ? "lg:col-span-2 lg:row-span-2 [&>a]:h-full" : ""}>
                  <EventCard e={e} i={i} large={i === 0} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState className="mt-14" title="Events will appear here soon" text="Event reports and photographs are published here by the association." />
          )}
          <Reveal className="mt-20 border-t border-line pt-8">
            <p className="mb-6 text-[11px] font-semibold tracking-[0.2em] text-navy/60 uppercase">Areas of Activity</p>
            <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {EVENT_CATEGORIES.map((c, i) => (
                <Link
                  key={c.slug}
                  href={`/events?category=${c.slug}`}
                  className="group flex items-baseline gap-4 border-b border-line py-4 transition-colors hover:border-gold"
                >
                  <span className="font-serif text-sm text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-serif text-lg text-navy transition-transform duration-300 group-hover:translate-x-1.5">{c.label}</span>
                  <ArrowRight size={14} className="ml-auto -translate-x-2 text-gold opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Community */}
      <section className="grid-lines relative overflow-hidden bg-navy py-24 text-white sm:py-32">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2">
          <div>
            <SectionHeading light eyebrow="Alumni Community" title={<>One Legacy.<br /><em>Generations Connected.</em></>} />
            <Reveal delay={0.1}>
              <p className="mt-8 text-lg leading-relaxed text-white/70">
                From the foundations of DMET to the evolving maritime industry, our alumni community represents a continuing connection built on shared experiences, knowledge
                and professional relationships.
              </p>
              {stats.length > 0 && (
                <div className="mt-12 grid grid-cols-3 gap-6 border-t border-white/15 pt-8">
                  {stats.map((x) => (
                    <div key={x.l}>
                      <p className="font-serif text-4xl text-gold sm:text-5xl">
                        <Counter value={x.v} />
                      </p>
                      <p className="mt-2 text-[11px] font-semibold tracking-[0.16em] text-white/55 uppercase">{x.l}</p>
                    </div>
                  ))}
                </div>
              )}
              <Link href="/membership#apply" className="btn btn-gold mt-12">
                Join the Association <ArrowRight size={14} />
              </Link>
            </Reveal>
          </div>
          <Parallax amount={40} className="relative aspect-[4/5] max-h-[620px] w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={h.communityImage1 || photos[0]?.url || "/art/chart.svg"} alt={h.communityImage1 || photos[0] ? "Alumni of DMET Kolkata" : ""} className="h-[115%] w-full object-cover" />
          </Parallax>
        </div>
      </section>

      {/* Gallery marquee */}
      {photos.length >= 4 && (
        <section className="overflow-hidden bg-navy-deep py-6" aria-label="Moments from the association">
          <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
            {[...photos, ...photos].map((g, i) => (
              <Link key={i} href="/events#gallery" className="block h-48 w-72 shrink-0 overflow-hidden sm:h-56 sm:w-80" tabIndex={i >= photos.length ? -1 : 0}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.url} alt={g.caption || ""} loading="lazy" className="h-full w-full object-cover opacity-80 transition-all duration-700 hover:scale-105 hover:opacity-100" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Cadet support */}
      <section className="grid bg-paper lg:grid-cols-2">
        <CurtainReveal className="min-h-[380px] lg:min-h-[560px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={h.cadetImage || "/art/vessel-profile.svg"} alt={h.cadetImage ? "Alumni with present cadets" : ""} className="absolute inset-0 h-full w-full object-cover" />
        </CurtainReveal>
        <div className="flex items-center px-5 py-20 sm:px-12 lg:px-20">
          <div className="max-w-lg">
            <SectionHeading eyebrow="Cadet Support" title="Supporting the Next Generation" />
            <Reveal delay={0.1}>
              <p className="mt-6 text-lg leading-relaxed">Strengthening the relationship between experienced alumni and future maritime professionals.</p>
              <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3">
                {["Mentorship", "Career guidance", "Knowledge-sharing sessions", "Technical discussions", "Awards and recognition", "Scholarships, where offered"].map((x) => (
                  <li key={x} className="flex items-center gap-3 text-[15px] text-ink">
                    <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                    {x}
                  </li>
                ))}
              </ul>
              <Link href="/cadet-support" className="btn btn-navy mt-10">
                Explore Cadet Support <ArrowRight size={14} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* News */}
      <section className="py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="News & Announcements"
            title="Latest Updates"
            action={
              <Link href="/news" className="link-arrow">
                View All News <ArrowRight size={14} />
              </Link>
            }
          />
          {news.length ? (
            <Stagger className="mt-14 grid gap-x-8 gap-y-14 md:grid-cols-3">
              {news.map((n, i) => (
                <StaggerItem key={n.id}>
                  <NewsCard n={n} i={i} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState className="mt-14" title="News will appear here soon" text="Announcements from the association are published here." />
          )}
        </div>
      </section>

      <CTA />
    </>
  );
}
