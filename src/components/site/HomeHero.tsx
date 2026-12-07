"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import { img } from "@/lib/img";
import { videoEmbedUrl } from "@/lib/utils";
import { Orbit } from "./Orbit";
import { Particles } from "./Ambient";
import { RotatingWord } from "./RotatingWord";
import { DmetDayCountdown } from "./Countdown";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  eyebrow: string;
  title1: string;
  title2: string;
  subtitle: string;
  video?: string;
  image?: string;
  facts: { value: string; label: string }[];
  dmetDay?: string;
};

export function HomeHero({ eyebrow, title1, title2, subtitle, video, image, facts, dmetDay }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const orbitY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "25%"]);
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const embed = video ? videoEmbedUrl(video) : null;
  const since = new Date().getFullYear() - 1949;

  const fadeUp = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: EASE, delay },
  });

  return (
    <section ref={ref} className="grid-lines relative flex min-h-[100svh] flex-col overflow-hidden text-white">
      {/* Optional admin-set background video / photo, kept subtle under the night-sea treatment */}
      {(video || image) && (
        <div className="absolute inset-0">
          {video && !embed ? (
            <video className="h-full w-full object-cover" src={video} autoPlay muted loop playsInline poster={img(image, 1920) || undefined} />
          ) : embed ? (
            <iframe
              title="Background video"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
              src={`${embed}${embed.includes("?") ? "&" : "?"}autoplay=1&mute=1&loop=1&controls=0&playsinline=1&background=1`}
              allow="autoplay; encrypted-media"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img(image, 1920)} alt="" className="h-full w-full animate-kenburns object-cover" />
          )}
          {/* Video shown at full strength; dark fade only behind the headline (left) and at the bottom edge */}
          <div className="absolute inset-0 bg-gradient-to-r from-navy-ink/90 via-navy-ink/50 to-navy-ink/0" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-ink/80 via-transparent to-navy-ink/50" />
        </div>
      )}
      <Particles />
      <div className="pointer-events-none absolute -right-40 top-1/4 h-[620px] w-[620px] rounded-full bg-gold/10 blur-[120px]" />

      <div className="container-x relative z-10 grid flex-1 items-center gap-10 pb-12 pt-32 lg:grid-cols-[1.1fr_0.9fr] lg:pt-36">
        <motion.div style={{ y: textY, opacity: fade }}>
          <motion.div {...fadeUp(0.05)} className="flex flex-wrap items-center gap-3">
            <span className="eyebrow eyebrow-light">{eyebrow}</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 text-[11px] text-white/70">
              <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-navy-ink">Since 1949</span>
              {since} years of DMET legacy
            </span>
            {dmetDay && <DmetDayCountdown dayMonth={dmetDay} />}
          </motion.div>

          <h1 className="mt-8 text-[44px] leading-[0.98] text-white sm:text-[68px] lg:text-[80px]">
            <motion.span {...fadeUp(0.18)} className="block">
              {title1}
            </motion.span>
            <motion.span {...fadeUp(0.3)} className="block">
              <em>{title2}</em>
            </motion.span>
          </h1>

          <motion.p {...fadeUp(0.45)} className="mt-7 text-2xl font-semibold tracking-tight text-white/40 sm:text-3xl">
            Together, we <RotatingWord words={["connect.", "support.", "advance.", "celebrate."]} />
          </motion.p>

          <motion.p {...fadeUp(0.55)} className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/65">
            {subtitle}
          </motion.p>

          <motion.div {...fadeUp(0.65)} className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/membership#apply" className="btn btn-gold !py-3 !pl-5 !pr-3">
              <span className="flex flex-col items-start leading-tight">
                <span className="text-[9.5px] font-semibold tracking-[0.18em] uppercase opacity-70">Join the fraternity</span>
                <span className="text-[15px] font-bold">Become a Member</span>
              </span>
              <span className="ml-3 flex h-9 w-9 items-center justify-center rounded-lg bg-navy-ink/15">
                <ArrowRight size={16} />
              </span>
            </Link>
            <Link href="/history" className="btn btn-ghost-light !py-3.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
                <Compass size={14} />
              </span>
              Discover our legacy
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          style={{ y: orbitY }}
          initial={reduce ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.3 }}
          className="relative mx-auto w-full max-w-[520px]"
        >
          <Orbit />
        </motion.div>
      </div>

      {facts.length > 0 && (
        <div className="container-x relative z-10 pb-10">
          <div className="grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            {facts.map((f, i) => (
              <motion.div key={i} {...fadeUp(0.9 + i * 0.1)} className="flex items-center gap-3">
                <span className="h-8 w-px bg-gradient-to-b from-gold to-transparent" />
                <div>
                  <p className="text-lg font-bold tracking-tight text-white">{f.value}</p>
                  <p className="text-[10.5px] font-semibold tracking-[0.18em] text-white/45 uppercase">{f.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
