import "server-only";
import { prisma } from "./db";

const pub = { published: true };

export const q = {
  milestones: () => prisma.milestone.findMany({ where: pub, orderBy: { order: "asc" } }),
  committee: () => prisma.committeeMember.findMany({ where: pub, orderBy: [{ order: "asc" }, { createdAt: "asc" }] }),
  events: (take?: number) => prisma.event.findMany({ where: pub, orderBy: [{ date: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }], take }),
  news: (take?: number) => prisma.newsPost.findMany({ where: pub, orderBy: [{ featured: "desc" }, { date: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }], take }),
  gallery: (take?: number) => prisma.galleryItem.findMany({ where: pub, orderBy: [{ order: "asc" }, { createdAt: "desc" }], take }),
  archive: () => prisma.archiveItem.findMany({ where: pub, orderBy: { order: "asc" } }),
  categories: () => prisma.membershipCategory.findMany({ where: pub, orderBy: { order: "asc" } }),
  faqs: () => prisma.faq.findMany({ where: pub, orderBy: { order: "asc" } }),
  cadet: () => prisma.cadetProgram.findMany({ where: pub, orderBy: { order: "asc" } }),
};
