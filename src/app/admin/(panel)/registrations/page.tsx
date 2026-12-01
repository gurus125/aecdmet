import Link from "next/link";
import { Download, Trash2 } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteRsvp } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function Registrations({ searchParams }: { searchParams: Promise<{ event?: string }> }) {
  const { event } = await searchParams;
  const events = await prisma.event.findMany({
    where: { OR: [{ rsvpEnabled: true }, { rsvps: { some: {} } }] },
    orderBy: [{ date: { sort: "desc", nulls: "last" } }],
    include: { _count: { select: { rsvps: true } }, rsvps: { select: { guests: true } } },
  });
  const current = events.find((e) => e.id === event) ?? events[0];
  const rows = current ? await prisma.rsvp.findMany({ where: { eventId: current.id }, orderBy: { createdAt: "asc" } }) : [];
  const people = rows.length + rows.reduce((a, r) => a + r.guests, 0);

  return (
    <>
      <PageHeader title="Event registrations" description="People who registered online. Turn on registration for an event under Events → Edit → Registration.">
        {current && (
          <a href={`/api/admin/export?type=rsvps&event=${current.id}`} className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy hover:bg-slate-50">
            <Download size={16} /> Export CSV
          </a>
        )}
      </PageHeader>
      {events.length ? (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            {events.map((e) => (
              <Link
                key={e.id}
                href={`/admin/registrations?event=${e.id}`}
                className={`rounded-md border px-3 py-2 text-sm ${e.id === current?.id ? "border-navy bg-navy text-white" : "border-slate-200 bg-white text-slate-700 hover:border-navy"}`}
              >
                {e.title} <span className="opacity-60">({e._count.rsvps + e.rsvps.reduce((a, r) => a + r.guests, 0)})</span>
              </Link>
            ))}
          </div>
          {current && (
            <Card className="overflow-hidden !p-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
                <p className="font-medium text-slate-900">
                  {current.title} {current.date && <span className="font-normal text-slate-500">· {formatDate(current.date)}</span>}
                </p>
                <p className="text-sm text-slate-600">
                  {rows.length} registrations · <strong>{people}</strong> people incl. guests{current.capacity ? ` · capacity ${current.capacity}` : ""}
                  {!current.rsvpEnabled && " · registration closed"}
                </p>
              </div>
              {rows.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs tracking-wider text-slate-500 uppercase">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Contact</th>
                        <th className="px-4 py-3">Batch</th>
                        <th className="px-4 py-3">Guests</th>
                        <th className="px-4 py-3">Note</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rows.map((r) => (
                        <tr key={r.id}>
                          <td className="px-4 py-3 font-medium text-slate-900">{r.fullName}</td>
                          <td className="px-4 py-3 text-slate-600">
                            {r.email}
                            {r.phone && <span className="block text-xs">{r.phone}</span>}
                          </td>
                          <td className="px-4 py-3 text-slate-600">{r.batch}</td>
                          <td className="px-4 py-3 text-slate-600">{r.guests}</td>
                          <td className="max-w-xs px-4 py-3 text-slate-600">{r.note}</td>
                          <td className="px-4 py-3 text-right">
                            <ConfirmButton title="Remove" confirm={`Remove ${r.fullName}'s registration?`} action={deleteRsvp.bind(null, r.id)} className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-danger">
                              <Trash2 size={15} />
                            </ConfirmButton>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="p-10 text-center text-slate-500">No registrations yet.</p>
              )}
            </Card>
          )}
        </>
      ) : (
        <Card>
          <p className="py-8 text-center text-slate-500">No events accept registrations yet. Edit an event and tick “Accept online registrations”.</p>
        </Card>
      )}
    </>
  );
}
