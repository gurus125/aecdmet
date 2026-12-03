/**
 * Returns a resized, compressed (WebP/AVIF) version of an uploaded image via Next.js's image optimizer.
 * SVG line-art, videos and external images are returned unchanged.
 * `w` must be one of Next's configured sizes: 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840.
 */
export function img(src: string | null | undefined, w: 384 | 640 | 828 | 1080 | 1200 | 1920 | 2048 = 1200) {
  if (!src) return "";
  const optimisable =
    (src.startsWith("/uploads/") || src.startsWith("/files/") || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(src)) &&
    /\.(jpe?g|png|webp|avif|gif)(\?|$)/i.test(src);
  return optimisable ? `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=78` : src;
}
