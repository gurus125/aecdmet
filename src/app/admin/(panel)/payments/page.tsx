import Link from "next/link";
import { Download } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/db";
import { razorpayConfigured } from "@/lib/razorpay";

export default async function Payments() {
  const rows = await prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 500 });
  const total = rows.filter((p) => p.status === "paid").reduce((a, p) => a + p.amount, 0) / 100;
  return (
    <>
      <PageHeader title="Payments" description="Membership fees paid online through Razorpay.">
        <a href="/api/admin/export?type=payments" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy hover:bg-slate-50">
          <Download size={16} /> Export CSV
        </a>
      </PageHeader>
      {!razorpayConfigured() && (
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Online payments are switched off. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in the hosting environment (see the README), then set an amount on each membership category.
        </p>
      )}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="font-serif text-3xl text-navy">₹{total.toLocaleString("en-IN")}</p>
          <p className="text-sm text-slate-500">Collected</p>
        </Card>
        <Card>
          <p className="font-serif text-3xl text-navy">{rows.filter((p) => p.status === "paid").length}</p>
          <p className="text-sm text-slate-500">Successful payments</p>
        </Card>
        <Card>
          <p className="font-serif text-3xl text-navy">{rows.filter((p) => p.status !== "paid").length}</p>
          <p className="text-sm text-slate-500">Started / failed</p>
        </Card>
      </div>
      <Card className="overflow-hidden !p-0">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Razorpay payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 text-slate-600">{p.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</td>
                    <td className="px-4 py-3">
                      {p.applicationId ? (
                        <Link href={`/admin/applications/${p.applicationId}`} className="font-medium text-slate-900 hover:underline">
                          {p.name}
                        </Link>
                      ) : (
                        p.name
                      )}
                      <p className="text-xs text-slate-500">{p.email}</p>
                    </td>
                    <td className="px-4 py-3">₹{(p.amount / 100).toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${p.status === "paid" ? "bg-emerald-50 text-emerald-700" : p.status === "failed" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"}`}
                      >
                        {p.status === "created" ? "started" : p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.paymentId ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-12 text-center text-slate-500">No payments yet.</p>
        )}
      </Card>
    </>
  );
}
