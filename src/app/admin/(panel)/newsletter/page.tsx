import { Download, Trash2 } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { CampaignForm } from "@/components/admin/CampaignForm";
import { removeSubscriber } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { emailConfigured } from "@/lib/email";
import { formatDate } from "@/lib/utils";

export default async function Newsletter() {
  const [active, inactive, recent, campaigns, memberEmails] = await Promise.all([
    prisma.subscriber.count({ where: { active: true } }),
    prisma.subscriber.count({ where: { active: false } }),
    prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.campaign.findMany({ orderBy: { sentAt: "desc" }, take: 20 }),
    prisma.member.count({ where: { status: { in: ["active", "lapsed"] }, email: { not: null } } }),
  ]);
  return (
    <>
      <PageHeader title="Newsletter" description="Send announcements by email to subscribers and members. Everyone gets an unsubscribe link.">
        <a href="/api/admin/export?type=subscribers" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy hover:bg-slate-50">
          <Download size={16} /> Export subscribers
        </a>
      </PageHeader>
      {!emailConfigured() && (
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Email sending is not set up yet. Add RESEND_API_KEY and EMAIL_FROM in the hosting environment (see the README). You can still collect subscribers.
        </p>
      )}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card>
          <h2 className="mb-4 font-serif text-xl text-navy">Write a newsletter</h2>
          <CampaignForm subscribers={active} members={memberEmails} />
        </Card>
        <div className="space-y-6">
          <Card>
            <p className="font-serif text-3xl text-navy">{active}</p>
            <p className="text-sm text-slate-500">Active subscribers{inactive ? ` · ${inactive} unsubscribed` : ""}</p>
            <ul className="mt-4 max-h-80 divide-y divide-slate-100 overflow-y-auto text-sm">
              {recent.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2 py-2">
                  <span className={s.active ? "truncate" : "truncate text-slate-400 line-through"}>{s.email}</span>
                  <ConfirmButton title="Remove" confirm={`Remove ${s.email}?`} action={removeSubscriber.bind(null, s.id)} className="rounded p-1 text-slate-400 hover:text-danger">
                    <Trash2 size={14} />
                  </ConfirmButton>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="mb-3 font-serif text-lg text-navy">Sent</h2>
            {campaigns.length ? (
              <ul className="space-y-3 text-sm">
                {campaigns.map((c) => (
                  <li key={c.id}>
                    <p className="font-medium text-slate-900">{c.subject}</p>
                    <p className="text-xs text-slate-500">
                      {formatDate(c.sentAt)} · {c.recipients} recipients · {c.audience}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">Nothing sent yet.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
