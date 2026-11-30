/**
 * Seeds factual content from the approved design and creates the first admin.
 *   npm run setup            → schema + seed
 *   SEED_DEMO=1 npm run db:seed → also adds clearly-labelled SAMPLE events/news for previewing layouts
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const MILESTONES = [
  { year: "1949", title: "DMET Begins Its Journey", summary: "DMET began operating on 10 August 1949." },
  { year: "1995", title: "Evolution into MERI", summary: "The Kolkata institute became MERI." },
  { year: "2008", title: "Integration with IMU", summary: "Indian Maritime University was established and the institute became part of the university structure." },
  { year: "2010", title: "Diamond Jubilee", summary: "DMET/MERI marked its Diamond Jubilee on 14 December 2010." },
  { year: "Today", title: "Continuing the Legacy", summary: "Present-day generations continue the maritime engineering tradition." },
];

const CADET = [
  ["Mentorship", "Guidance from experienced alumni for cadets preparing for careers at sea and ashore."],
  ["Career Guidance", "Perspectives on career paths across the maritime industry, shared by those who have walked them."],
  ["Industry Experience", "Insight into professional practice drawn from alumni working across the industry."],
  ["Technical Knowledge Sharing", "Knowledge-sharing sessions and technical discussions on marine engineering practice."],
  ["Scholarships and Awards", "Recognition of cadets' achievements — and scholarships, where offered by the association."],
  ["Alumni–Cadet Interaction", "Occasions for present cadets and ex-cadets to meet, exchange and learn from one another."],
];

async function main() {
  if ((await prisma.milestone.count()) === 0) {
    await prisma.milestone.createMany({ data: MILESTONES.map((m, i) => ({ ...m, order: i * 10 })) });
    console.log("✓ milestones");
  }
  if ((await prisma.cadetProgram.count()) === 0) {
    await prisma.cadetProgram.createMany({ data: CADET.map(([title, description], i) => ({ title, description, order: i * 10 })) });
    console.log("✓ cadet programmes");
  }

  // First admin comes from ADMIN_EMAIL / ADMIN_PASSWORD. It is created whenever no admin with that email
  // exists yet; an existing account's password is never overwritten (change it in Admin → Admins & password).
  const live = process.env.NODE_ENV === "production" || !!process.env.VERCEL;
  const envEmail = (process.env.ADMIN_EMAIL ?? "").trim().replace(/^["']|["']$/g, "").toLowerCase();
  const envPassword = (process.env.ADMIN_PASSWORD ?? "").trim().replace(/^["']|["']$/g, "");
  const admins = await prisma.adminUser.count();
  if (envEmail && envPassword) {
    if (!(await prisma.adminUser.findUnique({ where: { email: envEmail } }))) {
      await prisma.adminUser.create({ data: { email: envEmail, name: "Administrator", passwordHash: await bcrypt.hash(envPassword, 12) } });
      console.log(`✓ admin created: ${envEmail}`);
    } else {
      console.log(`✓ admin ${envEmail} already exists (password unchanged)`);
    }
  } else if (admins === 0 && live) {
    console.warn("! No admin created: set ADMIN_EMAIL and ADMIN_PASSWORD environment variables and redeploy.");
  } else if (admins === 0) {
    await prisma.adminUser.create({
      data: { email: "admin@example.com", name: "Administrator", passwordHash: await bcrypt.hash("change-this-password", 12) },
    });
    console.log("✓ local admin created: admin@example.com / change-this-password");
  }

  if (process.env.SEED_DEMO === "1" && (await prisma.event.count()) === 0) {
    const note = "SAMPLE CONTENT — replace or delete this from the admin panel.";
    const ev = [
      ["sample-dmet-day", "Sample: DMET Day Celebrations", "dmet-day", "/art/vessel-profile.svg"],
      ["sample-technical-paper-meet", "Sample: Technical Paper Meet", "technical-paper-meet", "/art/chart.svg"],
      ["sample-alumni-reunion", "Sample: Alumni Reunion", "alumni-reunions", "/art/propeller.svg"],
    ];
    for (const [slug, title, category, cover] of ev) {
      await prisma.event.create({ data: { slug, title, category, cover, summary: note, body: note, venue: "Kolkata", featured: slug === "sample-dmet-day" } });
    }
    const nw = [
      ["sample-announcement", "Sample: Announcement headline", "announcements"],
      ["sample-association-news", "Sample: Association news headline", "association-news"],
      ["sample-events-news", "Sample: Events news headline", "events"],
    ];
    for (const [slug, title, category] of nw) {
      await prisma.newsPost.create({ data: { slug, title, category, excerpt: note, body: note } });
    }
    for (const [i, role] of ["President", "Secretary", "Treasurer"].entries()) {
      await prisma.committeeMember.create({ data: { name: "Name to be confirmed", role, group: "office", bio: note, showOnHome: true, order: i * 10 } });
    }
    console.log("✓ sample content");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
