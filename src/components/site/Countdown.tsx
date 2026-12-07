"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PartyPopper } from "lucide-react";

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** Days from today (India time) until the next "14 December"-style date; null if it can't be parsed. */
function daysUntil(dayMonth: string) {
  const m = dayMonth.trim().match(/^(\d{1,2})\s+([a-z]+)/i);
  if (!m) return null;
  const month = MONTHS.findIndex((x) => x.startsWith(m[2].toLowerCase().slice(0, 3)));
  if (month < 0) return null;
  const [y, mo, d] = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }).split("-").map(Number);
  const today = Date.UTC(y, mo - 1, d);
  let target = Date.UTC(y, month, Number(m[1]));
  if (target < today) target = Date.UTC(y + 1, month, Number(m[1]));
  return Math.round((target - today) / 86400000);
}

/** "DMET Day in 7 days" chip — shown in the 60 days before DMET Day (computed in the browser, so it is never stale). */
export function DmetDayCountdown({ dayMonth }: { dayMonth: string }) {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => setDays(daysUntil(dayMonth)), [dayMonth]);
  if (days === null || days > 60) return null;
  const text = days === 0 ? "Happy DMET Day!" : days === 1 ? "DMET Day is tomorrow" : `DMET Day in ${days} days`;
  return (
    <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
      <Link
        href="/events?category=dmet-day"
        className="group inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/15 py-1 pl-1.5 pr-3 text-[11px] font-semibold text-gold-bright backdrop-blur transition-colors hover:bg-gold/25"
      >
        <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-gold text-navy-ink">
          <span className="absolute inset-0 animate-ping rounded-full bg-gold/60 [animation-duration:2.2s]" />
          <PartyPopper size={11} className="relative" />
        </span>
        {text}
        <span className="text-white/50 transition-transform group-hover:translate-x-0.5">→</span>
      </Link>
    </motion.div>
  );
}
