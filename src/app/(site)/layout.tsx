import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <Header shortName={s.general.shortName} siteName={s.general.siteName} logo={s.general.logo} />
      <main id="main">{children}</main>
      <Footer s={s} />
    </>
  );
}
