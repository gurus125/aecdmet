/** Twinkling particles and soft glows for dark sections (pure CSS, deterministic positions). */
const DOTS = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37.7) % 100,
  top: (i * 61.3 + 13) % 100,
  size: i % 7 === 0 ? 3 : i % 3 === 0 ? 2 : 1.5,
  delay: (i * 0.37) % 4,
  gold: i % 5 === 0,
}));

export function Particles({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {DOTS.map((d, i) => (
        <span
          key={i}
          className={`absolute animate-twinkle rounded-full ${d.gold ? "bg-gold-bright" : "bg-glow"}`}
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            animationDelay: `${d.delay}s`,
            boxShadow: `0 0 ${d.size * 4}px ${d.size}px ${d.gold ? "rgb(243 216 146 / .55)" : "rgb(94 234 212 / .45)"}`,
          }}
        />
      ))}
    </div>
  );
}

/** Endless scrolling strip of words separated by gold diamonds. */
export function Marquee({ words, dark = true, className = "" }: { words: string[]; dark?: boolean; className?: string }) {
  const row = [...words, ...words, ...words, ...words];
  return (
    <div className={`overflow-hidden border-y py-4 ${dark ? "border-white/10 bg-navy-ink" : "border-line bg-white"} ${className}`} aria-hidden>
      <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap">
        {[...row, ...row].map((w, i) => (
          <span key={i} className="flex items-center gap-8">
            <span className={`text-[12px] font-semibold tracking-[0.3em] uppercase ${dark ? "text-white/45" : "text-muted"}`}>{w}</span>
            <span className="h-1.5 w-1.5 rotate-45 bg-gold/70" />
          </span>
        ))}
      </div>
    </div>
  );
}
