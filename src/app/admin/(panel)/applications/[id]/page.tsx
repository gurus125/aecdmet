import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Phone, Trash2, UserPlus } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { StatusPill } from "@/components/admin/StatusPill";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { inputCls } from "@/components/admin/FieldInput";
import { createMemberFromApplication, deleteApplication, setApplicationStatus } from "@/app/admin/actions";
import { PayLink } from "@/components/admin/PayLink";
import { prisma } from "@/lib/db";

export default async function Application({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await prisma.membershipApplication.findUnique({ where: { id } });
  if (!a) notFound();
  const rows: [string, string][] = [
    ["Email", a.email],
    ["Phone", a.phone],
    ["Institute", a.institute],
    ["Batch", a.batch],
    ["Year of passing", a.yearOfPassing],
    ["Profession", a.profession],
    ["Organisation", a.organisation || "—"],
    ["Country", a.country],
    ["Membership category", a.category],
    ["Received", a.createdAt.toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" })],
  ];
  return (
    <>
      <Link href="/admin/applications" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy">
        <ArrowLeft size={14} /> Applications
      </Link>
      <PageHeader title={a.fullName}>
        <StatusPill status={a.status} />
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-slate-500">{k}</dt>
                <dd className="mt-0.5 text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
          {a.additional && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <p className="text-xs text-slate-500">Additional information</p>
              <p className="mt-1 whitespace-pre-line text-slate-900">{a.additional}</p>
            </div>
          )}
          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-6">
            <a href={`mailto:${a.email}`} className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm text-navy hover:bg-slate-50">
              <Mail size={15} /> Email applicant
            </a>
            <a href={`tel:${a.phone}`} className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm text-navy hover:bg-slate-50">
              <Phone size={15} /> Call
            </a>
          </div>
        </Card>
        <Card>
          <form action={setApplicationStatus.bind(null, a.id)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Status</label>
              <select name="status" defaultValue={a.status} className={inputCls}>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Internal notes</label>
              <textarea name="adminNotes" defaultValue={a.adminNotes} rows={5} className={inputCls} />
            </div>
            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input type="checkbox" name="notify" className="mt-0.5 h-4 w-4 accent-navy" />
              Email the applicant if the status changes to approved/rejected
            </label>
            <button className="w-full rounded-md bg-navy py-2.5 text-sm font-medium text-white hover:bg-navy-soft">Save</button>
          </form>
          <div className="mt-6 border-t border-slate-100 pt-6">
            <h3 className="mb-2 font-medium text-slate-900">Member register</h3>
            {a.memberId ? (
              <Link href={`/admin/members/${a.memberId}`} className="text-sm text-navy hover:underline">
                Open member record →
              </Link>
            ) : (
              <ConfirmButton
                action={createMemberFromApplication.bind(null, a.id)}
                className="w-full justify-center rounded-md border border-navy py-2 text-sm text-navy hover:bg-navy hover:text-white"
              >
                <UserPlus size={15} /> Approve &amp; create member record
              </ConfirmButton>
            )}
          </div>
          {a.amount > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <h3 className="mb-2 font-medium text-slate-900">Membership fee</h3>
              <p className="text-sm">
                ₹{a.amount.toLocaleString("en-IN")} ·{" "}
                {a.paid ? <span className="font-medium text-emerald-700">Paid online</span> : <span className="text-amber-700">Not paid</span>}
              </p>
              {!a.paid && <PayLink applicationId={a.id} />}
            </div>
          )}
          <ConfirmButton
            confirm="Delete this application permanently?"
            action={deleteApplication.bind(null, a.id)}
            className="mt-4 w-full justify-center rounded-md py-2 text-sm text-danger hover:bg-red-50"
          >
            <Trash2 size={15} /> Delete application
          </ConfirmButton>
        </Card>
      </div>
    </>
  );
}
