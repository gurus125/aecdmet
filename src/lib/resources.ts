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
    | "cadetProgram"
    | "member"
    | "financialYear"
    | "meeting";
  label: string;
  singular: string;
  description: string;
  fields: Field[];
  /** Columns shown in the admin list: field name, and optional label */
  columns: { name: string; label: string }[];
  /** Field shown as thumbnail in the list */
  thumb?: string;
  orderBy: Record<string, "asc" | "desc">[];
  /** Fields searched by the list's search box */
  searchFields?: string[];
  /** Dropdown filters on the list page */
  filters?: { name: string; label: string; options: { value: string; label: string }[] }[];
  /** Public path for a "view on site" link */
  publicPath?: (row: Record<string, unknown>) => string;
};

const opts = (list: readonly { slug: string; label: string }[]) => list.map((c) => ({ value: c.slug, label: c.label }));

const ORDER: Field = { name: "order", label: "Display order (lower first)", type: "number", default: "0" };
const PUBLISHED: Field = { name: "published", label: "Published (visible on the site)", type: "checkbox", default: "true" };

export const DESIGNATIONS = [
  "President",
  "Vice President",
  "Secretary",
  "Joint Secretary",
  "Treasurer",
  "Executive Committee Member",
  "Patron",
  "Advisor",
  "Life Member",
  "Ordinary Member",
  "Associate Member",
  "Honorary Member",
];

export const MEMBER_STATUSES = [
  { value: "active", label: "Active" },
  { value: "lapsed", label: "Lapsed" },
  { value: "inactive", label: "Inactive" },
  { value: "deceased", label: "Deceased" },
];

export const RESOURCES: Resource[] = [
  {
    key: "members",
    model: "member",
    label: "Members",
    singular: "Member",
    description: "The association's register of members — designation at AEC-DMET, membership details and contact information.",
    fields: [
      { name: "fullName", label: "Full name", type: "text", required: true, section: "Membership" },
      {
        name: "designation",
        label: "Designation at AEC-DMET",
        type: "text",
        default: "Ordinary Member",
        suggestions: DESIGNATIONS,
        help: "Pick from the list or type your own.",
      },
      { name: "membershipNo", label: "Membership number", type: "text" },
      { name: "category", label: "Membership category", type: "text" },
      { name: "status", label: "Status", type: "select", options: MEMBER_STATUSES, default: "active" },
      { name: "feePaid", label: "Membership fee paid", type: "checkbox" },
      { name: "joinedOn", label: "Member since", type: "date" },
      { name: "validUntil", label: "Valid until (blank for life membership)", type: "date" },
      { name: "email", label: "Email", type: "text", nullable: true, section: "Contact details" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "city", label: "City", type: "text" },
      { name: "country", label: "Country", type: "text", default: "India" },
      { name: "address", label: "Postal address", type: "textarea", wide: true },
      {
        name: "institute",
        label: "Institute",
        type: "select",
        options: [
          { value: "DMET", label: "DMET" },
          { value: "MERI", label: "MERI" },
          { value: "IMU Kolkata", label: "IMU Kolkata" },
        ],
        default: "DMET",
        section: "DMET & career",
      },
      { name: "batch", label: "Batch", type: "text" },
      { name: "yearOfPassing", label: "Year of passing", type: "text" },
      { name: "profession", label: "Current profession / rank", type: "text" },
      { name: "organisation", label: "Current organisation", type: "text" },
      { name: "linkedin", label: "LinkedIn URL", type: "url" },
      { name: "photo", label: "Photograph", type: "image", wide: true },
      { name: "bio", label: "Short biography", type: "textarea", wide: true },
      {
        name: "onCommittee",
        label: "Show on the Executive Committee page",
        type: "checkbox",
        section: "Executive Committee page",
        help: "Uses this member's designation, photo and biography.",
      },
      {
        name: "committeeGroup",
        label: "Committee section",
        type: "select",
        options: [
          { value: "office", label: "Office-bearer" },
          { value: "member", label: "Executive Committee Member" },
        ],
        default: "office",
      },
      { name: "committeeOrder", label: "Order on committee page (lower first)", type: "number", default: "0" },
      { name: "showInDirectory", label: "Listed in the members-only directory", type: "checkbox", default: "true", section: "Member portal" },
      { name: "showContact", label: "Show email & phone to other members in the directory", type: "checkbox" },
      { name: "notes", label: "Internal notes (only visible to admins)", type: "textarea", wide: true, section: "Admin" },
    ],
    columns: [
      { name: "fullName", label: "Name" },
      { name: "designation", label: "Designation" },
      { name: "batch", label: "Batch" },
      { name: "membershipNo", label: "No." },
      { name: "status", label: "Status" },
    ],
    thumb: "photo",
    orderBy: [{ fullName: "asc" }],
    searchFields: ["fullName", "email", "membershipNo", "batch", "designation", "organisation", "city"],
    filters: [
      { name: "status", label: "Status", options: MEMBER_STATUSES },
      { name: "designation", label: "Designation", options: DESIGNATIONS.map((d) => ({ value: d, label: d })) },
    ],
  },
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
      { name: "body", label: "Event report", type: "richtext", wide: true },
      { name: "video", label: "Event video (YouTube/Vimeo link or upload)", type: "video", wide: true },
      { name: "featured", label: "Feature on home page", type: "checkbox" },
      PUBLISHED,
      { name: "rsvpEnabled", label: "Accept online registrations (RSVP)", type: "checkbox", section: "Registration" },
      { name: "rsvpDeadline", label: "Registration closes on (optional)", type: "date" },
      { name: "capacity", label: "Maximum attendees incl. guests (0 = no limit)", type: "number", default: "0" },
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "category", label: "Category" },
      { name: "date", label: "Date" },
      { name: "published", label: "Published" },
    ],
    thumb: "cover",
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    searchFields: ["title", "venue"],
    filters: [{ name: "category", label: "Category", options: opts(EVENT_CATEGORIES) }],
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
    key: "blogs",
    model: "newsPost",
    label: "Blogs",
    singular: "Blog post",
    description: "Blog posts — articles, stories, insights and announcements from the association.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "slug", label: "URL slug", type: "slug", from: "title", help: "Leave blank to generate from the title." },
      { name: "author", label: "Author (optional)", type: "text" },
      { name: "category", label: "Category", type: "select", options: opts(NEWS_CATEGORIES), required: true },
      { name: "date", label: "Publication date", type: "date" },
      { name: "image", label: "Image (landscape 3:2)", type: "image", wide: true },
      { name: "excerpt", label: "Short description", type: "textarea", wide: true },
      { name: "body", label: "Blog text", type: "richtext", wide: true },
      { name: "featured", label: "Featured", type: "checkbox" },
      PUBLISHED,
    ],
    columns: [
      { name: "title", label: "Title" },
      { name: "category", label: "Category" },
      { name: "date", label: "Date" },
      { name: "published", label: "Published" },
    ],
    thumb: "image",
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    searchFields: ["title"],
    filters: [{ name: "category", label: "Category", options: opts(NEWS_CATEGORIES) }],
    publicPath: (r) => `/blogs/${r.slug}`,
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
      {
        name: "showOnHome",
        label: "Also show on the home page",
        type: "checkbox",
        help: "Office-bearers always appear on the home page. Tick this to show an Executive Committee member there too.",
      },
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
      { name: "fee", label: "Fee as shown on the site (e.g. ₹5,000 one-time)", type: "text" },
      {
        name: "amount",
        label: "Online payment amount in ₹ (0 = no online payment)",
        type: "number",
        default: "0",
        help: "Applicants choosing this category are offered Razorpay payment (UPI, cards, netbanking) when Razorpay is configured.",
      },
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

RESOURCES.push({
  key: "finance",
  model: "financialYear",
  label: "Finance & audit",
  singular: "Financial year",
  description: "Audited accounts shown on the Finance & Transparency page. Add one record per financial year.",
  fields: [
    { name: "label", label: "Financial year (e.g. 2025–26)", type: "text", required: true, section: "Audit" },
    { name: "periodEnd", label: "Year ended on", type: "date" },
    { name: "auditor", label: "Auditor (firm)", type: "text" },
    { name: "auditorFrn", label: "Firm registration no. (FRN)", type: "text" },
    { name: "udin", label: "UDIN", type: "text" },
    { name: "auditDate", label: "Date of audit report", type: "date" },
    { name: "registration", label: "Registration statement", type: "text", wide: true },
    { name: "opinion", label: "Auditor's opinion (short quote)", type: "textarea", wide: true },
    { name: "reportFile", label: "Audit report & certificate (PDF)", type: "file", wide: true },
    {
      name: "income",
      label: "Income — one line each: Label | Amount | group",
      type: "textarea",
      wide: true,
      section: "Income & expenditure account",
      help: "Group is free text, e.g. Donations & subscriptions, Interest, Restricted fund, Other.",
    },
    {
      name: "expenditure",
      label: "Expenditure — one line each: Label | Amount | category | note",
      type: "textarea",
      wide: true,
      help: "Category must be one of: students, campus, alumni, admin. The note (optional) explains the item on the website.",
    },
    { name: "liabilities", label: "Funds / liabilities — Label | Amount | note", type: "textarea", wide: true, section: "Balance sheet" },
    { name: "assets", label: "Assets — Label | Amount | note", type: "textarea", wide: true },
    { name: "studentStory", label: "How this year's funds helped students (optional extra text)", type: "richtext", wide: true, section: "Story" },
    ORDER,
    PUBLISHED,
  ],
  columns: [
    { name: "label", label: "Year" },
    { name: "auditor", label: "Auditor" },
    { name: "published", label: "Published" },
  ],
  orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  publicPath: () => "/finance",
});

RESOURCES.push({
  key: "meetings",
  model: "meeting",
  label: "AGM & meetings",
  singular: "Meeting",
  description: "Annual General Meetings and other general meetings — notice, agenda, minutes, resolutions and reports — shown on the Governance & AGM page.",
  fields: [
    { name: "title", label: "Title (e.g. Annual General Meeting 2026)", type: "text", required: true, wide: true },
    {
      name: "kind",
      label: "Type",
      type: "select",
      options: [
        { value: "agm", label: "Annual General Meeting" },
        { value: "egm", label: "Extraordinary General Meeting" },
        { value: "other", label: "Other general meeting" },
      ],
      default: "agm",
    },
    { name: "date", label: "Date", type: "date" },
    { name: "time", label: "Time (e.g. 11:00 AM)", type: "text" },
    { name: "venue", label: "Venue (or online link description)", type: "text", wide: true },
    { name: "agenda", label: "Agenda", type: "richtext", wide: true, help: "One item per line as a numbered list works well." },
    { name: "noticeFile", label: "Meeting notice (PDF)", type: "file", wide: true },
    { name: "eventId", label: "Registration: link to an event with online registration (optional)", type: "select", optionsFrom: "events" },
    { name: "minutesFile", label: "Approved minutes (PDF)", type: "file", wide: true, section: "After the meeting", help: "Upload only approved minutes, with sensitive material removed." },
    { name: "resolutions", label: "Resolutions passed (summary)", type: "richtext", wide: true },
    { name: "reportFile", label: "Annual activity report (PDF)", type: "file", wide: true },
    { name: "membersOnly", label: "Show the documents only to signed-in members", type: "checkbox" },
    PUBLISHED,
  ],
  columns: [
    { name: "title", label: "Meeting" },
    { name: "date", label: "Date" },
    { name: "published", label: "Published" },
  ],
  orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  publicPath: () => "/governance",
});

export function getResource(key: string) {
  return RESOURCES.find((r) => r.key === key);
}
