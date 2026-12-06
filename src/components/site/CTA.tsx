import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Motion";
import { Marquee, Particles } from "./Ambient";

export function CTA() {
  return (
    <section className="grid-lines relative overflow-hidden text-white">
      <Particles />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-[110px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[760px] -translate-x-1/2 -translate-y-1/2" aria-hidden>
        <div className="absolute inset-0 rounded-full border border-white/[0.05]" />
        <div className="absolute inset-[14%] animate-[spin_80s_linear_infinite] rounded-full border border-dashed border-gold/15" />
        <div className="absolute inset-[30%] animate-[spinrev_60s_linear_infinite] rounded-full border border-dashed border-white/[0.07]" />
      </div>
      <div className="container-x relative py-28 text-center sm:py-36">
        <Reveal className="flex flex-col items-center">
          <p className="eyebrow eyebrow-light mb-7">Membership</p>
          <h2 className="mx-auto max-w-4xl text-[42px] leading-[1.02] text-white sm:text-7xl">
            Stay connected
            <br />
            <em>to your roots.</em>
          </h2>
          <p className="mx-auto mt-7 max-w-xl text-lg text-white/65">
            Be part of a community that celebrates the heritage, achievements and enduring connections of DMET ex-cadets.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/membership#apply" className="btn btn-gold">
              Become a member <ArrowRight size={15} />
            </Link>
            <Link href="/contact" className="btn btn-ghost-light">
              Contact the association
            </Link>
          </div>
        </Reveal>
      </div>
      <Marquee words={["Connect", "Support", "Advance", "Celebrate", "AEC-DMET", "One legacy", "One fraternity"]} />
    </section>
  );
}
