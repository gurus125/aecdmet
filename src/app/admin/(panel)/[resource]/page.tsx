import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { BulkUpload } from "@/components/admin/BulkUpload";
import { deleteResource, moveResource, togglePublished } from "@/app/admin/actions";
import { prisma } from "@/lib/db";
import { getResource } from "@/lib/resources";
import { formatDate, isVideoFile, youtubeThumb } from "@/lib/utils";

function cell(r: ReturnType<typeof getResource>, name: string, v: unknown) {
  if (v instanceof Date) return formatDate(v);
  if (typeof v === "boolean") return v ? "Yes" : "No";
  const f = r!.fields.find((x) => x.name === name);
  if (f?.options) return f.options.find((o) => o.value === v)?.label ?? String(v ?? "");
  return String(v ?? "");
}

export default async function ResourceList({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const r = getResource(resource);
  if (!r) notFound();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows: Record<string, any>[] = await (prisma as any)[r.model].findMany({ orderBy: r.orderBy });
  const hasPublished = r.fields.some((f) => f.name === "published");
  const hasOrder = r.fields.some((f) => f.name === "order");
  const events = resource === "gallery" ? await prisma.event.findMany({ select: { id: true, title: true }, orderBy: { date: "desc" } }) : [];

  return (
    <>
      <PageHeader title={r.label} description={r.description}>
        <Link href={`/admin/${r.key}/new`} className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-sm font-medium text-white hover:bg-navy-soft">
          <Plus size={16} /> Add {r.singular.toLowerCase()}
        </Link>
      </PageHeader>

      {resource === "gallery" && <BulkUpload events={events.map((e) => ({ value: e.id, label: e.title }))} />}

      <Card className="overflow-hidden !p-0">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs tracking-wider text-slate-500 uppercase">
                <tr>
                  {r.thumb && <th className="w-20 px-4 py-3" />}
                  {r.columns.map((c) => (
                    <th key={c.name} className="px-4 py-3 font-medium">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, i) => {
                  const t = r.thumb ? String(row[r.thumb] ?? "") : "";
                  const thumb = t && (youtubeThumb(t) || t);
                  return (
                    <tr key={row.id} className="hover:bg-slate-50">
                      {r.thumb && (
                        <td className="px-4 py-2">
                          <div className="h-12 w-16 overflow-hidden rounded bg-slate-200">
                            {thumb &&
                              (isVideoFile(thumb) ? (
                                <video src={thumb} muted className="h-full w-full object-cover" />
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={thumb} alt="" className="h-full w-full object-cover" />
                              ))}
                          </div>
                        </td>
                      )}
                      {r.columns.map((c, ci) => (
                        <td key={c.name} className={`px-4 py-3 ${ci === 0 ? "font-medium text-slate-900" : "text-slate-600"}`}>
                          {ci === 0 ? (
                            <Link href={`/admin/${r.key}/${row.id}`} className="hover:underline">
                              {cell(r, c.name, row[c.name]) || <span className="text-slate-400">(untitled)</span>}
                            </Link>
                          ) : (
                            cell(r, c.name, row[c.name])
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1 text-slate-500">
                          {hasOrder && (
                            <>
                              <ConfirmButton title="Move up" action={moveResource.bind(null, r.key, row.id, -1)} className="rounded p-1.5 hover:bg-slate-200 disabled:opacity-30">
                                <ArrowUp size={15} />
                              </ConfirmButton>
                              <ConfirmButton title="Move down" action={moveResource.bind(null, r.key, row.id, 1)} className="rounded p-1.5 hover:bg-slate-200">
                                <ArrowDown size={15} />
                              </ConfirmButton>
                            </>
                          )}
                          {hasPublished && (
                            <ConfirmButton
                              title={row.published ? "Unpublish" : "Publish"}
                              action={togglePublished.bind(null, r.key, row.id, !row.published)}
                              className={`rounded p-1.5 hover:bg-slate-200 ${row.published ? "text-emerald-600" : "text-slate-400"}`}
                            >
                              {row.published ? <Eye size={15} /> : <EyeOff size={15} />}
                            </ConfirmButton>
                          )}
                          {r.publicPath && row.published && (
                            <a href={r.publicPath(row)} target="_blank" className="rounded p-1.5 hover:bg-slate-200" title="View on site" aria-label="View on site">
                              <ExternalLink size={15} />
                            </a>
                          )}
                          <Link href={`/admin/${r.key}/${row.id}`} className="rounded p-1.5 hover:bg-slate-200" title="Edit" aria-label="Edit">
                            <Pencil size={15} />
                          </Link>
                          <ConfirmButton
                            title="Delete"
                            confirm={`Delete this ${r.singular.toLowerCase()}? This cannot be undone.`}
                            action={deleteResource.bind(null, r.key, row.id)}
                            className="rounded p-1.5 hover:bg-red-50 hover:text-danger"
                          >
                            <Trash2 size={15} />
                          </ConfirmButton>
                        </div>
                        <span className="sr-only">{i}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-slate-500">Nothing here yet.</p>
            <Link href={`/admin/${r.key}/new`} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-navy hover:underline">
              <Plus size={16} /> Add the first {r.singular.toLowerCase()}
            </Link>
          </div>
        )}
      </Card>
    </>
  );
}
