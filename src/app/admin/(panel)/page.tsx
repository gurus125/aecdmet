import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, Images, Inbox, Newspaper, Users } from "lucide-react";
import { Card, PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { StatusPill } from "@/components/admin/StatusPill";

export default async function Dashboard() {
  const [events, news, gallery, committee, pendingApps, totalApps, unread, apps, msgs] = await Promise.all([
    prisma.event.count(),
    prisma.newsPost.count(),
    prisma.galleryItem.count(),
    prisma.committeeMember.count(),
    prisma.membershipApplication.count({ where: { status: "pending" } }),
    prisma.membershipApplication.count(),
    prisma.contactMessage.count({ where: { read: false } }),
    prisma.membershipApplication.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const stats = [
    { label: "Pending applications", value: pendingApps, sub: `${totalApps} total`, href: "/admin/applications", I: FileText, hi: pendingApps > 0 },
    { label: "Unread messages", value: unread, href: "/admin/messages", I: Inbox, hi: unread > 0 },
    { label: "Events", value: events, href: "/admin/events", I: CalendarDays },
    { label: "News articles", value: news, href: "/admin/news", I: Newspaper },
    { label: "Gallery items", value: gallery, href: "/admin/gallery", I: Images },
    { label: "Committee members", value: committee, href: "/admin/committee", I: Users },
  ];
  return (
    <>
      <PageHeader title="Dashboard" description="Overview of the website and recent submissions." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map(({ label, value, sub, href, I, hi }) => (
          <Link key={label} href={href} className={`group rounded-lg border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${hi ? "border-gold" : "border-slate-200"}`}>
            <div className="flex items-center justify-between">
              <I size={20} className="text-gold-ink" />
              <ArrowRight size={16} className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-navy" />
            </div>
            <p className="mt-4 font-serif text-4xl text-navy">{value}</p>
            <p className="mt-1 text-sm text-slate-500">
              {label} {sub && <span className="text-slate-400">· {sub}</span>}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl text-navy">Recent applications</h2>
            <Link href="/admin/applications" className="text-sm text-navy hover:underline">
              View all
            </Link>
          </div>
          {apps.length ? (
            <ul className="divide-y divide-slate-100">
              {apps.map((a) => (
                <li key={a.id}>
                  <Link href={`/admin/applications/${a.id}`} className="flex items-center justify-between gap-4 py-3 hover:bg-slate-50">
                    <div>
                      <p className="font-medium text-slate-900">{a.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {a.institute} {a.batch} · {formatDate(a.createdAt)}
                      </p>
                    </div>
                    <StatusPill status={a.status} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No applications yet.</p>
          )}
        </Card>
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl text-navy">Recent messages</h2>
            <Link href="/admin/messages" className="text-sm text-navy hover:underline">
              View all
            </Link>
          </div>
          {msgs.length ? (
            <ul className="divide-y divide-slate-100">
              {msgs.map((m) => (
                <li key={m.id} className="py-3">
                  <p className={`text-slate-900 ${m.read ? "" : "font-semibold"}`}>{m.subject}</p>
                  <p className="text-xs text-slate-500">
                    {m.fullName} · {formatDate(m.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">No messages yet.</p>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="font-serif text-xl text-navy">Quick actions</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {[
            ["/admin/events/new", "Add event"],
            ["/admin/gallery", "Upload photos"],
            ["/admin/news/new", "Publish news"],
            ["/admin/committee/new", "Add committee member"],
            ["/admin/settings/home", "Edit home page / hero video"],
            ["/admin/settings/contact", "Update contact details"],
          ].map(([h, l]) => (
            <Link key={h} href={h} className="rounded-md border border-slate-200 px-4 py-2 text-sm text-navy transition hover:border-navy hover:bg-navy hover:text-white">
              {l}
            </Link>
          ))}
        </div>
      </Card>
    </>
  );
}
