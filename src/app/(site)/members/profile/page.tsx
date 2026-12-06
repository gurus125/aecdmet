import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, LogOut } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { MemberPasswordForm, ProfileForm } from "@/components/site/MemberForms";
import { requireMember } from "@/lib/memberAuth";
import { formatDate } from "@/lib/utils";
import { memberLogout } from "../actions";

export const metadata: Metadata = { title: "My profile", robots: { index: false } };

export default async function Profile({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const m = await requireMember();
  const { welcome } = await searchParams;
  const facts: [string, string][] = [
    ["Designation", m.designation],
    ["Membership no.", m.membershipNo],
    ["Category", m.category],
    ["Status", m.status.charAt(0).toUpperCase() + m.status.slice(1)],
    ["Member since", formatDate(m.joinedOn)],
    ["Valid until", m.validUntil ? formatDate(m.validUntil) : m.joinedOn ? "Life" : ""],
    ["Batch", [m.institute, m.batch, m.yearOfPassing && `(${m.yearOfPassing})`].filter(Boolean).join(" ")],
    ["Email", m.email ?? ""],
  ];
  return (
    <>
      <PageHero eyebrow="Member portal" title={welcome ? `Welcome, ${m.fullName.split(" ")[0]}` : "My profile"} subtitle="Keep your details up to date so fellow ex-cadets can find you." crumbs={[{ href: "/members", label: "Members" }, { label: "My profile" }]} art="/art/portrait.svg" />
      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="border border-line bg-paper p-8 rounded-2xl">
              <p className="font-serif text-2xl text-navy">{m.fullName}</p>
              <dl className="mt-6 space-y-3 text-[15px]">
                {facts
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-muted">{k}</dt>
                      <dd className="text-ink">{v}</dd>
                    </div>
                  ))}
              </dl>
              <p className="mt-6 text-xs text-muted">To change your name, designation, membership or email, please contact the association.</p>
            </div>
            <div className="mt-6 border border-line p-8 rounded-2xl">
              <p className="eyebrow mb-5">Password</p>
              <MemberPasswordForm />
            </div>
            <div className="mt-6 flex flex-wrap justify-between gap-4">
              <Link href="/members" className="link-arrow">
                <ArrowLeft size={14} /> Directory
              </Link>
              <form action={memberLogout}>
                <button className="link-arrow">
                  <LogOut size={14} /> Sign out
                </button>
              </form>
            </div>
          </aside>
          <div className="lg:col-span-8">
            <ProfileForm
              m={{
                fullName: m.fullName,
                photo: m.photo,
                phone: m.phone,
                city: m.city,
                country: m.country,
                address: m.address,
                profession: m.profession,
                organisation: m.organisation,
                linkedin: m.linkedin,
                bio: m.bio,
                showInDirectory: m.showInDirectory,
                showContact: m.showContact,
              }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
