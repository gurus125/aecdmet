import "server-only";
import { cache } from "react";
import { prisma } from "./db";
import type { Field } from "./fields";

export type SettingsGroup = {
  key: string;
  label: string;
  description: string;
  fields: Field[];
};

/**
 * Every editable piece of site copy lives here. Defaults are the approved text from the design;
 * empty defaults mean "not supplied yet" — the site hides that block until an admin fills it in.
 */
export const SETTINGS_GROUPS: SettingsGroup[] = [
  {
    key: "general",
    label: "General",
    description: "Name, tagline and footer text used across the site.",
    fields: [
      { name: "siteName", label: "Association name", type: "text", default: "Association of Ex-Cadets of DMET Kolkata" },
      { name: "shortName", label: "Short name", type: "text", default: "AEC-DMET" },
      {
        name: "tagline",
        label: "Tagline",
        type: "textarea",
        default:
          "Connecting generations of DMET ex-cadets through a shared legacy of maritime engineering, professional excellence and lifelong association.",
      },
      { name: "dmetDay", label: "DMET Day", type: "text", default: "14 December" },
      { name: "logo", label: "Logo (optional — replaces the text wordmark)", type: "image", default: "" },
      {
        name: "announcement",
        label: "Announcement bar — text (leave blank to hide)",
        type: "text",
        default: "",
        help: "Shown in a gold strip at the top of every page, e.g. “DMET Day 2026 on 14 December — registrations open”. Visitors can dismiss it; changing the text shows it again.",
      },
      { name: "announcementLink", label: "Announcement bar — link (optional, e.g. /events or https://…)", type: "text", default: "" },
      { name: "announcementLabel", label: "Announcement bar — link text", type: "text", default: "Learn more" },
    ],
  },
  {
    key: "home",
    label: "Home page",
    description: "Hero banner, background video, statistics and the President's message.",
    fields: [
      { name: "heroEyebrow", label: "Hero eyebrow", type: "text", default: "Association of Ex-Cadets of DMET Kolkata" },
      { name: "heroTitle1", label: "Hero title — line 1", type: "text", default: "United by Heritage." },
      { name: "heroTitle2", label: "Hero title — line 2 (italic)", type: "text", default: "Connected by the Sea." },
      {
        name: "heroSubtitle",
        label: "Hero text",
        type: "textarea",
        default:
          "Connecting generations of DMET ex-cadets through a shared legacy of maritime engineering, professional excellence and lifelong association.",
      },
      {
        name: "heroVideo",
        label: "Hero background video (MP4/WebM upload or URL)",
        type: "video",
        default: "",
        help: "Plays muted on a loop behind the hero. Leave empty to use the animated sea illustration.",
      },
      { name: "heroImage", label: "Hero background photo (used if no video)", type: "image", default: "" },
      { name: "fact1Value", label: "Fact 1 — value", type: "text", default: "10 August 1949" },
      { name: "fact1Label", label: "Fact 1 — label", type: "text", default: "DMET began operating" },
      { name: "fact2Value", label: "Fact 2 — value", type: "text", default: "14 December" },
      { name: "fact2Label", label: "Fact 2 — label", type: "text", default: "Celebrated as DMET Day" },
      { name: "fact3Value", label: "Fact 3 — value", type: "text", default: "IMU Kolkata Campus" },
      { name: "fact3Label", label: "Fact 3 — label", type: "text", default: "The institute today" },
      { name: "aboutImage", label: "About section photo (portrait 4:5)", type: "image", default: "" },
      { name: "communityImage1", label: "Alumni community photo", type: "image", default: "" },
      { name: "cadetImage", label: "Cadet support photo (landscape)", type: "image", default: "" },
      {
        name: "statExCadets",
        label: "Statistic: number of ex-cadets (verified only — leave blank to hide)",
        type: "text",
        default: "",
      },
      { name: "statCountries", label: "Statistic: countries represented", type: "text", default: "" },
      { name: "statYears", label: "Statistic: years of legacy", type: "text", default: "" },
      { name: "presidentMessage", label: "President's message", type: "richtext", default: "" },
      { name: "presidentName", label: "President's name", type: "text", default: "" },
      { name: "presidentPhoto", label: "President's photograph", type: "image", default: "" },
      { name: "presidentSignature", label: "President's signature (transparent PNG)", type: "image", default: "" },
    ],
  },
  {
    key: "about",
    label: "About page",
    description: "Who we are, vision, mission and objectives.",
    fields: [
      {
        name: "intro1",
        label: "Introduction paragraph",
        type: "textarea",
        default:
          "The Association of Ex-Cadets of DMET Kolkata brings together generations of former cadets connected through the heritage of the Directorate of Marine Engineering Training.",
      },
      {
        name: "intro2",
        label: "Second paragraph",
        type: "textarea",
        default:
          "Built around a shared professional identity and institutional legacy, the association seeks to strengthen connections among alumni and support the continuing maritime engineering community.",
      },
      {
        name: "associationHistory",
        label: "The association's own history (founding, registration, milestones)",
        type: "richtext",
        default: "",
      },
      { name: "aboutImage", label: "Association gathering photograph", type: "image", default: "" },
      { name: "vision", label: "Vision statement", type: "textarea", default: "" },
      { name: "mission", label: "Mission statement", type: "textarea", default: "" },
      { name: "objectives", label: "Objectives (one per line)", type: "textarea", default: "" },
    ],
  },
  {
    key: "history",
    label: "History page",
    description: "Narrative of DMET's institutional history. Milestones and archive items are managed separately.",
    fields: [
      {
        name: "narrative",
        label: "Introduction",
        type: "textarea",
        default:
          "On 10 August 1949, the Directorate of Marine Engineering Training began operating in Kolkata. Over the decades that followed, the institute evolved — becoming MERI in 1995 and, with the establishment of Indian Maritime University in 2008, part of the university structure. Today it continues as the IMU Kolkata Campus.",
      },
      { name: "extended", label: "Extended history", type: "richtext", default: "" },
      { name: "heroImage", label: "Page banner photograph", type: "image", default: "" },
    ],
  },
  {
    key: "membership",
    label: "Membership",
    description: "Eligibility, benefits, process and whether the online application is open.",
    fields: [
      { name: "applicationsOpen", label: "Online application form is open", type: "checkbox", default: "true" },
      { name: "eligibility", label: "Eligibility criteria (one per line)", type: "textarea", default: "" },
      { name: "benefits", label: "Membership benefits (one per line)", type: "textarea", default: "" },
      { name: "process", label: "Application steps (one per line)", type: "textarea", default: "" },
      { name: "heroImage", label: "Page banner photograph", type: "image", default: "" },
    ],
  },
  {
    key: "cadet",
    label: "Cadet support",
    description: "Introduction and photographs for the Cadet Support page. Programmes are managed separately.",
    fields: [
      {
        name: "intro",
        label: "Introduction",
        type: "textarea",
        default:
          "Generations of DMET ex-cadets have built careers across the maritime industry. The association sees a natural role in connecting that experience with the cadets who are preparing to follow them.",
      },
      { name: "details", label: "Programme description", type: "richtext", default: "" },
      { name: "image", label: "Mentorship photograph", type: "image", default: "" },
    ],
  },
  {
    key: "contact",
    label: "Contact & social",
    description: "Official contact details, map and social media links (shown in the footer and Contact page).",
    fields: [
      { name: "email", label: "Email", type: "text", default: "" },
      { name: "phone", label: "Phone", type: "text", default: "" },
      { name: "address", label: "Postal address", type: "textarea", default: "" },
      {
        name: "mapEmbed",
        label: "Google Maps embed URL",
        type: "url",
        default: "",
        help: "In Google Maps: Share → Embed a map → copy only the src=\"…\" URL.",
      },
      { name: "facebook", label: "Facebook URL", type: "url", default: "" },
      { name: "linkedin", label: "LinkedIn URL", type: "url", default: "" },
      { name: "instagram", label: "Instagram URL", type: "url", default: "" },
      { name: "youtube", label: "YouTube URL", type: "url", default: "" },
      { name: "x", label: "X / Twitter URL", type: "url", default: "" },
      { name: "whatsapp", label: "WhatsApp group / number link", type: "url", default: "" },
    ],
  },
];

SETTINGS_GROUPS.push({
  key: "notifications",
  label: "Email & notifications",
  description:
    "Who is emailed about new applications, messages, payments and registrations. Email sending needs RESEND_API_KEY and EMAIL_FROM to be set in the hosting environment.",
  fields: [
    {
      name: "notifyEmails",
      label: "Notification emails (comma-separated)",
      type: "text",
      default: "",
      help: "Leave blank to use the contact email from Contact & social.",
    },
    { name: "confirmApplicant", label: "Email applicants a confirmation when they apply", type: "checkbox", default: "true" },
    { name: "confirmContact", label: "Email a copy/acknowledgement to people who use the contact form", type: "checkbox", default: "true" },
    {
      name: "newsletterFooter",
      label: "Newsletter footer text",
      type: "textarea",
      default: "You are receiving this because you subscribed to updates from the Association of Ex-Cadets of DMET Kolkata.",
    },
  ],
});

SETTINGS_GROUPS.push({
  key: "governance",
  label: "Governance & AGM",
  description: "Text for the Governance & AGM page. Meetings and their documents are managed under AGM & meetings.",
  fields: [
    {
      name: "intro",
      label: "Introduction",
      type: "textarea",
      default:
        "Strong governance is central to trust. The association is run by its elected office-bearers and Executive Committee, accountable to its members through the Annual General Meeting and an independent annual audit — as provided by its constitution.",
    },
    {
      name: "registration",
      label: "Legal status",
      type: "text",
      default: "A society registered under the West Bengal Societies Registration Act, 1961.",
    },
    { name: "constitutionFile", label: "Constitution / bye-laws (PDF, publish only if authorised)", type: "file", default: "" },
    {
      name: "roles",
      label: "Roles & responsibilities — one per line: Role | Responsibility",
      type: "textarea",
      default: [
        "President | Provides leadership, chairs meetings and represents the association as authorised.",
        "Vice President | Supports the President and undertakes delegated responsibilities.",
        "Secretary | Coordinates administration, notices, records, correspondence and meeting minutes.",
        "Joint Secretary | Assists the Secretary and coordinates assigned workstreams.",
        "Treasurer | Maintains financial records, budgets, statements and reporting processes.",
        "Executive Committee | Oversees programmes, decisions and implementation as provided by the constitution.",
        "Advisory group | Provides non-binding expertise and guidance, where established.",
        "Batch / regional representatives | Support communication and engagement within approved groups, where established.",
      ].join("\n"),
    },
    {
      name: "elections",
      label: "Elections & nominations",
      type: "richtext",
      default:
        "Office-bearers and Executive Committee members are elected as provided by the association's constitution. When an election is due, the notice, timetable and nomination procedure are published on this page and sent to members.",
    },
    {
      name: "questions",
      label: "Member questions & submissions",
      type: "richtext",
      default:
        "Members may send questions or formal submissions for the Annual General Meeting to the Secretary in advance, using the [contact form](/contact) or the association's official email. Please include your name, batch and membership number.",
    },
    {
      name: "note",
      label: "Governance note",
      type: "textarea",
      default:
        "This website does not create any powers or voting rights. Decisions are taken as provided by the association's constitution; online voting, polls or electronic approvals will be introduced only after constitutional and legal review and approval of a secure process.",
    },
  ],
});

export type Settings = Record<string, Record<string, string>>;

export const getSettings = cache(async (): Promise<Settings> => {
  let rows: { key: string; value: string }[] = [];
  try {
    rows = await prisma.setting.findMany();
  } catch (e) {
    // Database unreachable or not set up: render the site with default copy instead of crashing.
    console.error("[settings] could not load settings, using defaults:", (e as Error).message);
  }
  const map = new Map(rows.map((r) => [r.key, r.value]));
  const out: Settings = {};
  for (const g of SETTINGS_GROUPS) {
    out[g.key] = {};
    for (const f of g.fields) {
      const k = `${g.key}.${f.name}`;
      out[g.key][f.name] = map.has(k) ? map.get(k)! : (f.default ?? "");
    }
  }
  return out;
});
