import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Banknote, FileText, GraduationCap, Landmark, Lightbulb, Medal, PartyPopper, ShieldCheck, Trophy, Users } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/site/Motion";
import { Counter } from "@/components/site/Counter";
import { IncomeBars, SpendBar } from "@/components/site/FinanceCharts";
import { EmptyState } from "@/components/site/EmptyState";
import { SectionNav } from "@/components/site/SectionNav";
import { Markdown } from "@/components/site/Markdown";
import { prisma } from "@/lib/db";
import { SPEND_CATEGORIES, groupBy, inr, parseLines, sum } from "@/lib/finance";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Finance & Transparency",
  description: "Independently audited accounts of the Association of Ex-Cadets of DMET Kolkata, and how contributions support cadets.",
};

/** Icon per student-support line, by keyword. */
function studentIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes("prize") || l.includes("award")) return Trophy;
  if (l.includes("paper")) return FileText;
  if (l.includes("hackathon")) return Lightbulb;
  if (l.includes("fest")) return PartyPopper;
  return GraduationCap;
}

export default async function FinancePage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const { year } = await searchParams;
  const years = await prisma.financialYear.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { periodEnd: "desc" }] }).catch(() => []);
  const fy = years.find((y) => y.id === year) ?? years[0];

  if (!fy)
    return (
      <>
        <PageHero eyebrow="Finance & Transparency" title="Accountable to our members" crumbs={[{ href: "/about", label: "About Us" }, { label: "Finance" }]} art="/art/document.svg" />
        <section className="py-24">
          <div className="container-x">
            <EmptyState title="Audited accounts will be published here" text="The association publishes its independently audited accounts each year." />
          </div>
        </section>
      </>
    );

  const income = parseLines(fy.income);
  const expenditure = parseLines(fy.expenditure);
  const liabilities = parseLines(fy.liabilities);
  const assets = parseLines(fy.assets);
  const totalIncome = sum(income);
  const totalSpend = sum(expenditure);
  const net = totalIncome - totalSpend;
  const funds = sum(assets);
  const byCat = groupBy(expenditure);
  const cats = SPEND_CATEGORIES.map((c) => ({ ...c, amount: sum(byCat.get(c.key) ?? []) }));
  const student = byCat.get("students") ?? [];
  const studentTotal = sum(student);
  const campus = byCat.get("campus") ?? [];
  const campusTotal = sum(campus);
  const fdRow = assets.find((a) => /fixed deposit/i.test(a.label));
  const fyName = `FY ${fy.label}`;

  return (
    <>
      <PageHero
        eyebrow="Finance & Transparency"
        title={<>Every rupee,<br /><em>accounted for.</em></>}
        subtitle="The association's accounts are independently audited every year. Here is where the money came from, where it went, and how it helped cadets."
        crumbs={[{ href: "/about", label: "About Us" }, { label: "Finance & Transparency" }]}
        art="/art/document.svg"
      >
        {years.length > 1 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {years.map((y) => (
              <Link
                key={y.id}
                href={`/finance?year=${y.id}`}
                className={`rounded-full border px-4 py-2 text-sm ${y.id === fy.id ? "border-gold bg-gold text-navy" : "border-white/25 text-white/80 hover:border-gold"}`}
              >
                FY {y.label}
              </Link>
            ))}
          </div>
        )}
      </PageHero>
      <SectionNav
        items={[
          { id: "audit", label: "Audit" },
          { id: "at-a-glance", label: "At a glance" },
          { id: "students", label: "For students" },
          { id: "income-spending", label: "Income & spending" },
          { id: "itemised", label: "Every line" },
          { id: "balance-sheet", label: "Balance sheet" },
        ]}
      />

      {/* Audit assurance */}
      <section id="audit" className="scroll-mt-36 py-20 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow mb-6">Independent audit · {fyName}</p>
            <blockquote className="border-l-2 border-gold pl-6 font-quote text-2xl leading-relaxed text-ink sm:text-[28px]">“{fy.opinion}”</blockquote>
            <p className="mt-5 text-[15px] text-muted">
              — {fy.auditor}
              {fy.auditDate && `, ${formatDate(fy.auditDate)}`}
            </p>
            {fy.registration && <p className="mt-8 flex gap-3 text-[15px]"><Landmark size={18} className="mt-0.5 shrink-0 text-gold-ink" />{fy.registration}</p>}
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <div className="border border-line bg-paper p-8 rounded-2xl">
              <BadgeCheck size={36} className="text-gold-ink" strokeWidth={1.3} />
              <dl className="mt-6 space-y-4 text-[15px]">
                <div><dt className="text-xs text-muted">Auditor</dt><dd className="text-ink">{fy.auditor}</dd></div>
                {fy.auditorFrn && <div><dt className="text-xs text-muted">Firm registration no.</dt><dd className="text-ink">{fy.auditorFrn}</dd></div>}
                {fy.udin && <div><dt className="text-xs text-muted">UDIN (verifiable with ICAI)</dt><dd className="font-mono text-sm text-ink">{fy.udin}</dd></div>}
                {fy.periodEnd && <div><dt className="text-xs text-muted">Year ended</dt><dd className="text-ink">{formatDate(fy.periodEnd)}</dd></div>}
              </dl>
              {fy.reportFile && (
                <a href={fy.reportFile} target="_blank" rel="noopener" className="btn btn-navy mt-8 w-full">
                  <FileText size={14} /> Audit report (PDF)
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Year at a glance */}
      <section id="at-a-glance" className="grid-lines scroll-mt-36 bg-navy py-20 text-white sm:py-24">
        <div className="container-x">
          <SectionHeading light eyebrow={`${fyName} at a glance`} title="The year in four numbers" />
          <Stagger className="mt-12 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { v: totalIncome, l: "Total income", s: "Donations, subscriptions and interest" },
              { v: totalSpend, l: "Total spending", s: "On cadets, events, community and governance" },
              { v: studentTotal, l: "Directly for cadets & students", s: `${Math.round((studentTotal / totalSpend) * 100)}% of all spending` },
              { v: funds, l: "Funds held at year end", s: fdRow ? `incl. ${inr(fdRow.amount)} in fixed deposit` : "Bank, deposits and cash" },
            ].map((x) => (
              <StaggerItem key={x.l} className="bg-navy p-8 rounded-2xl">
                <p className="font-serif text-4xl text-gold sm:text-[42px]">
                  <Counter value={inr(x.v)} />
                </p>
                <p className="mt-3 font-medium text-white">{x.l}</p>
                <p className="mt-1 text-sm text-white/55">{x.s}</p>
              </StaggerItem>
            ))}
          </Stagger>
          {net < 0 && (
            <Reveal className="mt-8 max-w-3xl text-[15px] text-white/70">
              Spending exceeded income by <strong className="text-white">{inr(-net)}</strong> this year. The difference was met from the association&apos;s accumulated
              capital fund, as shown in the audited balance sheet.
            </Reveal>
          )}
        </div>
      </section>

      {/* How the money helps students */}
      <section id="students" className="scroll-mt-36 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="How your contribution helps students"
            title={<>From alumni,<br />to the next generation</>}
            description={`In ${fyName}, ${inr(studentTotal)} went directly to cadet prizes, competitions and student events${campusTotal ? `, and a further ${inr(campusTotal)} to the College Day celebration on campus` : ""}.`}
          />
          <Stagger className="mt-14 grid gap-6 md:grid-cols-2">
            {student.map((s) => {
              const I = studentIcon(s.label);
              return (
                <StaggerItem key={s.label} className="spotlight group relative flex gap-5 overflow-hidden rounded-2xl border border-line bg-white p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/40 hover:shadow-lift">
                  <span className="absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-gold transition-transform duration-700 group-hover:scale-y-100" />
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy text-gold">
                    <I size={20} />
                  </span>
                  <div>
                    <p className="font-serif text-3xl text-navy">{inr(s.amount)}</p>
                    <p className="mt-1 font-medium text-ink">{s.label}</p>
                    {s.note && <p className="mt-2 text-[15px] leading-relaxed">{s.note}</p>}
                  </div>
                </StaggerItem>
              );
            })}
            {campus.map((s) => (
              <StaggerItem key={s.label} className="flex gap-5 border border-line bg-paper p-7 md:col-span-2 rounded-2xl">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold text-navy">
                  <Medal size={20} />
                </span>
                <div>
                  <p className="font-serif text-3xl text-navy">{inr(s.amount)}</p>
                  <p className="mt-1 font-medium text-ink">{s.label}</p>
                  {s.note && <p className="mt-2 text-[15px] leading-relaxed">{s.note}</p>}
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Markdown source={fy.studentStory} className="mt-10 max-w-3xl text-[17px]" />

          {/* Journey of a contribution */}
          <Reveal className="mt-20">
            <p className="eyebrow mb-8">How a contribution reaches a cadet</p>
            <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
              <div className="absolute left-0 right-0 top-6 hidden h-px bg-gold/40 md:block" />
              {[
                { I: Users, t: "Alumni contribute", d: "Members and well-wishers donate and subscribe to the association." },
                { I: Banknote, t: "Held in the association's account", d: "Funds are kept in the association's bank account and fixed deposits — dedicated donations, such as prize funds, are tracked separately." },
                { I: GraduationCap, t: "Directed to cadets", d: "The association funds prizes, memorial awards, competitions and student events at the institute." },
                { I: ShieldCheck, t: "Audited & reported", d: "An independent chartered accountant audits the accounts every year, and the results are published here." },
              ].map(({ I, t, d }, i) => (
                <li key={t} className="relative">
                  <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-gold bg-white text-gold-ink">
                    <I size={19} />
                  </span>
                  <p className="mt-5 font-serif text-sm text-gold-ink">Step {i + 1}</p>
                  <p className="mt-1 font-serif text-xl text-navy">{t}</p>
                  <p className="mt-2 text-[15px] leading-relaxed">{d}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Where it came from / went */}
      <section id="income-spending" className="scroll-mt-36 bg-paper py-24 sm:py-32">
        <div className="container-x grid gap-20 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Income" title="Where the money came from" />
            <div className="mt-12">
              <IncomeBars rows={[...income].sort((a, b) => b.amount - a.amount).map((r) => ({ label: r.label, amount: r.amount, group: r.category ? r.category.replace(/\b\w/g, (m) => m.toUpperCase()) : "Other" }))} />
              <p className="mt-6 border-t border-line pt-4 text-right text-[15px] text-ink">
                Total income <strong className="ml-2 font-serif text-xl font-normal text-navy">{inr(totalIncome)}</strong>
              </p>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Spending" title="Where the money went" />
            <div className="mt-12">
              <SpendBar cats={cats} total={totalSpend} />
            </div>
          </div>
        </div>
      </section>

      {/* Itemised (table view) */}
      <section id="itemised" className="scroll-mt-36 py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading eyebrow="Itemised" title="Every line of spending" description="As shown in the audited Income & Expenditure Account. Grouping into categories is the association's own, for readability." />
          <div className="viz-root mt-14 grid gap-10 lg:grid-cols-2">
            {cats
              .filter((c) => c.amount > 0)
              .map((c) => (
                <Reveal key={c.key}>
                  <div className="mb-3 flex items-center gap-3">
                    <span className="h-3 w-3 rounded-[3px]" style={{ background: c.color }} aria-hidden />
                    <h3 className="text-xl">{c.label}</h3>
                    <span className="ml-auto font-serif text-lg text-navy">{inr(c.amount)}</span>
                  </div>
                  <table className="w-full text-[14px]">
                    <tbody>
                      {(byCat.get(c.key) ?? []).map((l) => (
                        <tr key={l.label} className="border-b border-line">
                          <td className="py-2.5 pr-4 text-ink">{l.label}</td>
                          <td className="py-2.5 text-right tabular-nums text-ink">{inr(l.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Reveal>
              ))}
          </div>
          <p className="mt-8 border-t-2 border-navy pt-4 text-right text-[15px] text-ink">
            Total spending <strong className="ml-2 font-serif text-xl font-normal text-navy">{inr(totalSpend)}</strong>
          </p>
        </div>
      </section>

      {/* Balance sheet */}
      <section id="balance-sheet" className="scroll-mt-36 bg-mist py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading eyebrow="Balance sheet" title={`Position as at ${fy.periodEnd ? formatDate(fy.periodEnd) : fy.label}`} />
          <div className="mt-14 grid gap-8 lg:grid-cols-2">
            {[
              { t: "Funds", rows: liabilities },
              { t: "Represented by", rows: assets },
            ].map(({ t, rows }) => (
              <Reveal key={t} className="bg-white p-8 rounded-2xl">
                <p className="eyebrow mb-6">{t}</p>
                <table className="w-full text-[14px]">
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.label} className="border-b border-line">
                        <td className="py-2.5 pr-4 text-ink">{r.label}</td>
                        <td className={`py-2.5 text-right tabular-nums ${r.amount < 0 ? "text-muted" : "text-ink"}`}>
                          {r.amount < 0 ? `(${inr(-r.amount, true)})` : inr(r.amount, true)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td className="pt-4 font-medium text-navy">Total</td>
                      <td className="pt-4 text-right font-serif text-xl text-navy">{inr(sum(rows), true)}</td>
                    </tr>
                  </tfoot>
                </table>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Looking ahead (proposed) + CTA */}
      <section className="py-24 sm:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <Reveal className="border border-dashed border-gold/60 bg-paper p-8 sm:p-10 rounded-2xl">
            <p className="mb-4 inline-block bg-gold-soft px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-gold-ink uppercase">Proposed — subject to approval</p>
            <h3 className="text-3xl">AEC-DMET Cadet Support Programme</h3>
            <p className="mt-4 leading-relaxed">
              Under discussion: a coordinated framework for merit scholarships, need-based educational assistance and emergency support for cadets — with published
              eligibility, a selection committee, conflict-of-interest checks and aggregate impact reporting on this page.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col justify-center">
            <p className="eyebrow mb-4">Support a cadet</p>
            <h2 className="text-4xl leading-tight">Help the next generation of DMETians</h2>
            <p className="mt-5 text-lg">To contribute to prizes, competitions or cadet support, please contact the association. Every contribution is recorded, audited and reported here.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/contact" className="btn btn-navy">
                Contact the Treasurer <ArrowRight size={14} />
              </Link>
              <Link href="/cadet-support" className="btn btn-ghost">
                Cadet Support
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
