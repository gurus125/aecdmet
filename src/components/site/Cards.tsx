import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Play } from "lucide-react";
import { ART_CYCLE, eventCategoryLabel, newsCategoryLabel } from "@/lib/categories";
import { cn, dayKey, formatDate } from "@/lib/utils";
import { img } from "@/lib/img";

export type EventView = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: Date | null;
  venue: string;
  summary: string;
  cover: string;
  video?: string;
  rsvpEnabled?: boolean;
  rsvpDeadline?: Date | null;
};

export type NewsView = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: Date | null;
  excerpt: string;
  image: string;
  author?: string;
  body?: string;
};

/** Rough reading time for a blog post (≈200 words per minute). */
export function readingTime(text?: string) {
  const words = (text ?? "").replace(/[#*_>`\[\]()!-]/g, " ").split(/\s+/).filter(Boolean).length;
  return words ? Math.max(1, Math.round(words / 200)) : 0;
}

export function EventCard({ e, i = 0, large }: { e: EventView; i?: number; large?: boolean }) {
  const upcoming = !!e.date && dayKey(e.date) >= dayKey();
  const regOpen = !!e.rsvpEnabled && (!e.rsvpDeadline || dayKey(e.rsvpDeadline) >= dayKey());
  return (
    <Link
      href={`/events/${e.slug}`}
      className="spotlight group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/40 hover:shadow-lift"
    >
      <div className={cn("img-zoom img-shimmer relative overflow-hidden", large ? "aspect-[16/10] lg:aspect-auto lg:min-h-[320px] lg:flex-1" : "aspect-[3/2]")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img(e.cover, 828) || ART_CYCLE[i % ART_CYCLE.length]} alt={e.cover ? e.title : ""} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        {/* Top row: category on the left (shortened if needed), status on the right */}
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <span className="min-w-0 truncate rounded-full bg-navy/80 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-gold-bright uppercase backdrop-blur">
            {eventCategoryLabel(e.category)}
          </span>
          {regOpen ? (
            <span className="shrink-0 rounded-full bg-gold px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-navy-ink uppercase">Registration open</span>
          ) : upcoming ? (
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-navy-ink uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Upcoming
            </span>
          ) : null}
        </div>
        {e.date && (
          <span
            className={cn(
              "absolute bottom-4 left-4 flex w-14 flex-col items-center overflow-hidden rounded-xl text-center shadow-lift transition-transform duration-500 group-hover:-translate-y-1",
              upcoming ? "bg-gold text-navy-ink" : "bg-white/95 text-ink",
            )}
          >
            <span className={cn("w-full py-0.5 text-[9px] font-bold tracking-[0.16em] uppercase", upcoming ? "bg-navy-ink/15" : "bg-mist text-muted")}>
              {formatDate(e.date, { month: "short" })}
            </span>
            <span className="py-1 text-xl font-extrabold leading-none tracking-tight">{formatDate(e.date, { day: "numeric" })}</span>
          </span>
        )}
        {e.video && (
          <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-navy">
            <Play size={14} fill="currentColor" className="ml-0.5" />
          </span>
        )}
      </div>
      <div className={cn("flex flex-col p-6 sm:p-7", large ? "lg:flex-none" : "flex-1")}>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-muted">
          {e.date && (
            <span className="flex items-center gap-1.5">
              <Calendar size={13} className="text-gold-ink" />
              {formatDate(e.date)}
            </span>
          )}
          {e.venue && (
            <span className="flex items-center gap-1.5">
              <MapPin size={13} className="text-gold-ink" />
              {e.venue}
            </span>
          )}
        </div>
        <h3 className={cn("mt-3 leading-snug transition-colors group-hover:text-gold-ink", large ? "text-3xl" : "text-[22px]")}>{e.title}</h3>
        {e.summary && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed">{e.summary}</p>}
        <span className="link-arrow mt-auto pt-6">
          Read More <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
}

export function NewsCard({ n, i = 0, featured }: { n: NewsView; i?: number; featured?: boolean }) {
  return (
    <Link
      href={`/blogs/${n.slug}`}
      className={cn("group grid h-full gap-6 transition-all duration-500", featured ? "md:grid-cols-2 md:items-center md:gap-12" : "content-start")}
    >
      <div className="img-zoom img-shimmer relative aspect-[3/2] overflow-hidden rounded-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img(n.image, 828) || ART_CYCLE[(i + 1) % ART_CYCLE.length]} alt={n.image ? n.title : ""} loading="lazy" className="h-full w-full object-cover" />
        {featured && <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1.5 text-[10px] font-bold tracking-[0.14em] text-navy-ink uppercase">Featured</span>}
      </div>
      <div>
        <p className="flex flex-wrap items-center gap-3 text-[11px] font-semibold tracking-[0.16em] uppercase">
          <span className="text-gold-ink">{newsCategoryLabel(n.category)}</span>
          {n.date && (
            <>
              <span className="h-1 w-1 rounded-full bg-line" />
              <span className="text-muted">{formatDate(n.date)}</span>
            </>
          )}
          {n.author && (
            <>
              <span className="h-1 w-1 rounded-full bg-line" />
              <span className="normal-case tracking-normal text-muted">By {n.author}</span>
            </>
          )}
          {readingTime(n.body) > 0 && (
            <>
              <span className="h-1 w-1 rounded-full bg-line" />
              <span className="normal-case tracking-normal text-muted">{readingTime(n.body)} min read</span>
            </>
          )}
        </p>
        <h3 className={cn("mt-3 leading-snug transition-colors group-hover:text-gold-ink", featured ? "text-3xl sm:text-4xl" : "text-2xl")}>{n.title}</h3>
        {n.excerpt && <p className={cn("mt-3 leading-relaxed", featured ? "text-lg" : "line-clamp-3 text-[15px]")}>{n.excerpt}</p>}
        <span className="link-arrow mt-5">
          Read More <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
}

export type MemberView = { id: string; name: string; role: string; batch: string; bio: string; photo: string; email: string; linkedin: string };

export function MemberCard({ m, compact }: { m: MemberView; compact?: boolean }) {
  return (
    <article className="spotlight group relative h-full overflow-hidden rounded-2xl border border-line bg-white transition-all duration-500 hover:-translate-y-1 hover:border-gold/40 hover:shadow-lift">
      <div className="img-shimmer relative aspect-[4/5] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img(m.photo, 640) || "/art/portrait.svg"}
          alt={m.photo ? m.name : ""}
          loading="lazy"
          className="h-full w-full object-cover grayscale-[30%] transition-all duration-[1200ms] group-hover:scale-105 group-hover:grayscale-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/10 to-transparent opacity-80" />
        {!compact && m.bio && (
          <div className="absolute inset-0 flex items-end bg-navy/90 p-6 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            <p className="translate-y-4 text-sm leading-relaxed text-white/85 transition-transform duration-500 group-hover:translate-y-0">{m.bio}</p>
          </div>
        )}
        <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-gold transition-all duration-700 group-hover:w-full" />
      </div>
      <div className="p-5">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-ink uppercase">{m.role}</p>
        <h3 className="mt-2 text-xl">{m.name}</h3>
        {m.batch && <p className="mt-1 text-sm text-muted">{m.batch}</p>}
        {(m.email || m.linkedin) && (
          <div className="mt-3 flex gap-4 text-[13px]">
            {m.email && (
              <a href={`mailto:${m.email}`} className="text-navy underline-offset-4 hover:underline">
                Email
              </a>
            )}
            {m.linkedin && (
              <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="text-navy underline-offset-4 hover:underline">
                LinkedIn
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
