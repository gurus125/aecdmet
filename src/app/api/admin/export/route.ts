import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";

export const runtime = "nodejs";

const MEMBER_COLS = [
  ["membershipNo", "Membership No"],
  ["fullName", "Full Name"],
  ["designation", "Designation"],
  ["category", "Category"],
  ["status", "Status"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["institute", "Institute"],
  ["batch", "Batch"],
  ["yearOfPassing", "Year of Passing"],
  ["profession", "Profession"],
  ["organisation", "Organisation"],
  ["city", "City"],
  ["country", "Country"],
  ["address", "Address"],
  ["linkedin", "LinkedIn"],
  ["joinedOn", "Joined On"],
  ["validUntil", "Valid Until"],
  ["feePaid", "Fee Paid"],
  ["notes", "Notes"],
] as const;

function file(name: string, body: string, type = "text/csv; charset=utf-8") {
  return new Response(body, {
    headers: { "Content-Type": type, "Content-Disposition": `attachment; filename="${name}-${new Date().toISOString().slice(0, 10)}.${type.includes("json") ? "json" : "csv"}"` },
  });
}

function generic(rows: Record<string, unknown>[], omit: string[] = []) {
  const cols = rows[0] ? Object.keys(rows[0]).filter((c) => !omit.includes(c)) : ["id"];
  return toCsv([cols, ...rows.map((r) => cols.map((c) => r[c]))]);
}

export async function GET(req: Request) {
  if (!(await getAdmin())) return new Response("Unauthorised", { status: 401 });
  const sp = new URL(req.url).searchParams;
  const type = sp.get("type");

  switch (type) {
    case "members": {
      const rows = await prisma.member.findMany({ orderBy: { fullName: "asc" } });
      return file("members", toCsv([MEMBER_COLS.map((c) => c[1]), ...rows.map((r) => MEMBER_COLS.map(([k]) => (k === "feePaid" ? (r.feePaid ? "Yes" : "No") : r[k])))]));
    }
    case "members-template":
      return file(
        "members-template",
        toCsv([
          MEMBER_COLS.map((c) => c[1]),
          ["AEC/001", "Example Name", "Life Member", "Life", "active", "name@example.com", "+91 98300 00000", "DMET", "1985", "1989", "Chief Engineer", "Example Shipping", "Kolkata", "India", "", "", "01/04/2020", "", "Yes", "Delete this example row"],
        ]),
      );
    case "messages":
      return file("contact-messages", generic(await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } })));
    case "payments":
      return file("payments", generic((await prisma.payment.findMany({ orderBy: { createdAt: "desc" } })).map((p) => ({ ...p, amount: p.amount / 100 }))));
    case "subscribers":
      return file("subscribers", generic(await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } }), ["token"]));
    case "rsvps": {
      const eventId = sp.get("event") ?? undefined;
      const rows = await prisma.rsvp.findMany({ where: { eventId }, include: { event: { select: { title: true } } }, orderBy: { createdAt: "asc" } });
      return file(
        "registrations",
        toCsv([
          ["Event", "Name", "Email", "Phone", "Batch", "Guests", "Note", "Registered"],
          ...rows.map((r) => [r.event.title, r.fullName, r.email, r.phone, r.batch, r.guests, r.note, r.createdAt]),
        ]),
      );
    }
    case "backup": {
      // Full JSON backup of all content and submissions (passwords and secret tokens excluded)
      const [settings, members, applications, payments, messages, events, gallery, news, committee, milestones, archive, categories, faqs, cadet, rsvps, subscribers, campaigns] =
        await Promise.all([
          prisma.setting.findMany(),
          prisma.member.findMany({ omit: { passwordHash: true, tokenHash: true, tokenExpires: true } }),
          prisma.membershipApplication.findMany({ omit: { payToken: true } }),
          prisma.payment.findMany(),
          prisma.contactMessage.findMany(),
          prisma.event.findMany(),
          prisma.galleryItem.findMany(),
          prisma.newsPost.findMany(),
          prisma.committeeMember.findMany(),
          prisma.milestone.findMany(),
          prisma.archiveItem.findMany(),
          prisma.membershipCategory.findMany(),
          prisma.faq.findMany(),
          prisma.cadetProgram.findMany(),
          prisma.rsvp.findMany(),
          prisma.subscriber.findMany({ omit: { token: true } }),
          prisma.campaign.findMany(),
        ]);
      const body = JSON.stringify(
        { exportedAt: new Date(), settings, members, applications, payments, messages, events, gallery, news, committee, milestones, archive, categories, faqs, cadet, rsvps, subscribers, campaigns },
        null,
        1,
      );
      return file("aecdmet-backup", body, "application/json");
    }
    default:
      return file("membership-applications", generic(await prisma.membershipApplication.findMany({ orderBy: { createdAt: "desc" } }), ["payToken"]));
  }
}
