import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { MemberTools } from "@/components/admin/MemberTools";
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

const PAGE_SIZE = 50;

export default async function ResourceList({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { resource } = await params;
  const sp = await searchParams;
  const r = getResource(resource);
  if (!r) notFound();
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const where: Record<string, unknown> = {};
  if (q && r.searchFields) where.OR = r.searchFields.map((f) => ({ [f]: { contains: q, mode: "insensitive" } }));
  for (const f of r.filters ?? []) if (sp[f.name]) where[f.name] = sp[f.name];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const model = (prisma as any)[r.model];
  const [total, rows]: [number, Record<string, any>[]] = await Promise.all([
    model.count({ where }),
    model.findMany({ where, orderBy: r.orderBy, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
  ]);
  const pages = Math.ceil(total / PAGE_SIZE);
  const qs = (extra: Record<string, string>) => {
    const u = new URLSearchParams(Object.entries({ ...sp, ...extra }).filter(([, v]) => v) as [string, string][]);
    return `?${u}`;
  };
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
      {resource === "members" && <MemberTools />}

      {(r.searchFields || r.filters) && (
        <form className="mb-4 flex flex-wrap items-center gap-2">
          {r.searchFields && (
            <div className="relative min-w-60 flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input name="q" defaultValue={q} placeholder={`Search ${r.label.toLowerCase()}…`} className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm" />
            </div>
          )}
          {r.filters?.map((f) => (
            <select key={f.name} name={f.name} defaultValue={sp[f.name] ?? ""} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="">All {f.label.toLowerCase()}</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ))}
          <button className="rounded-md bg-navy px-4 py-2 text-sm text-white">Filter</button>
          {(q || r.filters?.some((f) => sp[f.name])) && (
            <Link href={`/admin/${r.key}`} className="px-2 text-sm text-slate-500 hover:text-navy">
              Clear
            </Link>
          )}
          <span className="ml-auto text-sm text-slate-500">{total} total</span>
        </form>
      )}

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
        ) : q || r.filters?.some((f) => sp[f.name]) ? (
          <p className="p-12 text-center text-slate-500">No results match your search.</p>
        ) : (
          <div className="p-12 text-center">
            <p className="text-slate-500">Nothing here yet.</p>
            <Link href={`/admin/${r.key}/new`} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-navy hover:underline">
              <Plus size={16} /> Add the first {r.singular.toLowerCase()}
            </Link>
          </div>
        )}
      </Card>
      {pages > 1 && (
        <nav className="mt-4 flex flex-wrap items-center justify-center gap-1" aria-label="Pages">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={qs({ page: String(n) })} className={`min-w-9 rounded-md px-3 py-1.5 text-center text-sm ${n === page ? "bg-navy text-white" : "bg-white text-slate-600 hover:bg-slate-200"}`}>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
