import { Trash2 } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { AddAdminForm, PasswordForm } from "@/components/admin/AccountForms";
import { removeAdmin } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function Account() {
  const me = await requireAdmin();
  const admins = await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, email: true, name: true, createdAt: true } });
  return (
    <>
      <PageHeader title="Admins & password" description="Change your password and manage who can edit the website." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-serif text-xl text-navy">Change your password</h2>
          <PasswordForm />
        </Card>
        <Card>
          <h2 className="mb-4 font-serif text-xl text-navy">Administrators</h2>
          <ul className="divide-y divide-slate-100">
            {admins.map((a) => (
              <li key={a.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-slate-900">
                    {a.name} {a.id === me.id && <span className="text-xs text-slate-400">(you)</span>}
                  </p>
                  <p className="text-xs text-slate-500">
                    {a.email} · added {formatDate(a.createdAt)}
                  </p>
                </div>
                {a.id !== me.id && admins.length > 1 && (
                  <ConfirmButton title="Remove admin" confirm={`Remove ${a.email}?`} action={removeAdmin.bind(null, a.id)} className="rounded p-2 text-slate-400 hover:bg-red-50 hover:text-danger">
                    <Trash2 size={15} />
                  </ConfirmButton>
                )}
              </li>
            ))}
          </ul>
          <h3 className="mb-3 mt-6 font-medium text-slate-900">Add an administrator</h3>
          <AddAdminForm />
        </Card>
      </div>
    </>
  );
}
