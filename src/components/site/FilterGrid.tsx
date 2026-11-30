"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { EmptyState } from "./EmptyState";
import { EventCard, NewsCard, type EventView, type NewsView } from "./Cards";

type Cat = { slug: string; label: string };

function Tabs({ cats, counts, active, onChange, total }: { cats: Cat[]; counts: Record<string, number>; active: string; onChange: (s: string) => void; total: number }) {
  return (
    <LayoutGroup id="filters">
      <div role="tablist" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ slug: "all", label: "All" }, ...cats].map((c) => {
          const on = active === c.slug;
          return (
            <button
              key={c.slug}
              role="tab"
              aria-selected={on}
              onClick={() => onChange(c.slug)}
              className={cn(
                "relative flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13px] transition-colors",
                on ? "border-navy text-white" : "border-line text-body hover:border-navy/40",
              )}
            >
              {on && <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-navy" transition={{ type: "spring", stiffness: 400, damping: 35 }} />}
              <span className="relative">{c.label}</span>
              <span className={cn("relative text-[11px]", on ? "text-gold" : "text-muted")}>{c.slug === "all" ? total : (counts[c.slug] ?? 0)}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

function useFilter<T extends { category: string }>(items: T[], initial: string) {
  const [active, setActive] = useState(initial);
  const counts = useMemo(() => items.reduce<Record<string, number>>((a, e) => ((a[e.category] = (a[e.category] ?? 0) + 1), a), {}), [items]);
  const shown = active === "all" ? items : items.filter((e) => e.category === active);
  const change = (s: string) => {
    setActive(s);
    const u = new URL(window.location.href);
    if (s === "all") u.searchParams.delete("category");
    else u.searchParams.set("category", s);
    window.history.replaceState(null, "", u);
  };
  return { active, counts, shown, change };
}

export function EventFilterGrid({ items, cats, initial = "all" }: { items: EventView[]; cats: Cat[]; initial?: string }) {
  const { active, counts, shown, change } = useFilter(items, initial);
  return (
    <div>
      <Tabs cats={cats} counts={counts} active={active} onChange={change} total={items.length} />
      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "event" : "events"} shown
      </p>
      <motion.div layout className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((e, i) => (
            <motion.div
              key={e.id}
              layout
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(i, 6) * 0.04 }}
            >
              <EventCard e={e} i={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {!shown.length && (
        <EmptyState
          className="mt-4"
          title={items.length ? "No events in this category yet" : "Events will appear here soon"}
          text="Events will appear here as they are published by the association."
        />
      )}
    </div>
  );
}

export function NewsFilterGrid({ items, cats, initial = "all" }: { items: NewsView[]; cats: Cat[]; initial?: string }) {
  const { active, counts, shown, change } = useFilter(items, initial);
  const [first, ...rest] = shown;
  return (
    <div>
      <Tabs cats={cats} counts={counts} active={active} onChange={change} total={items.length} />
      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}>
          {first ? (
            <>
              <div className="mt-10 border-b border-line pb-14">
                <NewsCard n={first} featured />
              </div>
              {rest.length > 0 && (
                <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((n, i) => (
                    <NewsCard key={n.id} n={n} i={i + 1} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <EmptyState className="mt-10" title="Nothing published in this category yet" text="News and announcements will appear here as they are published." />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
