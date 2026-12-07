/**
 * Seeds factual content from the approved design and creates the first admin.
 *   npm run setup            → schema + seed
 *   SEED_DEMO=1 npm run db:seed → also adds clearly-labelled SAMPLE events/news for previewing layouts
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CONTENT_MARKER, FAQS, SETTINGS_CONTENT } from "./content";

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

  // Website copy from the strategy blueprint — applied once, only to blank fields, never overwriting admin edits
  if (!(await prisma.setting.findUnique({ where: { key: CONTENT_MARKER } }))) {
    let filled = 0;
    for (const [key, value] of Object.entries(SETTINGS_CONTENT)) {
      const cur = await prisma.setting.findUnique({ where: { key } });
      if (cur && cur.value.trim()) continue;
      await prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
      filled++;
    }
    let faqs = 0;
    if ((await prisma.faq.count()) === 0) {
      await prisma.faq.createMany({ data: FAQS.map((f, i) => ({ ...f, order: i * 10 })) });
      faqs = FAQS.length;
    }
    await prisma.setting.create({ data: { key: CONTENT_MARKER, value: new Date().toISOString() } });
    console.log(`✓ blueprint content: ${filled} empty fields filled, ${faqs} FAQs added`);
  }

  // Audited accounts, FY 2025–26 — figures transcribed from the Independent Auditors' Report by
  // Rana Basu & Co. (FRN 323413E, UDIN 26051388MXZVCD2706) dated 03/08/2026.
  if ((await prisma.financialYear.count()) === 0) {
    await prisma.financialYear.create({
      data: {
        label: "2025–26",
        periodEnd: new Date("2026-03-31T00:00:00Z"),
        auditor: "Rana Basu & Co., Chartered Accountants",
        auditorFrn: "323413E",
        udin: "26051388MXZVCD2706",
        auditDate: new Date("2026-08-03T00:00:00Z"),
        registration:
          "Association of Ex-Cadets of Directorate of Marine Engineering Training — a Society registered under the West Bengal Societies Registration Act, 1961.",
        opinion:
          "In our opinion the accompanying financial statements give a true and fair view of the financial position of the Association as at March 31, 2026, and of the financial performance for the year then ended … in accordance with the Accounting Standards issued by the Institute of Chartered Accountants of India (ICAI).",
        income: [
          "Donations for College Day celebration | 695668 | Donations & subscriptions",
          "Contributions from participants for the AGM | 21102 | Donations & subscriptions",
          "IMU Cadet Tech Presentation | 12000 | Donations & subscriptions",
          "Interest on fixed deposit | 35500 | Interest",
          "Interest on savings account | 7804 | Interest",
          "NVR Sharma Prize Fund utilised | 20000 | Restricted fund",
          "Miscellaneous income | 1 | Other",
        ].join("\n"),
        expenditure: [
          "Prize money, including memorial prizes | 63000 | students | Prizes and memorial awards for cadets. The NVR Sharma Prize Fund (₹20,000) was awarded in full this year.",
          "Technical Paper Meet — sponsorship to IMU | 50000 | students | Sponsorship paid to IMU for the Technical Paper Meet.",
          "Technical Paper Meet — expenses | 40092 | students | Organising costs of the Technical Paper Meet.",
          "Donation for Tempest college fest | 25000 | students | Support for the students' college fest.",
          "Payment to IMU for Hackathon | 20000 | students | Support for the hackathon held through IMU.",
          "College Day celebrations | 466748 | campus | The annual College Day celebration, funded largely by donations received specifically for it.",
          "DMET cricket match | 112285 | alumni",
          "Paid to NMDC for National Maritime Day | 20000 | alumni",
          "Sponsoring an ex-cadet in a marathon | 25000 | alumni",
          "Felicitation | 10290 | alumni",
          "AGM expenses | 50030 | admin",
          "Executive Committee meeting expenses | 1898 | admin",
          "Filing fees & expenses — return | 9000 | admin",
          "Audit fees | 2360 | admin",
        ].join("\n"),
        liabilities: [
          "Capital fund — balance as per last account | 909766.73",
          "Less: excess of expenditure over income for the year | -103628",
          "NVR Sharma Prize Donation fund — as per last account | 20000",
          "Less: prize awarded during the year | -20000",
        ].join("\n"),
        assets: [
          "Fixed deposit with Axis Bank | 500000 | Investment",
          "Balance at Axis Bank | 237462.73 | Cash & bank",
          "Cash in hand | 68676 | Cash & bank",
        ].join("\n"),
        order: 0,
      },
    });
    console.log("✓ financial year 2025–26");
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
