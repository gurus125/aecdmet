import Link from "next/link";
import { Markdown } from "@/components/site/Markdown";
import type { Metadata } from "next";
import { ArrowRight, Compass, Eye } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CurtainReveal, Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { CTA } from "@/components/site/CTA";
import { SectionNav } from "@/components/site/SectionNav";
import { EVENT_CATEGORIES } from "@/lib/categories";
import { getSettings } from "@/lib/settings";
import { lines } from "@/lib/utils";
import { img } from "@/lib/img";

export const metadata: Metadata = { title: "About Us", description: "Who we are, our purpose and community." };

export default async function AboutPage() {
  const s = await getSettings();
  const a = s.about;
  const objectives = lines(a.objectives);

  return (
    <>
      <PageHero eyebrow="About Us" title="About AEC-DMET" subtitle={a.intro1} crumbs={[{ label: "About Us" }]} art="/art/body-plan.svg" />
      <SectionNav
        items={[
          { id: "who-we-are", label: "Who we are" },
          ...(a.vision || a.mission ? [{ id: "vision-mission", label: "Vision & mission" }] : []),
          ...(objectives.length ? [{ id: "objectives", label: "Objectives" }] : []),
          { id: "institution", label: "Our institution" },
        ]}
      />

      <section id="who-we-are" className="scroll-mt-36 overflow-hidden py-24 sm:py-32">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          <div>
            <SectionHeading eyebrow="Who We Are" title="A community shaped by a shared institution" />
            <Reveal delay={0.1} className="mt-8 space-y-5 text-[17px] leading-relaxed">
              <p className="text-xl text-ink">{a.intro1}</p>
              <p>{a.intro2}</p>
              <Markdown source={a.associationHistory} />
            </Reveal>
          </div>
          <CurtainReveal className="aspect-[4/5] shadow-lift rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img(a.aboutImage, 828) || "/art/portrait.svg"} alt={a.aboutImage ? "Association gathering" : ""} className="h-full w-full object-cover" />
          </CurtainReveal>
        </div>
      </section>

      {(a.vision || a.mission) && (
        <section id="vision-mission" className="scroll-mt-36 bg-paper py-24 sm:py-32">
          <Stagger className="container-x grid gap-6 md:grid-cols-2">
            {[
              { t: "Vision", v: a.vision, I: Eye },
              { t: "Mission", v: a.mission, I: Compass },
            ]
              .filter((x) => x.v)
              .map(({ t, v, I }) => (
                <StaggerItem key={t} className="group relative overflow-hidden bg-white p-10 shadow-[0_1px_0_rgb(16_42_67/0.06)] transition-shadow duration-500 hover:shadow-lift sm:p-14 rounded-2xl">
                  <span className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-700 group-hover:scale-x-100" />
                  <I className="text-gold" size={34} strokeWidth={1.2} />
                  <p className="eyebrow mt-8">{t}</p>
                  <p className="mt-5 whitespace-pre-line font-quote text-2xl leading-relaxed text-ink">{v}</p>
                </StaggerItem>
              ))}
          </Stagger>
        </section>
      )}

      {objectives.length > 0 && (
        <section id="objectives" className="scroll-mt-36 py-24 sm:py-32">
          <div className="container-x">
            <SectionHeading eyebrow="Objectives" title="What the association sets out to do" />
            <Stagger className="mt-14 grid gap-x-10 md:grid-cols-2">
              {objectives.map((o, i) => (
                <StaggerItem key={i} className="flex gap-6 border-b border-line py-6">
                  <span className="font-serif text-3xl text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <p className="pt-1.5 text-[17px] leading-relaxed text-ink">{o}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      <section className="grid-lines relative overflow-hidden bg-navy py-24 text-white sm:py-32">
        <div className="container-x text-center">
          <Reveal>
            <p className="eyebrow eyebrow-light mb-6 justify-center">Our Community</p>
            <h2 className="text-4xl text-white sm:text-6xl">
              One Legacy. <em>Generations Connected.</em>
            </h2>
            <p className="mx-auto mt-8 max-w-3xl font-serif text-xl italic leading-relaxed text-white/75 sm:text-2xl">
              “From the foundations of DMET to the evolving maritime industry, our alumni community represents a continuing connection built on shared experiences, knowledge and
              professional relationships.”
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/membership#apply" className="btn btn-gold">
                Become a Member <ArrowRight size={14} />
              </Link>
              <Link href="/committee" className="btn btn-ghost-light">
                Executive Committee
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="institution" className="scroll-mt-36 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading eyebrow="Our Institution" title="Relationship with DMET, MERI and IMU Kolkata" />
          <Stagger className="mt-14 grid gap-px bg-line md:grid-cols-3">
            {[
              ["1949", "DMET", "Directorate of Marine Engineering Training begins operating — 10 August 1949"],
              ["1995", "MERI", "The Kolkata institute becomes MERI"],
              ["2008", "IMU Kolkata", "Part of Indian Maritime University — today the IMU Kolkata Campus"],
            ].map(([y, t, d]) => (
              <StaggerItem key={y} className="group bg-white p-10 transition-colors duration-500 hover:bg-navy rounded-2xl">
                <p className="font-serif text-5xl text-gold">{y}</p>
                <p className="mt-6 font-serif text-2xl text-navy transition-colors group-hover:text-white">{t}</p>
                <p className="mt-3 text-[15px] leading-relaxed transition-colors group-hover:text-white/70">{d}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-14 grid gap-10 lg:grid-cols-2">
            <div className="space-y-4 text-[17px] leading-relaxed">
              <p>AEC-DMET represents the community of ex-cadets associated with DMET Kolkata, and is based in Kolkata.</p>
              <p>
                The institute itself began operating as the Directorate of Marine Engineering Training on 10 August 1949. The Kolkata institute became MERI in 1995 and is now
                associated with Indian Maritime University (IMU), Kolkata Campus.
              </p>
              <p>
                Every year, <strong className="font-semibold text-navy">{s.general.dmetDay}</strong> is celebrated as DMET Day.
              </p>
              <Link href="/history" className="link-arrow pt-2">
                Explore the History of DMET <ArrowRight size={14} />
              </Link>
            </div>
            <div>
              <p className="eyebrow mb-6">What We Do</p>
              {EVENT_CATEGORIES.map((c, i) => (
                <Link key={c.slug} href={`/events?category=${c.slug}`} className="group flex items-baseline gap-4 border-b border-line py-3.5 hover:border-gold">
                  <span className="font-serif text-sm text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-serif text-lg text-navy transition-transform duration-300 group-hover:translate-x-1.5">{c.label}</span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <CTA />
    </>
  );
}
