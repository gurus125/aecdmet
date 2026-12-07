export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const TZ = "Asia/Kolkata";

/** "YYYY-MM-DD" for a date in India time — for comparing calendar days. */
export function dayKey(d: Date = new Date()) {
  return d.toLocaleDateString("en-CA", { timeZone: TZ });
}

export function formatDate(d?: Date | string | null, opts?: Intl.DateTimeFormatOptions) {
  if (!d) return "";
  const date = typeof d === "string" ? new Date(d) : d;
  if (isNaN(date.getTime())) return "";
  // Always India time: dates are stored as midnight UTC, and showing them in IST keeps the day
  // correct for every visitor and identical on server and browser.
  return date.toLocaleDateString("en-IN", { timeZone: TZ, ...(opts ?? { day: "numeric", month: "long", year: "numeric" }) });
}

export function lines(s?: string | null) {
  return (s ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function paragraphs(s?: string | null) {
  return (s ?? "")
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Turn a YouTube / Vimeo URL into an embeddable URL. Returns null for direct files. */
export function videoEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url, "http://local");
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (host.endsWith("youtube.com")) {
      if (u.pathname.startsWith("/embed/")) return url;
      if (u.pathname.startsWith("/shorts/")) return `https://www.youtube-nocookie.com/embed/${u.pathname.split("/")[2]}`;
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
    }
    if (host === "vimeo.com") return `https://player.vimeo.com/video/${u.pathname.split("/").filter(Boolean)[0]}`;
    if (host === "player.vimeo.com") return url;
  } catch {}
  return null;
}

export function youtubeThumb(url: string): string | null {
  const e = videoEmbedUrl(url);
  const m = e?.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : null;
}

export function isVideoFile(url: string) {
  return /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url);
}
