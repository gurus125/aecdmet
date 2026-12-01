"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { videoEmbedUrl } from "@/lib/utils";
import { img } from "@/lib/img";

const EASE = [0.22, 1, 0.36, 1] as const;

type Props = {
  eyebrow: string;
  title1: string;
  title2: string;
  subtitle: string;
  video?: string;
  image?: string;
  facts: { value: string; label: string }[];
};

/** Endless wave lines drawn as one long path, translated for a slow drift. */
function Waves({ y, opacity, speed, amp }: { y: number; opacity: number; speed: string; amp: number }) {
  const seg = Array.from({ length: 24 }, (_, i) => `q 50 ${i % 2 ? amp : -amp} 100 0`).join(" ");
  return (
    <svg className="absolute left-0 h-10 w-[200%]" style={{ top: `${y}%`, opacity }} viewBox="0 0 2400 40" preserveAspectRatio="none" aria-hidden>
      <g style={{ animation: `drift ${speed} linear infinite` }}>
        <path d={`M0 20 ${seg} ${seg}`} fill="none" stroke="#C6A15B" strokeWidth="0.8" />
      </g>
    </svg>
  );
}

export function HomeHero({ eyebrow, title1, title2, subtitle, video, image, facts }: Props) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "25%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "40%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const embed = video ? videoEmbedUrl(video) : null;

  const word = (text: string, base: number, italic?: boolean) =>
    text.split(" ").map((w, i) => (
      <span key={i} className="inline-block overflow-hidden pb-2 align-bottom">
        <motion.span
          className={`inline-block ${italic ? "italic" : ""}`}
          initial={reduce ? false : { y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: base + i * 0.08 }}
        >
          {w}&nbsp;
        </motion.span>
      </span>
    ));

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden bg-navy-ink text-white">
      {/* Background: video → photo → animated sea illustration */}
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        {video && !embed ? (
          <video className="h-full w-full object-cover" src={video} autoPlay muted loop playsInline poster={img(image, 1920) || undefined} />
        ) : embed ? (
          <iframe
            title="Background video"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
            src={`${embed}${embed.includes("?") ? "&" : "?"}autoplay=1&mute=1&loop=1&controls=0&playsinline=1&background=1`}
            allow="autoplay; encrypted-media"
          />
        ) : image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img(image, 1920)} alt="" className="h-full w-full animate-kenburns object-cover" />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/sea.svg" alt="" className="h-full w-full animate-kenburns object-cover" />
            <div className="absolute inset-0 overflow-hidden">
              <Waves y={64} opacity={0.18} speed="80s" amp={3} />
              <Waves y={70} opacity={0.12} speed="55s" amp={5} />
              <Waves y={78} opacity={0.08} speed="40s" amp={7} />
              <div className="absolute left-[60%] top-[55%] h-40 w-[40%] animate-shimmer rounded-full bg-gold/20 blur-3xl" />
            </div>
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-navy-ink/90 via-navy-ink/55 to-navy-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-ink via-transparent to-navy-ink/40" />
      </motion.div>

      <motion.div style={{ y: textY, opacity: fade }} className="container-x relative z-10 flex flex-1 flex-col justify-center pb-16 pt-36">
        <motion.p
          className="eyebrow eyebrow-light mb-8"
          initial={reduce ? false : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
        >
          {eyebrow}
        </motion.p>
        <h1 className="max-w-4xl text-[44px] leading-[1.02] text-white sm:text-7xl lg:text-[88px]">
          <span className="block">{word(title1, 0.25)}</span>
          <span className="block text-white/95">{word(title2, 0.55, true)}</span>
        </h1>
        <motion.p
          className="mt-8 max-w-xl text-lg leading-relaxed text-white/75"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.95 }}
        >
          {subtitle}
        </motion.p>
        <motion.div
          className="mt-10 flex flex-wrap gap-4"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 1.1 }}
        >
          <Link href="/history" className="btn btn-gold">
            Discover Our Legacy <ArrowRight size={14} />
          </Link>
          <Link href="/membership#apply" className="btn btn-ghost-light">
            Become a Member
          </Link>
        </motion.div>
      </motion.div>

      <div className="container-x relative z-10 pb-10">
        <div className="grid gap-6 border-t border-white/15 pt-8 sm:grid-cols-3">
          {facts.map((f, i) => (
            <motion.div
              key={i}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 1.3 + i * 0.12 }}
            >
              <p className="font-serif text-2xl text-white">{f.value}</p>
              <p className="mt-1.5 text-[11px] font-semibold tracking-[0.2em] text-white/55 uppercase">{f.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-8 right-8 z-10 hidden flex-col items-center gap-3 text-[10px] tracking-[0.3em] text-white/50 uppercase lg:flex">
        <span className="[writing-mode:vertical-rl]">Scroll</span>
        <span className="relative block h-10 w-px overflow-hidden bg-white/20">
          <span className="absolute left-0 top-0 block h-3 w-px animate-scroll-hint bg-gold" />
        </span>
      </div>
    </section>
  );
}
