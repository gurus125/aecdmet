import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Compass, Eye, Quote } from "lucide-react";
import { HomeHero } from "@/components/site/HomeHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { EventCard, MemberCard, NewsCard } from "@/components/site/Cards";
import { Counter } from "@/components/site/Counter";
import { CTA } from "@/components/site/CTA";
import { EmptyState } from "@/components/site/EmptyState";
import { Markdown } from "@/components/site/Markdown";
import { Orbit } from "@/components/site/Orbit";
import { PILLARS } from "@/lib/pillars";
import { Marquee, Particles } from "@/components/site/Ambient";
import { EVENT_CATEGORIES } from "@/lib/categories";
import { getSettings } from "@/lib/settings";
import { q } from "@/lib/queries";
import { img } from "@/lib/img";
import { prisma } from "@/lib/db";
import { inr, parseLines, sum } from "@/lib/finance";

const PILLAR_COPY: Record<string, { tag: string; text: string; href: string; cta: string }> = {
  connect: {
    tag: "Lifelong network",
    text: "Reconnect with batchmates and build a privacy-conscious network of DMETians across batches, sectors and countries.",
    href: "/members",
    cta: "Members directory",
  },
  support: {
    tag: "The next generation",
    text: "Back cadets through prizes, sponsorships and student events — every rupee reported in our audited accounts.",
    href: "/cadet-support",
    cta: "Cadet support",
  },
  advance: {
    tag: "Careers & knowledge",
    text: "Mentorship, career guidance and knowledge-sharing between experienced alumni and young maritime professionals.",
    href: "/cadet-support",
    cta: "Get involved",
  },
  celebrate: {
    tag: "Heritage & gatherings",
    text: "DMET Day, reunions, technical paper meets and awards that keep the fraternity together, year after year.",
    href: "/events",
    cta: "Events",
  },
};

export default async function HomePage() {
  const [s, milestones, committee, events, news, gallery, fy] = await Promise.all([
    getSettings(),
    q.milestones(),
    q.committee(),
    q.events(),
    q.news(3),
    q.gallery(12),
    prisma.financialYear.findFirst({ where: { published: true }, orderBy: [{ order: "asc" }, { periodEnd: "desc" }] }).catch(() => null),
  ]);
  const h = s.home;
  // Every office-bearer, plus anyone explicitly ticked "Show on home page" (in committee order)
  const leaders = committee.filter((c) => c.group === "office" || c.showOnHome).slice(0, 8);
  const homeEvents = [...events.filter((e) => e.featured), ...events.filter((e) => !e.featured)].slice(0, 3);
  const photos = gallery.filter((g) => g.type === "image");
  const since = new Date().getFullYear() - 1949;
  const spend = fy ? parseLines(fy.expenditure) : [];
  const studentTotal = sum(spend.filter((l) => l.category === "students"));

  // Big-number cards: only verified facts or figures entered by the association
  const cards = [
    { v: "1949", l: "Where it began", d: "The Directorate of Marine Engineering Training began operating in Kolkata on 10 August 1949.", dark: false },
    { v: `${since}+`, l: "Years of legacy", d: "From DMET to MERI to the IMU Kolkata Campus — one continuous tradition of marine engineering.", dark: true },
    h.statExCadets
      ? { v: h.statExCadets, l: "Ex-cadets", d: "Generations of DMETians connected through one association.", dark: false }
      : { v: "One", l: "DMET family", d: "Every batch, every rank, every career path — ashore and at sea.", dark: false },
  ];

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
        dmetDay={s.general.dmetDay}
      />
      <Marquee words={["AEC-DMET", "Connect", "Support", "Advance", "Celebrate", "Since 1949", "DMET · MERI · IMU Kolkata"]} />

      {/* More than a network */}
      <section className="grid-faint relative overflow-hidden bg-paper py-24 sm:py-32">
        <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-gold/10 blur-[100px]" />
        <div className="container-x relative text-center">
          <Reveal className="flex flex-col items-center">
            <p className="eyebrow">Association of Ex-Cadets · DMET Kolkata</p>
            <h2 className="mt-6 max-w-4xl text-[40px] leading-[1.02] sm:text-6xl lg:text-7xl">
              More than an alumni list.
              <br />
              <em>A lifelong fraternity.</em>
            </h2>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed">{s.about.intro1}</p>
            <Link href="/membership#apply" className="btn btn-navy mt-9">
              Join the association <ArrowRight size={15} />
            </Link>
          </Reveal>
          <Stagger className="mt-16 grid gap-5 text-left md:grid-cols-3">
            {cards.map((c) => (
              <StaggerItem
                key={c.l}
                className={`spotlight group relative h-full overflow-hidden rounded-3xl border p-8 transition-all duration-500 hover:-translate-y-1 ${
                  c.dark ? "border-navy bg-navy text-white shadow-[0_30px_60px_-30px_rgb(13_23_51/0.7)]" : "border-line bg-white shadow-lift"
                }`}
              >
                {c.dark && <Particles />}
                <p className={`relative text-6xl font-extrabold tracking-tighter ${c.dark ? "text-gradient" : "text-ink"}`}>
                  {/^\d{4}$/.test(c.v) ? c.v : <Counter value={c.v} />}
                </p>
                <p className={`relative mt-6 text-lg font-bold ${c.dark ? "text-white" : "text-ink"}`}>{c.l}</p>
                <p className={`relative mt-2 text-[15px] leading-relaxed ${c.dark ? "text-white/60" : ""}`}>{c.d}</p>
                <span className="relative mt-6 block h-0.5 w-10 rounded-full bg-gold transition-all duration-500 group-hover:w-20" />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Who we are — dark rounded panel */}
      <section className="bg-paper pb-24 sm:pb-32">
        <div className="container-x">
          <Reveal className="grid-lines relative grid overflow-hidden rounded-[2rem] text-white lg:grid-cols-2">
            <Particles />
            <div className="relative flex items-center justify-center p-10 lg:p-14">
              {h.aboutImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img(h.aboutImage, 828)} alt="Members of the association at a gathering" className="aspect-[4/5] w-full max-w-sm rounded-2xl object-cover shadow-glow" />
              ) : (
                <div className="w-full max-w-[380px]">
                  <Orbit core="DMET" sub="Kolkata · 1949" />
                </div>
              )}
            </div>
            <div className="relative p-8 sm:p-12 lg:py-16 lg:pr-14">
              <p className="eyebrow eyebrow-light">01 — Who we are</p>
              <h2 className="mt-6 text-4xl leading-[1.05] text-white sm:text-5xl">
                An association
                <br />
                <em>built on legacy.</em>
              </h2>
              <p className="mt-6 text-[17px] leading-relaxed text-white/80">{s.about.intro1}</p>
              <p className="mt-4 leading-relaxed text-white/60">{s.about.intro2}</p>
              <ul className="mt-8 grid gap-4 sm:grid-cols-3">
                {[
                  ["Reconnect", "Batchmates & friends"],
                  ["Mentor", "The next generation"],
                  ["Give back", "To the alma mater"],
                ].map(([t, d]) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-bright">
                      <Check size={13} strokeWidth={3} />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-white">{t}</span>
                      <span className="text-xs text-white/50">{d}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <Link href="/about" className="btn btn-gold mt-10">
                Learn more about us <ArrowRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Vision & Mission (edited in Admin → About page) */}
      {(s.about.vision || s.about.mission) && (
        <section className="bg-paper pb-24 sm:pb-32">
          <div className="container-x">
            <SectionHeading
              center
              eyebrow="Vision & Mission"
              title={
                <>
                  Where we are headed,
                  <br />
                  <em>and how we get there.</em>
                </>
              }
            />
            <Stagger className="mt-14 grid gap-6 md:grid-cols-2">
              {[
                { t: "Our Vision", v: s.about.vision, I: Eye, dark: false },
                { t: "Our Mission", v: s.about.mission, I: Compass, dark: true },
              ]
                .filter((x) => x.v)
                .map(({ t, v, I, dark }) => (
                  <StaggerItem
                    key={t}
                    className={`spotlight group relative h-full overflow-hidden rounded-3xl border p-8 transition-all duration-500 hover:-translate-y-1 sm:p-10 ${
                      dark ? "border-navy bg-navy text-white shadow-[0_30px_60px_-30px_rgb(13_23_51/0.7)]" : "border-line bg-white shadow-lift"
                    }`}
                  >
                    {dark && <Particles />}
                    <span
                      className={`relative flex h-12 w-12 items-center justify-center rounded-xl border ${
                        dark ? "border-gold/30 bg-gold/10 text-gold-bright" : "border-gold/30 bg-gold-soft/60 text-gold-ink"
                      }`}
                    >
                      <I size={22} />
                    </span>
                    <p className={`relative mt-6 text-[11px] font-semibold tracking-[0.2em] uppercase ${dark ? "text-gold-bright" : "text-gold-ink"}`}>{t}</p>
                    <p className={`font-quote relative mt-4 text-[22px] leading-relaxed sm:text-2xl ${dark ? "text-white/90" : "text-ink"}`}>{v}</p>
                    <span className="relative mt-8 block h-0.5 w-10 rounded-full bg-gold transition-all duration-500 group-hover:w-20" />
                  </StaggerItem>
                ))}
            </Stagger>
            <Reveal className="mt-10 text-center">
              <Link href="/about" className="link-arrow">
                Our objectives &amp; values <ArrowRight size={15} />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* Quote */}
      <section className="relative overflow-hidden bg-white py-24 sm:py-28">
        <div className="pointer-events-none absolute right-0 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-glow/10 blur-[90px]" />
        <Reveal className="container-x relative text-center">
          <Quote size={44} className="mx-auto text-gold/40" strokeWidth={1} />
          <p className="font-quote mx-auto mt-6 max-w-4xl text-3xl leading-snug text-ink sm:text-[42px]">
            DMET gave us our beginning.
            <span className="text-gold-ink"> Together, we can help shape what comes next.</span>
          </p>
          <p className="mt-8 text-[11px] font-bold tracking-[0.25em] text-ink uppercase">{s.general.shortName}</p>
          <p className="mt-1 text-[11px] tracking-[0.2em] text-muted uppercase">One legacy · One fraternity</p>
          <Link href="/membership#apply" className="btn btn-navy mt-9">
            Become a member <ArrowRight size={15} />
          </Link>
        </Reveal>
      </section>

      {/* Four pillars */}
      <section className="grid-lines relative overflow-hidden py-24 text-white sm:py-32">
        <Particles />
        <div className="container-x relative">
          <SectionHeading
            light
            center
            eyebrow="What we stand for"
            title={
              <>
                Four pillars.
                <br />
                <em>One fraternity.</em>
              </>
            }
            description="Everything AEC-DMET does is built around four commitments to its members, its cadets and its alma mater."
          />
          <div className="mt-16 grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal className="mx-auto w-full max-w-[460px]">
              <Orbit />
            </Reveal>
            <Stagger className="grid gap-4">
              {PILLARS.map((p, i) => {
                const c = PILLAR_COPY[p.key];
                return (
                  <StaggerItem key={p.key}>
                    <Link href={c.href} className="spotlight glass group flex items-start gap-5 p-6 transition-all duration-500 hover:border-gold/40 hover:bg-white/[0.07]">
                      <span className="text-xs font-semibold text-white/30">0{i + 1}</span>
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold/30 bg-gold/10 text-gold-bright">
                        <p.I size={20} />
                      </span>
                      <span className="flex-1">
                        <span className="block text-[10px] font-semibold tracking-[0.2em] text-gold-bright/80 uppercase">{c.tag}</span>
                        <span className="mt-1 block text-2xl font-bold tracking-tight text-white">{p.label}</span>
                        <span className="mt-1.5 block text-[15px] leading-relaxed text-white/60">{c.text}</span>
                      </span>
                      <ArrowUpRight size={18} className="shrink-0 text-white/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-bright" />
                    </Link>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
          <Reveal className="mt-20 grid gap-6 border-t border-white/10 pt-10 sm:grid-cols-4">
            {PILLARS.map((p, i) => (
              <div key={p.key} className="text-center">
                <p className="text-[10px] font-semibold text-white/30">0{i + 1}</p>
                <p className="mt-2 text-2xl font-extrabold tracking-[0.18em] text-white uppercase">{p.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Legacy timeline */}
      <section className="grid-faint bg-paper py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our legacy"
            title={
              <>
                Decades of maritime
                <br />
                <em>engineering excellence.</em>
              </>
            }
            action={
              <div className="max-w-sm">
                <p className="text-[15px]">The institutional story of DMET Kolkata — these dates refer to the institute&apos;s history, not the founding of the association.</p>
                <Link href="/history" className="link-arrow mt-4">
                  Read the history of DMET <ArrowRight size={15} />
                </Link>
              </div>
            }
          />
          <Stagger className="relative mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {milestones.map((m) => (
              <StaggerItem key={m.id} className="spotlight group h-full rounded-2xl border border-line bg-white p-6 shadow-lift transition-all duration-500 hover:-translate-y-1 hover:border-gold/50">
                <p className="text-4xl font-extrabold tracking-tighter text-gradient">{m.year}</p>
                <h3 className="mt-4 text-lg">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{m.summary}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Accountability (audited figures) */}
      {fy && studentTotal > 0 && (
        <section className="bg-white py-20 sm:py-24">
          <div className="container-x">
            <Reveal className="grid items-center gap-10 rounded-[2rem] border border-line bg-gradient-to-br from-gold-soft/60 via-white to-white p-8 sm:p-12 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="eyebrow">Audited · FY {fy.label}</p>
                <h2 className="mt-5 text-3xl leading-tight sm:text-5xl">
                  <span className="text-gradient">{inr(studentTotal)}</span> directly
                  <br />
                  for cadets &amp; students.
                </h2>
                <p className="mt-5 max-w-xl text-[17px]">Prizes, memorial awards, the Technical Paper Meet, the hackathon and student events — independently audited and published in full.</p>
              </div>
              <Link href="/finance" className="btn btn-navy">
                See where every rupee went <ArrowRight size={15} />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* President's message */}
      {h.presidentMessage && (
        <section className="relative overflow-hidden bg-white py-24 sm:py-32">
          <div className="container-x grid items-center gap-14 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <div className="relative mx-auto aspect-[4/5] max-w-xs overflow-hidden rounded-3xl bg-navy shadow-lift">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(h.presidentPhoto, 640) || "/art/portrait.svg"} alt={h.presidentName || "President"} className="h-full w-full object-cover" />
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-8">
              <p className="eyebrow mb-6">Message from the President</p>
              <Markdown source={h.presidentMessage} className="font-quote text-2xl leading-relaxed text-ink sm:text-[28px]" />
              <div className="mt-8 flex items-center gap-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {h.presidentSignature && <img src={h.presidentSignature} alt="" className="h-14 w-auto" />}
                <div>
                  <p className="text-lg font-bold text-ink">{h.presidentName}</p>
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-ink uppercase">President, {s.general.shortName}</p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Leadership */}
      {leaders.length > 0 && (
        <section className="grid-faint bg-mist py-24 sm:py-32">
          <div className="container-x">
            <SectionHeading
              eyebrow="Leadership"
              title={
                <>
                  The people who
                  <br />
                  <em>steer the association.</em>
                </>
              }
              action={
                <Link href="/committee" className="btn btn-ghost">
                  Full executive committee <ArrowRight size={15} />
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
      <section className="bg-white py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Events"
            title={
              <>
                Gatherings that keep
                <br />
                <em>the fraternity close.</em>
              </>
            }
            description="DMET Day celebrations, technical paper meets, reunions and more."
            action={
              <Link href="/events" className="link-arrow">
                All events <ArrowRight size={15} />
              </Link>
            }
          />
          {homeEvents.length ? (
            <Stagger className="mt-14 grid gap-6 lg:grid-cols-3">
              {homeEvents.map((e, i) => (
                <StaggerItem key={e.id} className={i === 0 ? "lg:col-span-2 lg:row-span-2 [&>a]:h-full" : ""}>
                  <EventCard e={e} i={i} large={i === 0} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState className="mt-14" title="Events will appear here soon" text="Event reports and photographs are published here by the association." />
          )}
          <Reveal className="mt-16 flex flex-wrap gap-2">
            {EVENT_CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/events?category=${c.slug}`}
                className="rounded-full border border-line bg-paper px-4 py-2 text-sm text-ink transition-colors hover:border-gold hover:bg-gold-soft/50"
              >
                {c.label}
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Gallery strip */}
      {photos.length >= 4 && (
        <section className="overflow-hidden bg-navy-deep py-6" aria-label="Moments from the association">
          <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
            {[...photos, ...photos].map((g, i) => (
              <Link key={i} href="/events#gallery" className="block h-48 w-72 shrink-0 overflow-hidden rounded-2xl sm:h-56 sm:w-80" tabIndex={i >= photos.length ? -1 : 0}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(g.url, 640)} alt={g.caption || ""} loading="lazy" className="h-full w-full object-cover opacity-85 transition-all duration-700 hover:scale-105 hover:opacity-100" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Cadet support */}
      <section className="grid-faint bg-paper py-24 sm:py-32">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative overflow-hidden rounded-[2rem] bg-navy shadow-lift">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img(h.cadetImage, 1200) || "/art/vessel-profile.svg"} alt={h.cadetImage ? "Alumni with present cadets" : ""} className="aspect-[4/3] w-full object-cover" />
          </Reveal>
          <div>
            <SectionHeading
              eyebrow="Cadet support"
              title={
                <>
                  Supporting the
                  <br />
                  <em>next generation.</em>
                </>
              }
            />
            <Reveal delay={0.1}>
              <p className="mt-6 text-lg leading-relaxed">Strengthening the relationship between experienced alumni and future maritime professionals.</p>
              <ul className="mt-8 grid grid-cols-2 gap-3">
                {["Mentorship", "Career guidance", "Knowledge-sharing", "Technical discussions", "Awards & recognition", "Scholarships, where offered"].map((x) => (
                  <li key={x} className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-[14px] font-medium text-ink">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold shadow-[0_0_8px_2px_rgb(212_169_79/0.5)]" />
                    {x}
                  </li>
                ))}
              </ul>
              <Link href="/cadet-support" className="btn btn-navy mt-10">
                Explore cadet support <ArrowRight size={15} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Blogs */}
      <section className="bg-white py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Blogs"
            title={
              <>
                Stories, insights
                <br />
                <em>&amp; updates.</em>
              </>
            }
            action={
              <Link href="/blogs" className="link-arrow">
                All blogs <ArrowRight size={15} />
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
            <EmptyState className="mt-14" title="Blog posts will appear here soon" text="Stories, insights and announcements from the association are published here." />
          )}
        </div>
      </section>

      <CTA />
    </>
  );
}
