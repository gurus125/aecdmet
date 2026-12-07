import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Stagger, StaggerItem } from "@/components/site/Motion";
import { MemberCard } from "@/components/site/Cards";
import { EmptyState } from "@/components/site/EmptyState";
import { CTA } from "@/components/site/CTA";
import { q } from "@/lib/queries";

export const metadata: Metadata = { title: "Executive Committee", description: "The office-bearers and executive committee members of AEC-DMET." };

export default async function CommitteePage() {
  const all = await q.committee();
  const office = all.filter((m) => m.group === "office");
  const members = all.filter((m) => m.group !== "office");

  return (
    <>
      <PageHero
        eyebrow="Leadership"
        title="Executive Committee"
        subtitle="The office-bearers and executive committee members who lead the Association of Ex-Cadets of DMET Kolkata."
        crumbs={[{ label: "Executive Committee" }]}
        art="/art/gauge.svg"
      />
      <section className="bg-paper py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading eyebrow="Office-Bearers" title="Leadership of the Association" />
          {office.length ? (
            <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {office.map((m) => (
                <StaggerItem key={m.id}>
                  <MemberCard m={m} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <EmptyState className="mt-14" title="Office-bearers will be announced here" text="Names, photographs and short biographies are published once confirmed by the association." />
          )}
        </div>
      </section>
      {members.length > 0 && (
        <section className="py-24 sm:py-32">
          <div className="container-x">
            <SectionHeading eyebrow="Executive Committee" title="Committee Members" />
            <Stagger className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-5">
              {members.map((m) => (
                <StaggerItem key={m.id}>
                  <MemberCard m={m} compact />
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}
      <section className="bg-white pb-20">
        <div className="container-x">
          <Link href="/governance" className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-paper p-6 transition-colors hover:border-gold/50">
            <span>
              <span className="block text-lg font-bold text-ink">Governance & AGM</span>
              <span className="text-[15px]">How the association is governed — roles, the Annual General Meeting, minutes and elections.</span>
            </span>
            <ArrowRight size={18} className="text-gold-ink transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
      <CTA />
    </>
  );
}
