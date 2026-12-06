"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { PILLARS } from "@/lib/pillars";

/**
 * Glowing orbital diagram: a pulsing core with the pillars travelling on a ring,
 * dashed outer rings turning slowly and small glow dots drifting.
 */
export function Orbit({ className, core = "AEC·DMET", sub = "One fraternity" }: { className?: string; core?: string; sub?: string }) {
  const reduce = useReducedMotion();
  const R = 41; // ring radius, % of box
  return (
    <div className={cn("relative aspect-square w-full select-none", className)} aria-hidden>
      {/* rings */}
      <div className="absolute inset-[4%] rounded-full border border-white/[0.07]" />
      <div className="absolute inset-[9%] animate-[spin_80s_linear_infinite] rounded-full border border-dashed border-gold/20" />
      <div className="absolute inset-[22%] animate-[spinrev_60s_linear_infinite] rounded-full border border-dashed border-white/10" />
      <div className="absolute inset-[34%] rounded-full border border-white/[0.06]" />
      {/* glow dots on rings */}
      <div className="absolute inset-[9%] animate-[spin_40s_linear_infinite]">
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-glow shadow-[0_0_12px_3px_rgb(94_234_212/0.7)]" />
        <span className="absolute bottom-[14%] right-[6%] h-1.5 w-1.5 rounded-full bg-glow shadow-[0_0_10px_2px_rgb(94_234_212/0.6)]" />
      </div>
      <div className="absolute inset-[22%] animate-[spinrev_30s_linear_infinite]">
        <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-gold-bright shadow-[0_0_10px_3px_rgb(243_216_146/0.7)]" />
      </div>
      {/* core */}
      <div className="absolute left-1/2 top-1/2 flex h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2 animate-pulse-glow flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#f3d892,#d4a94f_45%,#8a6420)] text-navy-ink">
        <span className="text-[clamp(7px,1.1vw,10px)] font-semibold tracking-[0.25em] uppercase opacity-70">The</span>
        <span className="text-[clamp(13px,2.2vw,22px)] font-extrabold tracking-tight">{core}</span>
        <span className="text-[clamp(6px,0.9vw,9px)] font-semibold tracking-[0.2em] uppercase opacity-70">{sub}</span>
      </div>
      {/* pillars travelling round the ring (counter-rotated so labels stay upright) */}
      <motion.div className="absolute inset-0" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 70, ease: "linear", repeat: Infinity }}>
        {PILLARS.map((p, i) => {
          const a = (i / PILLARS.length) * 2 * Math.PI - Math.PI / 2;
          return (
            <div key={p.key} className="absolute" style={{ left: `${50 + R * Math.cos(a)}%`, top: `${50 + R * Math.sin(a)}%`, transform: "translate(-50%,-50%)" }}>
              <motion.div
                animate={reduce ? undefined : { rotate: -360 }}
                transition={{ duration: 70, ease: "linear", repeat: Infinity }}
                className="flex flex-col items-center gap-1.5"
              >
                <span className="flex h-[clamp(36px,5vw,54px)] w-[clamp(36px,5vw,54px)] items-center justify-center rounded-full border border-gold/40 bg-navy-deep/90 text-gold-bright shadow-[0_0_24px_-4px_rgb(212_169_79/0.6)] backdrop-blur">
                  <p.I className="h-[42%] w-[42%]" strokeWidth={1.8} />
                </span>
                <span className="rounded-full border border-white/10 bg-navy-deep/80 px-2 py-0.5 text-[clamp(8px,0.9vw,10px)] font-semibold tracking-[0.14em] text-white/80 uppercase">
                  {p.label}
                </span>
              </motion.div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
