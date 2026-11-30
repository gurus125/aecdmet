"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/** Counts up to the numeric part of `value` (e.g. "2,500+") when scrolled into view. */
export function Counter({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const m = value.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
  const target = m ? parseFloat(m[2].replace(/,/g, "")) : NaN;
  const [n, setN] = useState(reduce || isNaN(target) ? target : 0);

  useEffect(() => {
    if (!inView || isNaN(target) || reduce) return;
    const c = animate(0, target, { duration: 2.2, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(v) });
    return () => c.stop();
  }, [inView, target, reduce]);

  if (!m) return <span ref={ref}>{value}</span>;
  return (
    <span ref={ref}>
      {m[1]}
      {Math.round(n).toLocaleString("en-IN")}
      {m[3]}
    </span>
  );
}
