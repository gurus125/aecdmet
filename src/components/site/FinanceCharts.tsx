"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const pct = (n: number, t: number) => {
  const p = (n / t) * 100;
  if (p >= 1) return `${Math.round(p)}%`;
  return p < 0.1 ? "<0.1%" : `${p.toFixed(1)}%`;
};

/** Single-series horizontal bars (magnitude), sorted, with direct value labels. */
export function IncomeBars({ rows }: { rows: { label: string; amount: number; group: string }[] }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...rows.map((r) => r.amount));
  const total = rows.reduce((a, r) => a + r.amount, 0);
  return (
    <ul className="viz-root space-y-4" aria-label="Income by source">
      {rows.map((r, i) => (
        <li key={r.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="group">
          <div className="mb-1.5 flex items-baseline justify-between gap-4 text-[14px]">
            <span className="text-ink">
              {r.label} <span className="text-xs text-muted">· {r.group}</span>
            </span>
            <span className="shrink-0 tabular-nums text-ink">
              {inr(r.amount)} <span className="text-xs text-muted">{pct(r.amount, total)}</span>
            </span>
          </div>
          <div className="h-2.5 w-full bg-mist">
            <motion.div
              className={cn("h-full rounded-r-[4px] transition-opacity", hover !== null && hover !== i && "opacity-40")}
              style={{ background: "var(--series-1)", minWidth: 2 }}
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${(r.amount / max) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease: EASE, delay: i * 0.06 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Part-to-whole: one stacked bar (2px gaps) + legend with values; hover a segment or legend row for detail. */
export function SpendBar({ cats, total }: { cats: { key: string; label: string; color: string; amount: number }[]; total: number }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<string | null>(null);
  const shown = cats.filter((c) => c.amount > 0);
  const active = shown.find((c) => c.key === hover);
  return (
    <div className="viz-root">
      <div className="relative">
        <div className="flex h-12 w-full gap-[2px] overflow-hidden rounded-[4px] bg-white" role="img" aria-label={shown.map((c) => `${c.label} ${inr(c.amount)}`).join(", ")}>
          {shown.map((c, i) => (
            <motion.button
              type="button"
              key={c.key}
              aria-label={`${c.label}: ${inr(c.amount)}, ${pct(c.amount, total)}`}
              onMouseEnter={() => setHover(c.key)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(c.key)}
              onBlur={() => setHover(null)}
              className={cn("h-full transition-opacity", hover && hover !== c.key && "opacity-35")}
              style={{ background: c.color }}
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${(c.amount / total) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: EASE, delay: 0.1 + i * 0.12 }}
            />
          ))}
        </div>
        <div className="pointer-events-none mt-3 h-6 text-sm text-ink" aria-live="polite">
          {active ? (
            <span>
              <strong className="font-semibold">{active.label}</strong> — {inr(active.amount)} ({pct(active.amount, total)} of spending)
            </span>
          ) : (
            <span className="text-muted">Hover or tap a segment for detail.</span>
          )}
        </div>
      </div>
      <ul className="mt-4 grid gap-2">
        {shown.map((c) => (
          <li
            key={c.key}
            onMouseEnter={() => setHover(c.key)}
            onMouseLeave={() => setHover(null)}
            className={cn("flex items-center gap-3 border border-line bg-white px-4 py-3 transition-opacity", hover && hover !== c.key && "opacity-50")}
          >
            <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: c.color }} aria-hidden />
            <span className="flex-1 text-[14px] text-ink">{c.label}</span>
            <span className="tabular-nums text-[14px] text-ink">{inr(c.amount)}</span>
            <span className="w-10 text-right text-xs tabular-nums text-muted">{pct(c.amount, total)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
