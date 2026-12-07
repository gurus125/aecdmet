"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Sticky "on this page" bar for long pages. Highlights the section in view and scrolls to a
 * section on tap. Sections need matching ids (and scroll-mt-36 so they are not hidden under the header).
 */
export function SectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const bar = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const line = innerHeight * 0.35;
        let current = items[0]?.id;
        for (const it of items) {
          const el = document.getElementById(it.id);
          if (el && el.getBoundingClientRect().top <= line) current = it.id;
        }
        setActive(current);
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, [items]);

  // Keep the highlighted pill visible on small screens
  useEffect(() => {
    const b = bar.current;
    const btn = b?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (b && btn) b.scrollTo({ left: btn.offsetLeft - b.clientWidth / 2 + btn.clientWidth / 2, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  if (items.length < 2) return null;
  return (
    <div className="section-nav sticky z-30 -mt-7 mb-0">
      <div className="container-x">
        <motion.nav
          aria-label="On this page"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          className="mx-auto w-fit max-w-full rounded-full border border-line bg-white/90 p-1.5 shadow-lift backdrop-blur-xl"
        >
          <LayoutGroup id="section-nav">
            <div ref={bar} className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((it) => {
                const on = it.id === active;
                return (
                  <a
                    key={it.id}
                    href={`#${it.id}`}
                    data-id={it.id}
                    aria-current={on ? "true" : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(it.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                      setActive(it.id);
                    }}
                    className={cn("relative shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors", on ? "text-white" : "text-body hover:text-ink")}
                  >
                    {on && <motion.span layoutId="section-pill" className="absolute inset-0 rounded-full bg-navy" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                    <span className="relative">{it.label}</span>
                  </a>
                );
              })}
            </div>
          </LayoutGroup>
        </motion.nav>
      </div>
    </div>
  );
}
