import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { MembershipForm } from "@/components/site/Forms";
import { Faq } from "@/components/site/Faq";
import { SectionNav } from "@/components/site/SectionNav";
import { getSettings } from "@/lib/settings";
import { q } from "@/lib/queries";
import { lines } from "@/lib/utils";

export const metadata: Metadata = { title: "Membership", description: "Join the Association of Ex-Cadets of DMET Kolkata." };

const WHY = [
  ["I", "Stay connected to your roots", "Be part of a community that celebrates the heritage, achievements and enduring connections of DMET ex-cadets."],
  ["II", "Generations, one network", "Strengthen connections with former cadets across batches and across the maritime industry."],
  ["III", "Carry the legacy forward", "Take part in the association's work with the continuing maritime engineering community."],
];

function Pending({ text }: { text: string }) {
  return <p className="mt-8 border-l-2 border-gold/50 bg-white px-5 py-4 text-[15px] text-muted">{text}</p>;
}

export default async function MembershipPage() {
  const [s, cats, faqs] = await Promise.all([getSettings(), q.categories(), q.faqs()]);
  const m = s.membership;
  const eligibility = lines(m.eligibility);
  const benefits = lines(m.benefits);
  const steps = lines(m.process);
  const open = m.applicationsOpen === "true";

  return (
    <>
      <PageHero
        eyebrow="Membership"
        title={<>Stay Connected<br />to Your Roots</>}
        subtitle="Be part of a community that celebrates the heritage, achievements and enduring connections of DMET ex-cadets."
        crumbs={[{ label: "Membership" }]}
        art="/art/propeller.svg"
        image={m.heroImage}
      >
        <Link href="#apply" className="btn btn-gold mt-10">
          Apply for Membership <ArrowRight size={14} />
        </Link>
      </PageHero>
      <SectionNav
        items={[
          { id: "why-join", label: "Why join" },
          { id: "eligibility", label: "Eligibility & fees" },
          { id: "benefits", label: "Benefits & steps" },
          ...(faqs.length ? [{ id: "faq", label: "FAQ" }] : []),
          { id: "apply", label: "Apply" },
        ]}
      />

      <section id="why-join" className="scroll-mt-36 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading eyebrow="Why Join AEC-DMET?" title={<>A lifelong association with<br />your institution and its people</>} />
          <Stagger className="mt-14 grid border-y border-line md:grid-cols-3">
            {WHY.map(([n, t, d]) => (
              <StaggerItem key={n} className="spotlight group rounded-2xl border-line px-0 py-10 transition-colors duration-500 hover:bg-paper md:rounded-none md:border-r md:px-8 md:last:border-r-0">
                <p className="font-serif text-4xl italic text-gold transition-transform duration-500 group-hover:-translate-y-1">{n}</p>
                <h3 className="mt-6 text-2xl">{t}</h3>
                <p className="mt-3 leading-relaxed">{d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="eligibility" className="scroll-mt-36 bg-paper py-24 sm:py-32">
        <div className="container-x grid gap-20 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Eligibility" title={<>Who can become<br />a member</>} />
            {eligibility.length ? (
              <Stagger className="mt-10 space-y-4">
                {eligibility.map((x, i) => (
                  <StaggerItem key={i} className="flex gap-4 text-[17px] text-ink">
                    <Check className="mt-1 shrink-0 text-gold" size={18} />
                    {x}
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <Pending text="Eligibility criteria will be published here once confirmed by the association." />
            )}
          </div>
          <div>
            <SectionHeading eyebrow="Membership Categories" title="Categories & fees" />
            {cats.length ? (
              <Stagger className="mt-10 space-y-4">
                {cats.map((c) => (
                  <StaggerItem key={c.id} className="group flex items-start justify-between gap-6 border border-line bg-white p-6 transition-all duration-500 hover:border-gold hover:shadow-lift rounded-2xl">
                    <div>
                      <p className="font-serif text-xl text-navy">{c.name}</p>
                      {c.description && <p className="mt-1.5 text-[15px]">{c.description}</p>}
                    </div>
                    {c.fee && <p className="shrink-0 font-serif text-xl text-gold-ink">{c.fee}</p>}
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <Pending text="Membership categories and approved fees will be listed here once confirmed." />
            )}
          </div>
        </div>
      </section>

      <section id="benefits" className="scroll-mt-36 py-24 sm:py-32">
        <div className="container-x grid gap-20 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Membership Benefits" title={<>What membership<br />offers</>} />
            {benefits.length ? (
              <Stagger className="mt-10 space-y-4">
                {benefits.map((x, i) => (
                  <StaggerItem key={i} className="flex gap-4 border-b border-line pb-4 text-[17px] text-ink">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                    {x}
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <Pending text="Confirmed membership benefits will be published here." />
            )}
          </div>
          <div>
            <SectionHeading eyebrow="Application Process" title="How to apply" />
            {steps.length ? (
              <Stagger className="relative mt-10">
                <div className="absolute bottom-4 left-[19px] top-4 w-px bg-gold/30" />
                {steps.map((x, i) => (
                  <StaggerItem key={i} className="relative flex gap-6 pb-8">
                    <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold bg-white font-serif text-gold-ink">{i + 1}</span>
                    <p className="pt-2 text-[17px] text-ink">{x}</p>
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <Pending text="Submit the online application below. The association reviews every application and will contact you by email." />
            )}
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section id="faq" className="scroll-mt-36 bg-mist py-24 sm:py-32">
          <div className="container-x grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeading eyebrow="FAQ" title={<>Frequently<br />asked questions</>} />
            </div>
            <Reveal className="lg:col-span-8">
              <Faq items={faqs.map((f) => ({ q: f.question, a: f.answer }))} />
            </Reveal>
          </div>
        </section>
      )}

      <section id="apply" className="scroll-mt-36 py-24 sm:py-32">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Apply" title={<>Membership<br />application</>} />
            <Reveal delay={0.1}>
              <p className="mt-8 leading-relaxed">Every application is reviewed by the association. Submitting the form does not by itself confirm membership.</p>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="lg:col-span-8">
            <div className="border border-line bg-paper p-6 sm:p-10 rounded-2xl">
              {open ? (
                <MembershipForm categories={cats.map((c) => c.name)} />
              ) : (
                <div className="py-10 text-center">
                  <p className="font-serif text-2xl text-navy">Online applications are currently closed</p>
                  <p className="mt-3">
                    Please{" "}
                    <Link href="/contact" className="text-navy underline underline-offset-4">
                      contact the association
                    </Link>{" "}
                    for membership enquiries.
                  </p>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
