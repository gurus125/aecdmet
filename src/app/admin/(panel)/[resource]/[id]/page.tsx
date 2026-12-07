import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { ResourceForm } from "@/components/admin/Forms";
import { MemberAccess } from "@/components/admin/MemberAccess";
import { prisma } from "@/lib/db";
import { getResource } from "@/lib/resources";

export default async function ResourceEdit({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  const r = getResource(resource);
  if (!r) notFound();
  const isNew = id === "new";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const row = isNew ? {} : await (prisma as any)[r.model].findUnique({ where: { id } });
  if (!row) notFound();
  const values: Record<string, unknown> = {};
  for (const f of r.fields) values[f.name] = row[f.name] ?? (isNew ? f.default : undefined);

  const dynamicOptions: Record<string, { value: string; label: string }[]> = {};
  if (r.fields.some((f) => f.optionsFrom === "events")) {
    const ev = await prisma.event.findMany({ select: { id: true, title: true }, orderBy: { date: "desc" } });
    dynamicOptions.events = ev.map((e) => ({ value: e.id, label: e.title }));
  }

  return (
    <>
      <Link href={`/admin/${r.key}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-navy">
        <ArrowLeft size={14} /> {r.label}
      </Link>
      <PageHeader title={isNew ? `Add ${r.singular.toLowerCase()}` : `Edit ${r.singular.toLowerCase()}`} description={r.description} />
      {resource === "members" && !isNew ? (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <Card>
            <ResourceForm resourceKey={r.key} id={id} fields={r.fields} values={values} dynamicOptions={dynamicOptions} />
          </Card>
          <div className="space-y-6">
            <Card>
              <h2 className="mb-4 font-serif text-lg text-navy">Member portal access</h2>
              <MemberAccess
                id={id}
                hasEmail={!!row.email}
                active={!!row.passwordHash}
                lastLogin={row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : null}
              />
            </Card>
            {row.applicationId && (
              <Card>
                <h2 className="mb-2 font-serif text-lg text-navy">Application</h2>
                <Link href={`/admin/applications/${row.applicationId}`} className="text-sm text-navy hover:underline">
                  View original membership application →
                </Link>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <Card>
          <ResourceForm resourceKey={r.key} id={id} fields={r.fields} values={values} dynamicOptions={dynamicOptions} />
        </Card>
      )}
    </>
  );
}
