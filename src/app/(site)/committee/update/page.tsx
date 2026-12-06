import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { CommitteeProfileForm } from "@/components/site/CommitteeProfileForm";
import { committeeKeyValid } from "@/lib/committeeForm";
import { DESIGNATIONS } from "@/lib/resources";

export const metadata: Metadata = { title: "Committee profile", robots: { index: false, follow: false } };

export default async function CommitteeUpdate({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  const valid = await committeeKeyValid(key);
  return (
    <>
      <PageHero
        eyebrow="Executive Committee"
        title="Your committee profile"
        subtitle="Share your details and photograph for the Executive Committee page. The association reviews every submission before it is published."
        crumbs={[{ href: "/committee", label: "Executive Committee" }, { label: "Your profile" }]}
        art="/art/portrait.svg"
      />
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5">
          {valid ? (
            <div className="border border-line bg-paper p-6 sm:p-10 rounded-2xl">
              <CommitteeProfileForm formKey={key!} designations={DESIGNATIONS} />
            </div>
          ) : (
            <div className="border border-line bg-paper p-10 text-center rounded-2xl">
              <p className="font-serif text-2xl text-navy">This link is not active</p>
              <p className="mt-3">The form may have been closed, or the link changed. Please ask the association&apos;s Secretary for the current link.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
