import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { img as optimise } from "@/lib/img";
import { Reveal } from "./Motion";
import { Particles } from "./Ambient";

export function PageHero({
  eyebrow,
  title,
  subtitle,
  crumbs,
  art = "/art/vessel-profile.svg",
  image,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  crumbs: { href?: string; label: string }[];
  art?: string;
  image?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="grid-lines relative overflow-hidden pb-20 pt-36 text-white sm:pb-24 sm:pt-44">
      {image ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={optimise(image, 1920)} alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/40" />
        </>
      ) : (
        <>
          {/* concentric rings + line-art, drifting */}
          <div className="pointer-events-none absolute -right-32 top-1/2 hidden aspect-square w-[640px] -translate-y-1/2 md:block" aria-hidden>
            <div className="absolute inset-0 rounded-full border border-white/[0.06]" />
            <div className="absolute inset-[12%] animate-[spin_90s_linear_infinite] rounded-full border border-dashed border-gold/20" />
            <div className="absolute inset-[26%] animate-[spinrev_70s_linear_infinite] rounded-full border border-dashed border-white/10" />
            <div className="absolute inset-[12%] animate-[spin_45s_linear_infinite]">
              <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-glow shadow-[0_0_12px_3px_rgb(94_234_212/0.7)]" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={art} alt="" className="absolute inset-[30%] h-[40%] w-[40%] animate-float object-contain opacity-50" />
          </div>
        </>
      )}
      <Particles />
      <div className="container-x relative">
        <Reveal y={10}>
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-[12px] font-medium text-white/50">
            <Link href="/" className="hover:text-gold-bright">
              Home
            </Link>
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-2">
                <ChevronRight size={12} />
                {c.href ? (
                  <Link href={c.href} className="hover:text-gold-bright">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-white/85">{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="eyebrow eyebrow-light mb-6">{eyebrow}</p>
          <h1 className="max-w-3xl text-5xl leading-[1.02] text-white sm:text-6xl lg:text-7xl">{title}</h1>
        </Reveal>
        {subtitle && (
          <Reveal delay={0.18}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/65">{subtitle}</p>
          </Reveal>
        )}
        {children && <Reveal delay={0.26}>{children}</Reveal>}
      </div>
    </section>
  );
}
