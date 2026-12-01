import "server-only";
import { prisma } from "./db";

const pub = { published: true };

/** Public-site reads never take the whole page down: on a database error they log and return []. */
async function safe<T>(label: string, fn: () => Promise<T[]>): Promise<T[]> {
  try {
    return await fn();
  } catch (e) {
    console.error(`[queries] ${label} failed:`, (e as Error).message);
    return [];
  }
}

export const q = {
  milestones: () => safe("milestones", () => prisma.milestone.findMany({ where: pub, orderBy: { order: "asc" } })),
  /** Committee entries plus members marked "Show on the Executive Committee page", merged and ordered. */
  committee: async () => {
    const [entries, members] = await Promise.all([
      safe("committee", () => prisma.committeeMember.findMany({ where: pub, orderBy: [{ order: "asc" }, { createdAt: "asc" }] })),
      safe("committee-members", () => prisma.member.findMany({ where: { onCommittee: true, status: { not: "deceased" } }, orderBy: [{ committeeOrder: "asc" }, { fullName: "asc" }] })),
    ]);
    const fromMembers = members.map((m) => ({
      id: m.id,
      name: m.fullName,
      role: m.designation,
      group: m.committeeGroup,
      batch: [m.institute, m.batch].filter(Boolean).join(" "),
      bio: m.bio,
      photo: m.photo,
      email: m.showContact ? (m.email ?? "") : "",
      linkedin: m.linkedin,
      showOnHome: m.committeeGroup === "office",
      order: m.committeeOrder,
    }));
    return [...entries, ...fromMembers].sort((a, b) => a.order - b.order);
  },
  events: (take?: number) =>
    safe("events", () => prisma.event.findMany({ where: pub, orderBy: [{ date: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }], take })),
  news: (take?: number) =>
    safe("news", () =>
      prisma.newsPost.findMany({ where: pub, orderBy: [{ featured: "desc" }, { date: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }], take }),
    ),
  gallery: (take?: number) => safe("gallery", () => prisma.galleryItem.findMany({ where: pub, orderBy: [{ order: "asc" }, { createdAt: "desc" }], take })),
  archive: () => safe("archive", () => prisma.archiveItem.findMany({ where: pub, orderBy: { order: "asc" } })),
  categories: () => safe("categories", () => prisma.membershipCategory.findMany({ where: pub, orderBy: { order: "asc" } })),
  faqs: () => safe("faqs", () => prisma.faq.findMany({ where: pub, orderBy: { order: "asc" } })),
  cadet: () => safe("cadet", () => prisma.cadetProgram.findMany({ where: pub, orderBy: { order: "asc" } })),
};
