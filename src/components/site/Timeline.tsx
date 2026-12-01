"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";
import { img } from "@/lib/img";

export type MilestoneView = { id: string; year: string; title: string; summary: string; description?: string; image?: string };

const EASE = [0.22, 1, 0.36, 1] as const;
const FALLBACKS = ["/art/document.svg", "/art/chart.svg", "/art/vessel-profile.svg", "/art/gauge.svg", "/art/body-plan.svg"];

/** Vertical timeline whose gold spine draws itself as you scroll. */
export function Timeline({ items, detailed }: { items: MilestoneView[]; detailed?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });

  return (
    <div ref={ref} className="relative">
      <div className="absolute bottom-0 left-4 top-0 w-px bg-gold/25 md:left-1/2" />
      <motion.div style={{ scaleY: reduce ? 1 : scaleY }} className="absolute bottom-0 left-4 top-0 w-px origin-top bg-gold md:left-1/2" />
      <ol className="space-y-16 md:space-y-24">
        {items.map((m, i) => {
          const left = i % 2 === 0;
          return (
            <li key={m.id} className="relative grid gap-8 pl-12 md:grid-cols-2 md:gap-20 md:pl-0">
              <motion.span
                className="absolute left-4 top-2 z-10 block h-3.5 w-3.5 -translate-x-1/2 rotate-45 border border-gold bg-paper md:left-1/2"
                initial={reduce ? false : { scale: 0 }}
                whileInView={{ scale: 1, backgroundColor: "#C6A15B" }}
                viewport={{ once: true, margin: "-40% 0px -40% 0px" }}
                transition={{ duration: 0.5 }}
              />
              <motion.div
                className={cn(left ? "md:pr-4 md:text-right" : "md:order-2 md:pl-4")}
                initial={reduce ? false : { opacity: 0, x: left ? -40 : 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.9, ease: EASE }}
              >
                <p className="font-serif text-6xl leading-none text-gold/90 sm:text-7xl">{m.year}</p>
                <h3 className="mt-4 text-2xl sm:text-3xl">{m.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed">{m.summary}</p>
                {detailed && m.description && <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-body/85">{m.description}</p>}
              </motion.div>
              {detailed ? (
                <motion.div
                  className={cn("relative aspect-[3/2] overflow-hidden bg-navy shadow-lift", left ? "md:order-2" : "md:order-1")}
                  initial={reduce ? false : { opacity: 0, scale: 0.94 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img(m.image, 1080) || FALLBACKS[i % FALLBACKS.length]}
                    alt={m.image ? `${m.title} (${m.year})` : ""}
                    className="h-full w-full object-cover transition-transform duration-[1500ms] hover:scale-105"
                    loading="lazy"
                  />
                </motion.div>
              ) : (
                <div className={cn("hidden md:block", left ? "md:order-2" : "md:order-1")} />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
