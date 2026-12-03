import Link from "next/link";
import { Check, ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { CopyUrl } from "@/components/admin/MediaLibrary";
import { approveCommitteeSubmission, newCommitteeFormLink, rejectCommitteeSubmission, toggleCommitteeForm } from "@/app/admin/actions";
import { committeeFormConfig } from "@/lib/committeeForm";
import { prisma } from "@/lib/db";
import { img } from "@/lib/img";
import { siteOrigin } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import { inputCls } from "@/components/admin/FieldInput";

export default async function CommitteeSubmissions() {
  const [cfg, origin, pending, recent] = await Promise.all([
    committeeFormConfig(),
    siteOrigin(),
    prisma.committeeSubmission.findMany({ where: { status: "pending" }, orderBy: { createdAt: "desc" } }),
    prisma.committeeSubmission.findMany({ where: { status: "approved" }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  const link = `${origin}/committee/update?key=${cfg.key}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(`Dear committee members, please add your details and photograph for the AEC-DMET website using this private link:\n${link}`)}`;

  return (
    <>
      <PageHeader title="Committee submissions" description="Committee members send their own details and photo through a private form. Nothing is published until you approve it." />

      <Card className="mb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-900">
              Private form link{" "}
              <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${cfg.open ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{cfg.open ? "Open" : "Closed"}</span>
            </p>
            <p className="mt-1 text-sm text-slate-500">Share this only with committee members (e.g. in the committee WhatsApp group).</p>
            <p className="mt-3 truncate rounded bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">{link}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CopyUrl url={link} />
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-3 py-2 text-xs font-medium text-white">
              Share on WhatsApp
            </a>
            <a href={link} target="_blank" className="inline-flex items-center gap-1.5 text-xs text-navy hover:underline">
              <ExternalLink size={13} /> Open form
            </a>
            <ConfirmButton action={toggleCommitteeForm.bind(null, !cfg.open)} className="rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50">
              {cfg.open ? "Close form" : "Open form"}
            </ConfirmButton>
            <ConfirmButton
              confirm="Create a new link? The old link will stop working immediately."
              action={newCommitteeFormLink}
              className="rounded-md border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={13} /> New link
            </ConfirmButton>
          </div>
        </div>
      </Card>

      <h2 className="mb-3 font-serif text-xl text-navy">Waiting for review ({pending.length})</h2>
      {pending.length ? (
        <div className="space-y-4">
          {pending.map((s) => (
            <Card key={s.id}>
              <div className="flex flex-col gap-6 md:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {s.photo && <img src={img(s.photo, 384)} alt={s.fullName} className="h-44 w-36 shrink-0 bg-slate-200 object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tracking-wider text-gold-ink uppercase">{s.designation}</p>
                  <p className="mt-1 font-serif text-2xl text-navy">{s.fullName}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {[s.institute, s.batch, s.yearOfPassing && `(${s.yearOfPassing})`].filter(Boolean).join(" ")}
                    {s.profession && ` · ${s.profession}`}
                    {s.organisation && `, ${s.organisation}`}
                    {s.city && ` · ${s.city}`}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {s.email}
                    {s.phone && ` · ${s.phone}`}
                    {s.linkedin && (
                      <>
                        {" · "}
                        <a href={s.linkedin} target="_blank" rel="noopener noreferrer" className="text-navy hover:underline">
                          LinkedIn
                        </a>
                      </>
                    )}{" "}
                    · sent {formatDate(s.createdAt)}
                  </p>
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">{s.bio}</p>
                </div>
                <form action={approveCommitteeSubmission.bind(null, s.id)} className="w-full shrink-0 space-y-3 md:w-56">
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Show in section</label>
                    <select name="committeeGroup" defaultValue={/member/i.test(s.designation) ? "member" : "office"} className={inputCls}>
                      <option value="office">Office-bearers</option>
                      <option value="member">Committee members</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-500">Order (lower first)</label>
                    <input name="committeeOrder" type="number" defaultValue={0} className={inputCls} />
                  </div>
                  <button className="flex w-full items-center justify-center gap-2 rounded-md bg-navy py-2.5 text-sm font-medium text-white hover:bg-navy-soft">
                    <Check size={15} /> Approve &amp; publish
                  </button>
                  <ConfirmButton
                    confirm={`Reject and delete ${s.fullName}'s submission?`}
                    action={rejectCommitteeSubmission.bind(null, s.id)}
                    className="w-full justify-center rounded-md py-2 text-sm text-danger hover:bg-red-50"
                  >
                    <Trash2 size={15} /> Reject
                  </ConfirmButton>
                </form>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <p className="py-6 text-center text-slate-500">No submissions waiting. Share the link above with your committee.</p>
        </Card>
      )}

      {recent.length > 0 && (
        <>
          <h2 className="mb-3 mt-10 font-serif text-xl text-navy">Recently approved</h2>
          <Card className="!p-0">
            <ul className="divide-y divide-slate-100 text-sm">
              {recent.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-3">
                  <span>
                    <span className="font-medium text-slate-900">{s.fullName}</span> <span className="text-slate-500">· {s.designation}</span>
                  </span>
                  {s.memberId && (
                    <Link href={`/admin/members/${s.memberId}`} className="text-navy hover:underline">
                      Edit member record →
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}
    </>
  );
}
