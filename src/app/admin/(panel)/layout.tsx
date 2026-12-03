import { Suspense } from "react";
import { Sidebar } from "@/components/admin/Sidebar";
import { Toast } from "@/components/admin/Toast";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [applications, messages, committee] = await Promise.all([
    prisma.membershipApplication.count({ where: { status: "pending" } }),
    prisma.contactMessage.count({ where: { read: false } }),
    prisma.committeeSubmission.count({ where: { status: "pending" } }),
  ]);
  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      <Sidebar name={admin.name} counts={{ applications, messages, committee }} />
      <div className="pt-14 lg:pl-64 lg:pt-0">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</div>
      </div>
      <Suspense>
        <Toast />
      </Suspense>
    </div>
  );
}
