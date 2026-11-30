import { Download, Mail, MailOpen, Trash2 } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteMessage, setMessageRead } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function Messages() {
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHeader title="Contact messages" description="Messages sent through the Contact page.">
        <a href="/api/admin/export?type=messages" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy hover:bg-slate-50">
          <Download size={16} /> Export CSV
        </a>
      </PageHeader>
      {rows.length ? (
        <div className="space-y-3">
          {rows.map((m) => (
            <Card key={m.id} className={m.read ? "" : "border-l-4 !border-l-gold"}>
              <div className="flex flex-col justify-between gap-3 sm:flex-row">
                <div>
                  <p className={`text-slate-900 ${m.read ? "" : "font-semibold"}`}>{m.subject}</p>
                  <p className="text-sm text-slate-500">
                    {m.fullName} · <a href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`} className="text-navy hover:underline">{m.email}</a>
                    {m.phone && ` · ${m.phone}`} · {formatDate(m.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1 text-slate-500">
                  <ConfirmButton title={m.read ? "Mark unread" : "Mark read"} action={setMessageRead.bind(null, m.id, !m.read)} className="rounded p-2 hover:bg-slate-100">
                    {m.read ? <Mail size={16} /> : <MailOpen size={16} />}
                  </ConfirmButton>
                  <ConfirmButton title="Delete" confirm="Delete this message?" action={deleteMessage.bind(null, m.id)} className="rounded p-2 hover:bg-red-50 hover:text-danger">
                    <Trash2 size={16} />
                  </ConfirmButton>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">{m.message}</p>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <p className="py-8 text-center text-slate-500">No messages yet.</p>
        </Card>
      )}
    </>
  );
}
