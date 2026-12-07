import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { SiteChrome } from "@/components/site/Chrome";
import { getSettings } from "@/lib/settings";
import { siteOrigin } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const origin = await siteOrigin();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: s.general.siteName,
    alternateName: s.general.shortName,
    url: origin,
    logo: s.general.logo ? new URL(s.general.logo, origin).toString() : `${origin}/favicon.svg`,
    description: s.general.tagline,
    ...(s.contact.email ? { email: s.contact.email } : {}),
    ...(s.contact.phone ? { telephone: s.contact.phone } : {}),
    ...(s.contact.address ? { address: { "@type": "PostalAddress", streetAddress: s.contact.address, addressCountry: "IN" } } : {}),
    sameAs: ["facebook", "linkedin", "instagram", "youtube", "x"].map((k) => s.contact[k]).filter(Boolean),
  };
  return (
    <>
      <Header
        shortName={s.general.shortName}
        siteName={s.general.siteName}
        logo={s.general.logo}
        announcement={s.general.announcement ? { text: s.general.announcement, link: s.general.announcementLink, label: s.general.announcementLabel } : null}
        contact={{ phone: s.contact.phone, email: s.contact.email, whatsapp: s.contact.whatsapp }}
      />
      <main id="main">{children}</main>
      <Footer s={s} />
      <SiteChrome whatsapp={s.contact.whatsapp || undefined} />
      <script
        type="application/ld+json"
        // Structured data so search engines show the association's name, logo and social profiles
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
