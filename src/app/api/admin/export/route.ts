import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

function csv(v: unknown) {
  let s = v instanceof Date ? v.toISOString() : String(v ?? "");
  // Neutralise spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  if (!(await getAdmin())) return new Response("Unauthorised", { status: 401 });
  const type = new URL(req.url).searchParams.get("type");
  const rows: Record<string, unknown>[] =
    type === "messages"
      ? await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } })
      : await prisma.membershipApplication.findMany({ orderBy: { createdAt: "desc" } });
  const cols = rows[0] ? Object.keys(rows[0]) : ["id"];
  const body = [cols.map(csv).join(","), ...rows.map((r) => cols.map((c) => csv(r[c])).join(","))].join("\r\n");
  const name = type === "messages" ? "contact-messages" : "membership-applications";
  return new Response("﻿" + body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
