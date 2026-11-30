import Link from "next/link";
import { Download } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { StatusPill } from "@/components/admin/StatusPill";
import { prisma } from "@/lib/db";
import { cn, formatDate } from "@/lib/utils";

const TABS = ["all", "pending", "approved", "rejected"];

export default async function Applications({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status = "all", q = "" } = await searchParams;
  const where = {
    ...(status !== "all" ? { status } : {}),
    ...(q ? { OR: [{ fullName: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }, { batch: { contains: q, mode: "insensitive" as const } }] } : {}),
  };
  const rows = await prisma.membershipApplication.findMany({ where, orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title="Membership applications" description="Review applications submitted through the website.">
        <a href="/api/admin/export?type=applications" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy hover:bg-slate-50">
          <Download size={16} /> Export CSV
        </a>
      </PageHeader>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md bg-white p-1 shadow-sm">
          {TABS.map((t) => (
            <Link key={t} href={`/admin/applications?status=${t}`} className={cn("rounded px-3 py-1.5 text-sm capitalize", status === t ? "bg-navy text-white" : "text-slate-600 hover:bg-slate-100")}>
              {t}
            </Link>
          ))}
        </div>
        <form className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <input name="q" defaultValue={q} placeholder="Search name, email, batch" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </form>
      </div>
      <Card className="overflow-hidden !p-0">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Batch</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/admin/applications/${a.id}`} className="font-medium text-slate-900 hover:underline">
                        {a.fullName}
                      </Link>
                      <p className="text-xs text-slate-500">{a.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {a.institute} {a.batch} ({a.yearOfPassing})
                    </td>
                    <td className="px-4 py-3 text-slate-600">{a.category}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(a.createdAt)}</td>
                    <td className="px-4 py-3">
                      <StatusPill status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-12 text-center text-slate-500">No applications found.</p>
        )}
      </Card>
    </>
  );
}
