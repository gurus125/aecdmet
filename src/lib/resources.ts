import { ARCHIVE_KINDS, EVENT_CATEGORIES, NEWS_CATEGORIES } from "./categories";
import type { Field } from "./fields";

export type Resource = {
  key: string;
  /** Prisma model delegate name */
  model:
    | "milestone"
    | "committeeMember"
    | "event"
    | "galleryItem"
    | "newsPost"
    | "archiveItem"
    | "membershipCategory"
    | "faq"
    | "cadetProgram";
  label: string;
  singular: string;
  description: string;
  fields: Field[];
  /** Columns shown in the admin list: field name, and optional label */
  columns: { name: string; label: string }[];
  /** Field shown as thumbnail in the list */
  thumb?: string;
  orderBy: Record<string, "asc" | "desc">[];
  /** Public path for a "view on site" link */
  publicPath?: (row: Record<string, unknown>) => string;
};

const opts = (list: readonly { slug: string; label: string }[]) => list.map((c) => ({ value: c.slug, label: c.label }));

const ORDER: Field = { name: "order", label: "Display order (lower first)", type: "number", default: "0" };
const PUBLISHED: Field = { name: "published", label: "Published (visible on the site)", type: "checkbox", default: "true" };

export const RESOURCES: Resource[] = [
  {
    key: "events",
    model: "event",
    label: "Events",
    singular: "Event",
    description: "DMET Day, technical paper meets, reunions and other activities. Each event can have its own photo/video gallery.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "slug", label: "URL slug", type: "slug", from: "title", help: "Leave blank to generate from the title." },
      { name: "category", label: "Category", type: "select", options: opts(EVENT_CATEGORIES), required: true },
      { name: "date", label: "Date", type: "date" },
      { name: "venue", label: "Venue", type: "text" },
      { name: "cover", label: "Cover photograph (landscape 3:2)", type: "image", wide: true },
      { name: "summary", label: "Short description", type: "textarea", wide: true },
      { name: "body", label: "Event report (blank line between paragraphs)", type: "richtext", wide: true },
      { name: "video", label: "Event video (YouTube/Vimeo link or upload)", type: "video", wide: true },
      { name: "featured", label: "Feature on home page", type: "checkbox" },
      PUBLISHED,
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "category", label: "Category" },
      { name: "date", label: "Date" },
      { name: "published", label: "Published" },
    ],
    thumb: "cover",
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    publicPath: (r) => `/events/${r.slug}`,
  },
  {
    key: "gallery",
    model: "galleryItem",
    label: "Gallery",
    singular: "Photo / video",
    description: "Photographs and videos for the gallery. Link an item to an event to show it on that event's page too.",
    fields: [
      {
        name: "type",
        label: "Type",
        type: "select",
        options: [
          { value: "image", label: "Photograph" },
          { value: "video", label: "Video" },
        ],
        default: "image",
      },
      {
        name: "url",
        label: "Photo or video",
        type: "media",
        required: true,
        wide: true,
        help: "Upload a photo/MP4, or paste a YouTube/Vimeo link for videos.",
      },
      { name: "thumbnail", label: "Video thumbnail (optional)", type: "image" },
      { name: "caption", label: "Caption", type: "text", wide: true },
      { name: "eventId", label: "Event", type: "select", optionsFrom: "events" },
      ORDER,
      PUBLISHED,
    ],
    columns: [
      { name: "caption", label: "Caption" },
      { name: "type", label: "Type" },
      { name: "published", label: "Published" },
    ],
    thumb: "url",
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  },
  {
    key: "news",
    model: "newsPost",
    label: "News",
    singular: "News article",
    description: "News and announcements.",
    fields: [
      { name: "title", label: "Headline", type: "text", required: true, wide: true },
      { name: "slug", label: "URL slug", type: "slug", from: "title", help: "Leave blank to generate from the headline." },
      { name: "category", label: "Category", type: "select", options: opts(NEWS_CATEGORIES), required: true },
      { name: "date", label: "Publication date", type: "date" },
      { name: "image", label: "Image (landscape 3:2)", type: "image", wide: true },
      { name: "excerpt", label: "Short description", type: "textarea", wide: true },
      { name: "body", label: "Article text (blank line between paragraphs)", type: "richtext", wide: true },
      { name: "featured", label: "Featured", type: "checkbox" },
      PUBLISHED,
    ],
    columns: [
      { name: "title", label: "Headline" },
      { name: "category", label: "Category" },
      { name: "date", label: "Date" },
      { name: "published", label: "Published" },
    ],
    thumb: "image",
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    publicPath: (r) => `/news/${r.slug}`,
  },
  {
    key: "committee",
    model: "committeeMember",
    label: "Committee",
    singular: "Committee member",
    description: "Office-bearers and executive committee members.",
    fields: [
      { name: "name", label: "Full name", type: "text", required: true },
      { name: "role", label: "Post (e.g. President, Secretary)", type: "text", required: true },
      {
        name: "group",
        label: "Section",
        type: "select",
        options: [
          { value: "office", label: "Office-bearer" },
          { value: "member", label: "Executive Committee Member" },
        ],
        default: "office",
      },
      { name: "batch", label: "Batch (e.g. DMET 1985)", type: "text" },
      { name: "photo", label: "Photograph (portrait)", type: "image", wide: true },
      { name: "bio", label: "Short biography", type: "textarea", wide: true },
      { name: "email", label: "Email (optional)", type: "text" },
      { name: "linkedin", label: "LinkedIn URL (optional)", type: "url" },
      { name: "showOnHome", label: "Show on home page", type: "checkbox" },
      ORDER,
      PUBLISHED,
    ],
    columns: [
      { name: "name", label: "Name" },
      { name: "role", label: "Post" },
      { name: "group", label: "Section" },
      { name: "order", label: "Order" },
    ],
    thumb: "photo",
    orderBy: [{ group: "desc" }, { order: "asc" }],
  },
  {
    key: "milestones",
    model: "milestone",
    label: "History milestones",
    singular: "Milestone",
    description: "Timeline of DMET's institutional history (home page and History page).",
    fields: [
      { name: "year", label: "Year / label", type: "text", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "summary", label: "One-line summary", type: "text", required: true, wide: true },
      { name: "description", label: "Detailed description", type: "textarea", wide: true },
      { name: "image", label: "Historical photograph", type: "image", wide: true },
      ORDER,
      PUBLISHED,
    ],
    columns: [
      { name: "year", label: "Year" },
      { name: "title", label: "Title" },
      { name: "order", label: "Order" },
    ],
    thumb: "image",
    orderBy: [{ order: "asc" }],
  },
  {
    key: "archive",
    model: "archiveItem",
    label: "Archive",
    singular: "Archive item",
    description: "Historical documents, photographs and newspaper clippings.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "kind", label: "Kind", type: "select", options: opts(ARCHIVE_KINDS), default: "photograph" },
      { name: "year", label: "Year", type: "text" },
      { name: "image", label: "Scan / photograph", type: "image", wide: true },
      { name: "file", label: "Downloadable file (PDF, optional)", type: "file", wide: true },
      { name: "caption", label: "Caption", type: "textarea", wide: true },
      ORDER,
      PUBLISHED,
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "kind", label: "Kind" },
      { name: "year", label: "Year" },
    ],
    thumb: "image",
    orderBy: [{ order: "asc" }],
  },
  {
    key: "membership-categories",
    model: "membershipCategory",
    label: "Membership categories",
    singular: "Membership category",
    description: "Categories and approved fees. These also populate the application form.",
    fields: [
      { name: "name", label: "Category name", type: "text", required: true },
      { name: "fee", label: "Fee (e.g. ₹5,000 one-time)", type: "text" },
      { name: "description", label: "Description", type: "textarea", wide: true },
      ORDER,
      PUBLISHED,
    ],
    columns: [
      { name: "name", label: "Category" },
      { name: "fee", label: "Fee" },
      { name: "order", label: "Order" },
    ],
    orderBy: [{ order: "asc" }],
  },
  {
    key: "faqs",
    model: "faq",
    label: "FAQs",
    singular: "FAQ",
    description: "Frequently asked questions on the Membership page.",
    fields: [
      { name: "question", label: "Question", type: "text", required: true, wide: true },
      { name: "answer", label: "Answer", type: "textarea", required: true, wide: true },
      ORDER,
      PUBLISHED,
    ],
    columns: [
      { name: "question", label: "Question" },
      { name: "order", label: "Order" },
    ],
    orderBy: [{ order: "asc" }],
  },
  {
    key: "cadet-programmes",
    model: "cadetProgram",
    label: "Cadet programmes",
    singular: "Cadet programme",
    description: "Areas of engagement on the Cadet Support page.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "status", label: "Status (e.g. Active, Coming soon)", type: "text" },
      { name: "description", label: "Description", type: "textarea", required: true, wide: true },
      { name: "image", label: "Photograph (optional)", type: "image", wide: true },
      ORDER,
      PUBLISHED,
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "status", label: "Status" },
      { name: "order", label: "Order" },
    ],
    thumb: "image",
    orderBy: [{ order: "asc" }],
  },
];

export function getResource(key: string) {
  return RESOURCES.find((r) => r.key === key);
}
