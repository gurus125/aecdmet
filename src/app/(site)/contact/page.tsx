import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { SectionHeading } from "@/components/site/SectionHeading";
import { Reveal } from "@/components/site/Motion";
import { ContactForm } from "@/components/site/Forms";
import { SocialLinks } from "@/components/site/Social";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact", description: "Contact the Association of Ex-Cadets of DMET Kolkata." };

export default async function ContactPage() {
  const s = await getSettings();
  const c = s.contact;
  const map = /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(c.mapEmbed) ? c.mapEmbed : "";
  const items = [
    c.email && { I: Mail, label: "Email", value: c.email, href: `mailto:${c.email}` },
    c.phone && { I: Phone, label: "Phone", value: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}` },
    c.address && { I: MapPin, label: "Address", value: c.address },
  ].filter(Boolean) as { I: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Contact the Association"
        subtitle="For membership, events, cadet support or general enquiries, please write to the Association of Ex-Cadets of DMET Kolkata."
        crumbs={[{ label: "Contact" }]}
        art="/art/chart.svg"
      />
      <section className="py-24 sm:py-32">
        <div className="container-x grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Get in Touch" title="Association contact details" />
            <Reveal delay={0.1} className="mt-10 space-y-4">
              {items.length ? (
                items.map(({ I, label, value, href }) => (
                  <div key={label} className="group flex gap-5 border border-line p-6 transition-all duration-500 hover:border-gold hover:shadow-lift rounded-2xl">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy text-gold transition-transform duration-500 group-hover:rotate-[360deg]">
                      <I size={18} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">{label}</p>
                      {href ? (
                        <a href={href} className="mt-1 block text-lg text-navy hover:text-gold-ink">
                          {value}
                        </a>
                      ) : (
                        <p className="mt-1 whitespace-pre-line text-lg text-navy">{value}</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="border-l-2 border-gold/50 bg-paper px-5 py-4 text-muted">Please use the form to send the association a message.</p>
              )}
              <SocialLinks contact={c} dark className="pt-4" />
            </Reveal>
          </div>
          <Reveal delay={0.15} className="lg:col-span-7">
            <div className="border border-line bg-paper p-6 sm:p-10 rounded-2xl">
              <h2 className="text-3xl">Send a message</h2>
              <p className="mb-8 mt-2 text-[15px]">
                Complete the form and your message will be sent to the association. Fields marked <span className="text-danger">*</span> are required.
              </p>
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </section>
      {map && (
        <section className="h-[420px] bg-mist">
          <iframe title="Map" src={map} className="h-full w-full grayscale-[40%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </section>
      )}
    </>
  );
}
