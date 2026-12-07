import Link from "next/link";
import { Markdown } from "@/components/site/Markdown";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { CurtainReveal, Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { getSettings } from "@/lib/settings";
import { prisma } from "@/lib/db";
import { inr, parseLines, sum } from "@/lib/finance";
import { Counter } from "@/components/site/Counter";
import { q } from "@/lib/queries";
import { img } from "@/lib/img";

export const metadata: Metadata = { title: "Cadet Support", description: "Strengthening the relationship between experienced alumni and future maritime professionals." };

export default async function CadetPage() {
  const [s, programs, fy] = await Promise.all([
    getSettings(),
    q.cadet(),
    prisma.financialYear.findFirst({ where: { published: true }, orderBy: [{ order: "asc" }, { periodEnd: "desc" }] }).catch(() => null),
  ]);
  const studentLines = fy ? parseLines(fy.expenditure).filter((l) => l.category === "students") : [];
  const studentTotal = sum(studentLines);
  const c = s.cadet;
  const images = programs.filter((p) => p.image);

  return (
    <>
      <PageHero
        eyebrow="Cadet Support"
        title="Supporting the Next Generation"
        subtitle="Strengthening the relationship between experienced alumni and future maritime professionals."
        crumbs={[{ label: "Cadet Support" }]}
        art="/art/chart.svg"
      />
      <section className="overflow-hidden py-24 sm:py-32">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          <div>
            <SectionHeading eyebrow="Alumni and Cadets" title="Experience, passed on" />
            <Reveal delay={0.1} className="mt-8 space-y-5 text-[17px] leading-relaxed">
              <p className="text-xl text-ink">{c.intro}</p>
              <Markdown source={c.details} />
            </Reveal>
          </div>
          <CurtainReveal className="aspect-[4/3] shadow-lift rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img(c.image, 1200) || "/art/vessel-profile.svg"} alt={c.image ? "Mentorship session" : ""} className="h-full w-full object-cover" />
          </CurtainReveal>
        </div>
      </section>

      <section className="grid-lines bg-navy py-24 text-white sm:py-32">
        <div className="container-x">
          <SectionHeading
            light
            eyebrow="Areas of Engagement"
            title="How alumni can support future maritime professionals"
            description="Programme details are published here as they are confirmed by the association."
          />
          <Stagger className="mt-14 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((p, i) => (
              <StaggerItem key={p.id} className="spotlight group relative h-full overflow-hidden rounded-2xl bg-navy p-8 transition-colors duration-500 hover:bg-navy-soft sm:p-10">
                <span className="absolute left-0 top-0 h-full w-0.5 origin-top scale-y-0 bg-gold transition-transform duration-700 group-hover:scale-y-100" />
                <p className="font-serif text-3xl text-gold">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 text-2xl text-white">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-white/70">{p.description}</p>
                {p.status && <p className="mt-6 inline-block border border-white/20 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-white/60 uppercase">{p.status}</p>}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {fy && studentTotal > 0 && (
        <section className="py-24 sm:py-28">
          <div className="container-x grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading eyebrow={`Funded by alumni · FY ${fy.label}`} title="Where alumni support went" />
              <Reveal delay={0.1}>
                <p className="mt-6 text-lg leading-relaxed">
                  In the audited accounts for FY {fy.label}, <strong className="font-semibold text-navy">{inr(studentTotal)}</strong> went directly to cadet prizes,
                  competitions and student events.
                </p>
                <Link href="/finance" className="btn btn-navy mt-8">
                  See the audited accounts <ArrowRight size={14} />
                </Link>
              </Reveal>
            </div>
            <Stagger className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {studentLines.map((l) => (
                <StaggerItem key={l.label} className="border border-line bg-paper p-6 rounded-2xl">
                  <p className="font-serif text-3xl text-navy">
                    <Counter value={inr(l.amount)} />
                  </p>
                  <p className="mt-2 text-[15px] text-ink">{l.label}</p>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      {images.length > 0 && (
        <section className="py-6">
          <Stagger className="grid gap-2 px-2 sm:grid-cols-3">
            {images.slice(0, 3).map((p) => (
              <StaggerItem key={p.id} className="img-zoom aspect-[4/3] overflow-hidden rounded-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(p.image, 828)} alt={p.title} loading="lazy" className="h-full w-full object-cover" />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}

      <section className="py-24 sm:py-32">
        <div className="container-x">
          <Reveal className="relative overflow-hidden bg-paper p-10 text-center sm:p-16 rounded-2xl">
            <p className="eyebrow mb-6 justify-center">Get Involved</p>
            <h2 className="mx-auto max-w-2xl text-4xl sm:text-5xl">Would you like to support present cadets?</h2>
            <p className="mx-auto mt-6 max-w-xl text-lg">Ex-cadets interested in mentoring, guidance or knowledge-sharing are welcome to contact the association.</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/contact" className="btn btn-navy">
                Contact the Association <ArrowRight size={14} />
              </Link>
              <Link href="/membership#apply" className="btn btn-ghost">
                Become a Member
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
