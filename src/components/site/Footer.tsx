import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Settings } from "@/lib/settings";
import { Wordmark } from "./Header";
import { SocialLinks } from "./Social";
import { NewsletterForm } from "./Forms";

const LINKS = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/history", "History"],
  ["/committee", "Committee"],
  ["/membership", "Membership"],
  ["/events", "Events"],
  ["/cadet-support", "Cadet Support"],
  ["/finance", "Finance"],
  ["/governance", "Governance & AGM"],
  ["/blogs", "Blogs"],
  ["/contact", "Contact"],
  ["/members", "Member Login"],
];

export function Footer({ s }: { s: Settings }) {
  const c = s.contact;
  return (
    <footer className="relative overflow-hidden bg-navy-deep text-white/70">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 lg:py-20">
        <div className="md:col-span-5">
          <Wordmark shortName={s.general.shortName} siteName={s.general.siteName} logo={s.general.logo} />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed">{s.general.tagline}</p>
          <p className="mt-5 text-[11px] font-semibold tracking-[0.2em] text-white/45 uppercase">DMET Day · {s.general.dmetDay}</p>
          <SocialLinks contact={c} className="mt-6" />
        </div>
        <div className="md:col-span-3">
          <p className="mb-5 font-serif text-xs tracking-[0.2em] text-gold uppercase">Quick Links</p>
          <ul className="footer-links grid grid-cols-2 gap-x-6 gap-y-1 text-[15px] sm:gap-y-3">
            {LINKS.map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="transition-colors hover:text-gold">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-4">
          <p className="mb-5 font-serif text-xs tracking-[0.2em] text-gold uppercase">Contact</p>
          <ul className="space-y-4 text-[15px]">
            {c.email && (
              <li className="flex gap-3">
                <Mail size={18} className="mt-0.5 shrink-0 text-gold" />
                <a href={`mailto:${c.email}`} className="hover:text-gold">
                  {c.email}
                </a>
              </li>
            )}
            {c.phone && (
              <li className="flex gap-3">
                <Phone size={18} className="mt-0.5 shrink-0 text-gold" />
                <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="hover:text-gold">
                  {c.phone}
                </a>
              </li>
            )}
            {c.address && (
              <li className="flex gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-gold" />
                <span className="whitespace-pre-line">{c.address}</span>
              </li>
            )}
            <li>
              <Link href="/contact" className="link-arrow !text-white hover:!text-gold">
                Send the association a message →
              </Link>
            </li>
          </ul>
          <p className="mb-3 mt-8 font-serif text-xs tracking-[0.2em] text-gold uppercase">Stay informed</p>
          <p className="mb-3 text-sm">News, events and DMET Day announcements by email.</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col justify-between gap-2 py-6 text-xs text-white/45 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {s.general.siteName}. All Rights Reserved.
          </p>
          <p>{s.general.shortName}</p>
        </div>
      </div>
    </footer>
  );
}
