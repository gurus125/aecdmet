import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Download } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal } from "@/components/site/Motion";
import { Timeline } from "@/components/site/Timeline";
import { Gallery } from "@/components/site/Gallery";
import { archiveKindLabel } from "@/lib/categories";
import { getSettings } from "@/lib/settings";
import { q } from "@/lib/queries";
import { paragraphs } from "@/lib/utils";

export const metadata: Metadata = { title: "History of DMET", description: "From 10 August 1949 to the IMU Kolkata Campus." };

export default async function HistoryPage() {
  const [s, milestones, archive] = await Promise.all([getSettings(), q.milestones(), q.archive()]);
  const hs = s.history;
  const archiveWithImages = archive.filter((a) => a.image);

  return (
    <>
      <PageHero
        eyebrow="History of DMET"
        title="The Legacy of DMET"
        subtitle="From 10 August 1949 to the IMU Kolkata Campus — the institutional story that unites generations of ex-cadets."
        crumbs={[{ href: "/about", label: "About Us" }, { label: "History of DMET" }]}
        image={hs.heroImage}
      />

      <section className="py-24 sm:py-32">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-8">An Institutional Story</p>
            <div className="prose-aec text-[18px] text-ink">
              {paragraphs(hs.narrative).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {paragraphs(hs.extended).map((p, i) => (
                <p key={`e${i}`} className="text-body">
                  {p}
                </p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-4 lg:col-start-9">
            <div className="relative overflow-hidden bg-navy p-10 text-white shadow-lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/gauge.svg" alt="" aria-hidden className="absolute -bottom-16 -right-16 w-64 animate-[spin_90s_linear_infinite] opacity-25" />
              <p className="eyebrow eyebrow-light">DMET Day</p>
              <p className="mt-6 font-serif text-4xl text-gold xl:text-5xl">{s.general.dmetDay}</p>
              <div className="divider-diamond">
                <span className="block h-1.5 w-1.5 rotate-45 bg-gold" />
              </div>
              <p className="relative mt-6 text-white/75">{s.general.dmetDay} is celebrated as DMET Day.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-paper py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading center eyebrow="Milestones" title={<>Decades of Maritime<br />Engineering Excellence</>} className="mb-20" />
          <Timeline
            detailed
            items={milestones.map((m) => ({ id: m.id, year: m.year, title: m.title, summary: m.summary, description: m.description, image: m.image }))}
          />
        </div>
      </section>

      {archive.length > 0 && (
        <section className="py-24 sm:py-32">
          <div className="container-x">
            <SectionHeading
              eyebrow="From the Archive"
              title={<>Documents, photographs<br />and clippings</>}
              description="Archival material from the history of DMET Kolkata, published with the association's approval."
            />
            {archiveWithImages.length > 0 && (
              <Gallery
                className="mt-14"
                items={archiveWithImages.map((a) => ({
                  id: a.id,
                  type: "image",
                  url: a.image,
                  caption: [a.title, a.year, a.caption].filter(Boolean).join(" · "),
                }))}
              />
            )}
            <div className="mt-10 grid gap-x-10 md:grid-cols-2">
              {archive.map((a) => (
                <Reveal key={a.id} className="flex items-start justify-between gap-6 border-b border-line py-5">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-ink uppercase">
                      {archiveKindLabel(a.kind)} {a.year && `· ${a.year}`}
                    </p>
                    <p className="mt-1 font-serif text-xl text-navy">{a.title}</p>
                    {a.caption && <p className="mt-1 text-sm">{a.caption}</p>}
                  </div>
                  {a.file && (
                    <a href={a.file} target="_blank" rel="noopener" className="link-arrow shrink-0">
                      <Download size={14} /> PDF
                    </a>
                  )}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-mist py-20">
        <div className="container-x flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <Reveal>
            <p className="eyebrow mb-4">The Association Today</p>
            <p className="max-w-xl font-serif text-3xl leading-snug text-navy">The ex-cadets of DMET Kolkata continue the legacy — together.</p>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-wrap gap-4">
            <Link href="/about" className="btn btn-navy">
              About AEC-DMET <ArrowRight size={14} />
            </Link>
            <Link href="/membership#apply" className="btn btn-ghost">
              Become a Member
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
