export const EVENT_CATEGORIES = [
  { slug: "dmet-day", label: "DMET Day Celebrations" },
  { slug: "technical-paper-meet", label: "Technical Paper Meet" },
  { slug: "alumni-reunions", label: "Alumni Reunions" },
  { slug: "cadet-interaction", label: "DMET Samvaad / Cadet Interaction" },
  { slug: "awards", label: "Awards and Recognition" },
  { slug: "other", label: "Other Association Activities" },
] as const;

export const NEWS_CATEGORIES = [
  { slug: "announcements", label: "Announcements" },
  { slug: "association-news", label: "Association News" },
  { slug: "events", label: "Events" },
  { slug: "cadets", label: "Cadets" },
] as const;

export const ARCHIVE_KINDS = [
  { slug: "document", label: "Document" },
  { slug: "photograph", label: "Photograph" },
  { slug: "clipping", label: "Newspaper clipping" },
] as const;

export function eventCategoryLabel(slug: string) {
  return EVENT_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}
export function newsCategoryLabel(slug: string) {
  return NEWS_CATEGORIES.find((c) => c.slug === slug)?.label ?? slug;
}
export function archiveKindLabel(slug: string) {
  return ARCHIVE_KINDS.find((c) => c.slug === slug)?.label ?? slug;
}

/** Fallback line-art from the design, used when no photograph has been uploaded. */
export const ART = {
  portrait: "/art/portrait.svg",
  bodyPlan: "/art/body-plan.svg",
  chart: "/art/chart.svg",
  document: "/art/document.svg",
  gauge: "/art/gauge.svg",
  propeller: "/art/propeller.svg",
  sea: "/art/sea.svg",
  vessel: "/art/vessel-profile.svg",
} as const;

export const ART_CYCLE = [ART.vessel, ART.chart, ART.propeller, ART.gauge, ART.bodyPlan];
