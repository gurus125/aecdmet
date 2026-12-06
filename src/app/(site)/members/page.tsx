import Link from "next/link";
import type { Metadata } from "next";
import { Briefcase, ExternalLink, LogOut, Mail, MapPin, Phone, Search, UserRound } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { EmptyState } from "@/components/site/EmptyState";
import { prisma } from "@/lib/db";
import { requireMember } from "@/lib/memberAuth";
import { img } from "@/lib/img";
import { memberLogout } from "./actions";

export const metadata: Metadata = { title: "Members directory", robots: { index: false } };
const PAGE = 24;

export default async function Directory({ searchParams }: { searchParams: Promise<{ q?: string; batch?: string; page?: string }> }) {
  const me = await requireMember();
  const { q = "", batch = "", page = "1" } = await searchParams;
  const p = Math.max(1, parseInt(page, 10) || 1);
  const ci = { mode: "insensitive" as const };
  const where = {
    showInDirectory: true,
    status: { in: ["active", "lapsed"] },
    ...(batch ? { batch: { equals: batch, ...ci } } : {}),
    ...(q
      ? {
          OR: [
            { fullName: { contains: q, ...ci } },
            { organisation: { contains: q, ...ci } },
            { profession: { contains: q, ...ci } },
            { city: { contains: q, ...ci } },
            { country: { contains: q, ...ci } },
            { batch: { contains: q, ...ci } },
            { designation: { contains: q, ...ci } },
          ],
        }
      : {}),
  };
  const [total, members, batches] = await Promise.all([
    prisma.member.count({ where }),
    prisma.member.findMany({ where, orderBy: [{ fullName: "asc" }], skip: (p - 1) * PAGE, take: PAGE }),
    prisma.member.findMany({ where: { showInDirectory: true, batch: { not: "" } }, distinct: ["batch"], select: { batch: true }, orderBy: { batch: "asc" } }),
  ]);
  const pages = Math.ceil(total / PAGE);
  const qs = (n: number) => `?${new URLSearchParams({ ...(q ? { q } : {}), ...(batch ? { batch } : {}), page: String(n) })}`;

  return (
    <>
      <PageHero eyebrow="Member portal" title="Members directory" subtitle="Find and reconnect with fellow ex-cadets of DMET Kolkata. Visible only to signed-in members." crumbs={[{ label: "Members" }]} art="/art/chart.svg">
        <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-white/75">
          <span>Signed in as {me.fullName}</span>
          <Link href="/members/profile" className="btn btn-gold !py-2.5">My profile</Link>
          <form action={memberLogout}>
            <button className="btn btn-ghost-light !py-2.5"><LogOut size={14} /> Sign out</button>
          </form>
        </div>
      </PageHero>
      <section className="py-16 sm:py-20">
        <div className="container-x">
          <form className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input name="q" defaultValue={q} placeholder="Search by name, company, rank, city…" className="field !pl-10" />
            </div>
            <select name="batch" defaultValue={batch} className="field sm:max-w-48">
              <option value="">All batches</option>
              {batches.map((b) => (
                <option key={b.batch}>{b.batch}</option>
              ))}
            </select>
            <button className="btn btn-navy">Search</button>
          </form>
          <p className="mt-4 text-sm text-muted">{total} member{total === 1 ? "" : "s"}</p>
          {members.length ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((m) => (
                <article key={m.id} className="flex gap-4 border border-line bg-white p-5 transition-shadow hover:shadow-lift rounded-2xl">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy text-white/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {m.photo ? <img src={img(m.photo, 384)} alt="" loading="lazy" className="h-full w-full object-cover" /> : <UserRound size={26} />}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="font-serif text-lg leading-tight text-navy">{m.fullName}</p>
                    <p className="mt-0.5 text-[11px] font-semibold tracking-[0.14em] text-gold-ink uppercase">{m.designation}</p>
                    <p className="mt-1 text-muted">{[m.institute, m.batch, m.yearOfPassing && `(${m.yearOfPassing})`].filter(Boolean).join(" ")}</p>
                    <ul className="mt-3 space-y-1.5 text-body">
                      {(m.profession || m.organisation) && (
                        <li className="flex gap-2"><Briefcase size={14} className="mt-0.5 shrink-0 text-gold-ink" />{[m.profession, m.organisation].filter(Boolean).join(", ")}</li>
                      )}
                      {(m.city || m.country) && (
                        <li className="flex gap-2"><MapPin size={14} className="mt-0.5 shrink-0 text-gold-ink" />{[m.city, m.country].filter(Boolean).join(", ")}</li>
                      )}
                      {m.showContact && m.email && (
                        <li className="flex gap-2"><Mail size={14} className="mt-0.5 shrink-0 text-gold-ink" /><a href={`mailto:${m.email}`} className="truncate hover:underline">{m.email}</a></li>
                      )}
                      {m.showContact && m.phone && (
                        <li className="flex gap-2"><Phone size={14} className="mt-0.5 shrink-0 text-gold-ink" /><a href={`tel:${m.phone}`} className="hover:underline">{m.phone}</a></li>
                      )}
                      {m.linkedin && (
                        <li className="flex gap-2"><ExternalLink size={14} className="mt-0.5 shrink-0 text-gold-ink" /><a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline">LinkedIn</a></li>
                      )}
                    </ul>
                    {m.bio && <p className="mt-3 line-clamp-3 text-muted">{m.bio}</p>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState className="mt-8" title="No members found" text={q || batch ? "Try a different search." : "Members will appear here as the association adds them."} />
          )}
          {pages > 1 && (
            <nav className="mt-10 flex flex-wrap justify-center gap-2" aria-label="Pages">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={qs(n)} className={`flex h-10 min-w-10 items-center justify-center border px-3 text-sm ${n === p ? "border-navy bg-navy text-white" : "border-line hover:border-navy"}`}>
                  {n}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
