import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, CalendarDays, Clock, FileText, Landmark, Lock, MapPin, MessageSquareText, ScrollText, ShieldCheck, Vote } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { Markdown } from "@/components/site/Markdown";
import { EmptyState } from "@/components/site/EmptyState";
import { SectionNav } from "@/components/site/SectionNav";
import { getSettings } from "@/lib/settings";
import { getMember } from "@/lib/memberAuth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Governance & AGM",
  description: "How the Association of Ex-Cadets of DMET Kolkata is governed — roles, the Annual General Meeting, minutes, resolutions and elections.",
};

const KIND: Record<string, string> = { agm: "Annual General Meeting", egm: "Extraordinary General Meeting", other: "General meeting" };

function Doc({ href, label, locked }: { href: string; label: string; locked: boolean }) {
  if (!href) return null;
  if (locked)
    return (
      <Link href="/members/login" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-muted hover:border-gold">
        <Lock size={15} className="text-gold-ink" /> {label} · members only
      </Link>
    );
  return (
    <a href={href} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-gold hover:bg-gold-soft/40">
      <FileText size={15} className="text-gold-ink" /> {label}
    </a>
  );
}

export default async function GovernancePage() {
  const [s, meetings, fy, member] = await Promise.all([
    getSettings(),
    prisma.meeting.findMany({ where: { published: true }, orderBy: [{ date: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }] }).catch(() => []),
    prisma.financialYear.findFirst({ where: { published: true }, orderBy: [{ order: "asc" }, { periodEnd: "desc" }] }).catch(() => null),
    getMember().catch(() => null),
  ]);
  const g = s.governance;
  const roles = g.roles
    .split(/\r?\n/)
    .map((l) => l.split("|").map((x) => x.trim()))
    .filter((r) => r[0]);
  const today = new Date(new Date().toDateString());
  const upcoming = meetings.filter((m) => !m.date || m.date >= today).reverse();
  const past = meetings.filter((m) => m.date && m.date < today);
  const next = upcoming[0];
  const events = await prisma.event
    .findMany({ where: { id: { in: meetings.map((m) => m.eventId).filter(Boolean) as string[] }, published: true }, select: { id: true, slug: true, rsvpEnabled: true } })
    .catch(() => []);
  const eventFor = (id: string | null) => events.find((e) => e.id === id);
  const locked = (m: { membersOnly: boolean }) => m.membersOnly && !member;

  return (
    <>
      <PageHero
        eyebrow="Governance & AGM"
        title={
          <>
            Accountable
            <br />
            <em>to every member.</em>
          </>
        }
        subtitle={g.intro}
        crumbs={[{ href: "/about", label: "About Us" }, { label: "Governance & AGM" }]}
        art="/art/document.svg"
      />
      <SectionNav
        items={[
          { id: "how-we-are-governed", label: "Roles" },
          { id: "agm", label: "AGM" },
          { id: "records", label: "Minutes & reports" },
          { id: "elections", label: "Elections & audit" },
        ]}
      />

      {/* How we are governed */}
      <section id="how-we-are-governed" className="scroll-mt-36 py-24 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="How we are governed"
              title={
                <>
                  Clear roles,
                  <br />
                  <em>shared responsibility.</em>
                </>
              }
            />
            <Reveal delay={0.1} className="mt-8 space-y-4">
              {g.registration && (
                <p className="flex gap-3 text-[15px]">
                  <Landmark size={18} className="mt-0.5 shrink-0 text-gold-ink" /> {g.registration}
                </p>
              )}
              <p className="flex gap-3 text-[15px]">
                <ScrollText size={18} className="mt-0.5 shrink-0 text-gold-ink" /> Roles and decisions follow the association&apos;s constitution; the descriptions here are a guide.
              </p>
              <div className="flex flex-wrap gap-3 pt-4">
                {g.constitutionFile && <Doc href={g.constitutionFile} label="Constitution (PDF)" locked={false} />}
                <Link href="/committee" className="btn btn-navy !py-2.5">
                  Current office-bearers <ArrowRight size={15} />
                </Link>
              </div>
            </Reveal>
          </div>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {roles.map(([role, desc]) => (
              <StaggerItem key={role} className="spotlight h-full rounded-2xl border border-line bg-white p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lift">
                <p className="text-lg font-bold text-ink">{role}</p>
                {desc && <p className="mt-2 text-[15px] leading-relaxed">{desc}</p>}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Next AGM */}
      <section id="agm" className="grid-lines relative scroll-mt-36 overflow-hidden py-24 text-white sm:py-28">
        <div className="container-x relative">
          <SectionHeading light eyebrow="Annual General Meeting" title={next ? <>Next meeting</> : <>The Annual General Meeting</>} />
          {next ? (
            <Reveal className="glass mt-12 grid gap-10 p-8 sm:p-10 lg:grid-cols-[1fr_1.2fr]">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-bright uppercase">{KIND[next.kind] ?? "Meeting"}</p>
                <h3 className="mt-3 text-3xl text-white">{next.title}</h3>
                <ul className="mt-6 space-y-3 text-[15px] text-white/80">
                  <li className="flex gap-3">
                    <CalendarDays size={18} className="mt-0.5 text-gold-bright" />
                    {next.date ? formatDate(next.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Date to be announced"}
                  </li>
                  {next.time && (
                    <li className="flex gap-3">
                      <Clock size={18} className="mt-0.5 text-gold-bright" /> {next.time}
                    </li>
                  )}
                  <li className="flex gap-3">
                    <MapPin size={18} className="mt-0.5 text-gold-bright" /> {next.venue || "Venue to be announced"}
                  </li>
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  {eventFor(next.eventId)?.rsvpEnabled && (
                    <Link href={`/events/${eventFor(next.eventId)!.slug}#register`} className="btn btn-gold">
                      Register to attend <ArrowRight size={15} />
                    </Link>
                  )}
                  {next.noticeFile &&
                    (locked(next) ? (
                      <Link href="/members/login" className="btn btn-ghost-light">
                        <Lock size={15} /> Notice · members only
                      </Link>
                    ) : (
                      <a href={next.noticeFile} target="_blank" rel="noopener" className="btn btn-ghost-light">
                        <FileText size={15} /> Read the notice
                      </a>
                    ))}
                </div>
              </div>
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] text-white/50 uppercase">Agenda</p>
                {next.agenda ? (
                  <Markdown source={next.agenda} className="rich-light mt-4 text-[15px] text-white/80" />
                ) : (
                  <p className="mt-4 text-white/60">The agenda will be published with the meeting notice.</p>
                )}
              </div>
            </Reveal>
          ) : (
            <Reveal className="mt-10 max-w-2xl text-lg text-white/70">
              The AGM is where members receive the association&apos;s annual activity report and audited accounts, and take decisions as provided by the constitution.
              The notice, date, venue and agenda of the next meeting will be published here.
            </Reveal>
          )}
          <Stagger className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Notice & agenda", "Date, venue and agenda published in advance."],
              ["Annual report", "The association's activity report for the year."],
              ["Audited accounts", "Independently audited financial statements."],
              ["Minutes & resolutions", "Approved minutes, with sensitive material withheld."],
            ].map(([t, d]) => (
              <StaggerItem key={t} className="glass h-full p-5">
                <p className="font-bold text-white">{t}</p>
                <p className="mt-1 text-sm text-white/55">{d}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Past meetings */}
      <section id="records" className="grid-faint scroll-mt-36 bg-paper py-24 sm:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Meeting records" title="Minutes, resolutions & reports" description="Records of past general meetings, published with the association's approval." />
          {past.length ? (
            <div className="mt-12 space-y-5">
              {past.map((m) => (
                <Reveal key={m.id} className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-ink uppercase">{KIND[m.kind] ?? "Meeting"}</p>
                      <h3 className="mt-1 text-2xl">{m.title}</h3>
                    </div>
                    <p className="text-sm text-muted">
                      {formatDate(m.date)}
                      {m.venue && ` · ${m.venue}`}
                    </p>
                  </div>
                  {m.resolutions && (
                    <div className="mt-5 border-t border-line pt-5">
                      <p className="mb-2 text-sm font-semibold text-ink">Resolutions</p>
                      <Markdown source={m.resolutions} className="text-[15px]" />
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <Doc href={m.noticeFile} label="Notice" locked={locked(m)} />
                    <Doc href={m.minutesFile} label="Minutes" locked={locked(m)} />
                    <Doc href={m.reportFile} label="Annual report" locked={locked(m)} />
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <EmptyState className="mt-12" title="Meeting records will appear here" text="Approved minutes, resolutions and annual reports are published after each general meeting." />
          )}
        </div>
      </section>

      {/* Elections, questions, accountability */}
      <section id="elections" className="scroll-mt-36 bg-white py-24 sm:py-28">
        <div className="container-x">
          <Stagger className="grid gap-6 lg:grid-cols-3">
            <StaggerItem className="h-full rounded-2xl border border-line bg-white p-8">
              <Vote size={26} className="text-gold-ink" strokeWidth={1.6} />
              <h3 className="mt-5 text-2xl">Elections & nominations</h3>
              <Markdown source={g.elections} className="mt-3 text-[15px]" />
            </StaggerItem>
            <StaggerItem className="h-full rounded-2xl border border-line bg-white p-8">
              <MessageSquareText size={26} className="text-gold-ink" strokeWidth={1.6} />
              <h3 className="mt-5 text-2xl">Questions for the AGM</h3>
              <Markdown source={g.questions} className="mt-3 text-[15px]" />
            </StaggerItem>
            <StaggerItem className="h-full rounded-2xl border border-line bg-white p-8">
              <BadgeCheck size={26} className="text-gold-ink" strokeWidth={1.6} />
              <h3 className="mt-5 text-2xl">Independent audit</h3>
              <p className="mt-3 text-[15px] leading-relaxed">
                {fy
                  ? `The accounts for FY ${fy.label} were audited by ${fy.auditor}${fy.auditDate ? ` (report dated ${formatDate(fy.auditDate)})` : ""}.`
                  : "The association's accounts are audited every year by an independent chartered accountant."}
              </p>
              <Link href="/finance" className="link-arrow mt-5">
                Finance & Transparency <ArrowRight size={15} />
              </Link>
            </StaggerItem>
          </Stagger>
          {g.note && (
            <Reveal className="mt-10 flex gap-4 rounded-2xl border border-dashed border-gold/50 bg-paper p-6 text-[15px]">
              <ShieldCheck size={22} className="mt-0.5 shrink-0 text-gold-ink" />
              <p>{g.note}</p>
            </Reveal>
          )}
        </div>
      </section>
    </>
  );
}
