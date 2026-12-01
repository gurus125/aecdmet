import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Reveal } from "./Motion";
import { img } from "@/lib/img";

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
    <section className="relative overflow-hidden bg-navy pb-20 pt-36 text-white sm:pb-24 sm:pt-44">
      {image ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img(image, 1920)} alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/40" />
        </>
      ) : (
        <>
          <div className="grid-lines absolute inset-0" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art} alt="" aria-hidden className="pointer-events-none absolute -right-20 top-10 h-[120%] max-w-none animate-bob opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-transparent" />
        </>
      )}
      <div className="container-x relative">
        <Reveal y={10}>
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-white/55 uppercase">
            <Link href="/" className="hover:text-gold">
              Home
            </Link>
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-2">
                <ChevronRight size={12} />
                {c.href ? (
                  <Link href={c.href} className="hover:text-gold">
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
          <h1 className="max-w-3xl text-5xl leading-[1.05] text-white sm:text-6xl lg:text-7xl">{title}</h1>
        </Reveal>
        {subtitle && (
          <Reveal delay={0.18}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">{subtitle}</p>
          </Reveal>
        )}
        {children && <Reveal delay={0.26}>{children}</Reveal>}
      </div>
    </section>
  );
}
