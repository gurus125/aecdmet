"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { cn, isVideoFile, videoEmbedUrl, youtubeThumb } from "@/lib/utils";
import { img } from "@/lib/img";

export type GalleryView = { id: string; type: string; url: string; thumbnail?: string; caption?: string };

function thumbOf(g: GalleryView) {
  if (g.type !== "video") return g.url;
  return g.thumbnail || youtubeThumb(g.url) || "";
}

export function Gallery({ items, className }: { items: GalleryView[]; className?: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const [dir, setDir] = useState(0);
  const go = useCallback(
    (d: number) => {
      setDir(d);
      setIndex((i) => (i === null ? i : (i + d + items.length) % items.length));
    },
    [items.length],
  );

  useEffect(() => {
    if (index === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [index, go]);

  const current = index !== null ? items[index] : null;

  return (
    <>
      <div className={cn("columns-1 gap-4 sm:columns-2 lg:columns-3", className)}>
        {items.map((g, i) => {
          const t = thumbOf(g);
          return (
            <motion.button
              key={g.id}
              type="button"
              onClick={() => {
                setDir(0);
                setIndex(i);
              }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: (i % 3) * 0.08 }}
              className="group img-zoom relative mb-4 block w-full overflow-hidden rounded-2xl bg-navy text-left"
              aria-label={g.caption ? `Open: ${g.caption}` : "Open photograph"}
            >
              {t ? (
                g.type === "video" && isVideoFile(t) ? (
                  <video src={t} muted playsInline preload="metadata" className="w-full" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img(t, 640)} alt={g.caption || ""} loading="lazy" className="w-full" />
                )
              ) : (
                <div className="aspect-video w-full bg-navy" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/0 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              {g.type === "video" && (
                <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-navy/50 text-white backdrop-blur transition-transform duration-500 group-hover:scale-110">
                  <Play size={22} className="ml-1" fill="currentColor" />
                </span>
              )}
              {g.caption && (
                <span className="absolute inset-x-0 bottom-0 translate-y-4 p-4 text-sm text-white opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  {g.caption}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-ink/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Gallery viewer"
          >
            <button type="button" aria-label="Close" className="absolute right-4 top-4 z-10 p-3 text-white/80 hover:text-gold" onClick={() => setIndex(null)}>
              <X size={28} />
            </button>
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous"
                  className="absolute left-2 z-10 p-3 text-white/70 hover:text-gold sm:left-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(-1);
                  }}
                >
                  <ChevronLeft size={40} strokeWidth={1.2} />
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  className="absolute right-2 z-10 p-3 text-white/70 hover:text-gold sm:right-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    go(1);
                  }}
                >
                  <ChevronRight size={40} strokeWidth={1.2} />
                </button>
              </>
            )}
            <AnimatePresence mode="wait" custom={dir}>
              <motion.figure
                key={current.id}
                className="flex max-h-[90vh] w-[min(92vw,1200px)] flex-col items-center"
                initial={{ opacity: 0, x: dir * 60, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: dir * -60 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                drag={current.type === "video" ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) go(1);
                  else if (info.offset.x > 80) go(-1);
                }}
              >
                {current.type === "video" ? (
                  videoEmbedUrl(current.url) ? (
                    <iframe
                      title={current.caption || "Video"}
                      src={`${videoEmbedUrl(current.url)}?autoplay=1`}
                      className="aspect-video w-full"
                      allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video src={current.url} controls autoPlay playsInline className="max-h-[80vh] w-full" />
                  )
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img(current.url, 1920)} alt={current.caption || ""} className="max-h-[80vh] w-auto select-none object-contain" draggable={false} />
                )}
                <figcaption className="mt-4 flex w-full justify-between gap-4 text-sm text-white/75">
                  <span>{current.caption}</span>
                  <span className="shrink-0 text-white/45">
                    {index! + 1} / {items.length}
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
