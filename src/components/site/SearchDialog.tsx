"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, CornerDownLeft, FileText, HelpCircle, Loader2, Newspaper, Search, UserRound, X } from "lucide-react";
import { SITE_PAGES } from "@/lib/sitePages";
import { cn } from "@/lib/utils";

type Result = { type: "page" | "event" | "blog" | "person" | "faq"; title: string; subtitle: string; href: string };

const GROUPS: { type: Result["type"]; label: string; I: typeof FileText }[] = [
  { type: "page", label: "Pages", I: FileText },
  { type: "event", label: "Events", I: CalendarDays },
  { type: "blog", label: "Blogs", I: Newspaper },
  { type: "person", label: "Committee", I: UserRound },
  { type: "faq", label: "FAQs", I: HelpCircle },
];

const QUICK: Result[] = ["/membership#apply", "/events", "/blogs", "/committee", "/finance", "/contact", "/members"].map((h) => {
  const p = SITE_PAGES.find((x) => x.href === h)!;
  return { type: "page", title: p.title, subtitle: p.desc, href: p.href };
});

function Highlight({ text, term }: { text: string; term: string }) {
  if (term.length < 2) return <>{text}</>;
  const i = text.toLowerCase().indexOf(term.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-gold-soft px-0.5 text-ink">{text.slice(i, i + term.length)}</mark>
      {text.slice(i + term.length)}
    </>
  );
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // Start every opening with an empty box. This is done while rendering (not in an
  // effect) so the reopened dialog never shows — or appends typing to — the last query.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTerm("");
      setResults([]);
      setLoading(false);
      setActive(0);
    }
  }
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  // Debounced search
  useEffect(() => {
    const q = term.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        const j = await r.json();
        setResults(j.results ?? []);
        setActive(0);
      } catch {
        /* aborted or offline */
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [term]);

  const showing = term.trim().length < 2 ? QUICK : results;
  // Flat order follows the visual grouping
  const ordered = useMemo(() => GROUPS.flatMap((g) => showing.filter((r) => r.type === g.type)), [showing]);

  const go = (r: Result) => {
    onClose();
    router.push(r.href);
  };

  useEffect(() => {
    list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(ordered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && ordered[active]) {
      e.preventDefault();
      go(ordered[active]);
    }
  };

  let idx = -1;
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-start justify-center bg-navy-ink/60 px-3 pt-[8vh] backdrop-blur-sm sm:pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search the website"
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-white shadow-[0_40px_100px_-30px_rgb(5_10_26/0.6)]"
            onKeyDown={onKey}
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              {loading ? <Loader2 size={18} className="animate-spin text-gold-ink" /> : <Search size={18} className="text-muted" />}
              <input
                ref={input}
                autoFocus
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search events, blogs, people, pages…"
                className="h-14 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-muted/70"
                role="combobox"
                aria-expanded={ordered.length > 0}
                aria-controls="search-results"
                aria-activedescendant={ordered[active] ? `sr-${active}` : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              <button type="button" onClick={onClose} aria-label="Close search" className="rounded-lg p-1.5 text-muted hover:bg-mist hover:text-ink">
                <X size={18} />
              </button>
            </div>
            <div ref={list} id="search-results" role="listbox" className="max-h-[60vh] overflow-y-auto p-2">
              {term.trim().length < 2 && <p className="px-3 pb-1 pt-2 text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Quick links</p>}
              {term.trim().length >= 2 && !loading && results.length === 0 && (
                <div className="px-4 py-10 text-center">
                  <p className="font-semibold text-ink">No results for “{term.trim()}”</p>
                  <p className="mt-1 text-sm">Try another word — e.g. “DMET Day”, “AGM”, “membership” or a person&apos;s name.</p>
                </div>
              )}
              {GROUPS.map((g) => {
                const items = showing.filter((r) => r.type === g.type);
                if (!items.length) return null;
                return (
                  <div key={g.type} className="mb-1">
                    {term.trim().length >= 2 && <p className="px-3 pb-1 pt-2 text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">{g.label}</p>}
                    {items.map((r) => {
                      idx++;
                      const i = idx;
                      return (
                        <button
                          key={r.type + r.href + r.title}
                          id={`sr-${i}`}
                          data-index={i}
                          role="option"
                          aria-selected={i === active}
                          type="button"
                          onMouseMove={() => setActive(i)}
                          onClick={() => go(r)}
                          className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors", i === active ? "bg-gold-soft/60" : "hover:bg-mist")}
                        >
                          <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", i === active ? "bg-gold text-navy-ink" : "bg-mist text-gold-ink")}>
                            <g.I size={16} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-semibold text-ink">
                              <Highlight text={r.title} term={term.trim()} />
                            </span>
                            <span className="block truncate text-[13px] text-muted">{r.subtitle}</span>
                          </span>
                          {i === active ? <CornerDownLeft size={15} className="shrink-0 text-gold-ink" /> : <ArrowRight size={15} className="shrink-0 text-line" />}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            <div className="hidden items-center justify-between border-t border-line bg-paper px-4 py-2 text-[11px] text-muted sm:flex">
              <span>
                <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-sans">↑</kbd> <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-sans">↓</kbd> to move ·{" "}
                <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-sans">Enter</kbd> to open
              </span>
              <span>
                <kbd className="rounded border border-line bg-white px-1.5 py-0.5 font-sans">Esc</kbd> to close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
