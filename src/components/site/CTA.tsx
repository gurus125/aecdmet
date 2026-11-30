import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Motion";

export function CTA() {
  return (
    <section className="relative overflow-hidden bg-navy py-24 text-white sm:py-32">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/propeller.svg" alt="" aria-hidden className="pointer-events-none absolute -left-24 top-1/2 w-[560px] -translate-y-1/2 animate-[spin_120s_linear_infinite] opacity-40" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/body-plan.svg" alt="" aria-hidden className="pointer-events-none absolute -right-20 top-0 h-full opacity-30" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="container-x relative text-center">
        <Reveal>
          <p className="eyebrow eyebrow-light mb-6 justify-center">Membership</p>
          <h2 className="mx-auto max-w-3xl text-4xl leading-tight text-white sm:text-6xl">Stay Connected to Your Roots</h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">
            Be part of a community that celebrates the heritage, achievements and enduring connections of DMET ex-cadets.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/membership#apply" className="btn btn-gold">
              Become a Member <ArrowRight size={14} />
            </Link>
            <Link href="/contact" className="btn btn-ghost-light">
              Contact the Association
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
