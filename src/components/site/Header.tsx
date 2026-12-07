"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronRight, Mail, Megaphone, Menu, Phone, Search, UserRound, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SearchDialog } from "./SearchDialog";

type NavItem = { href: string; label: string; children?: { href: string; label: string; desc: string }[] };

const NAV: NavItem[] = [
  { href: "/", label: "Home" },
  {
    href: "/about",
    label: "About Us",
    children: [
      { href: "/about", label: "About AEC-DMET", desc: "Who we are, our purpose and community" },
      { href: "/history", label: "History of DMET", desc: "From 1949 to IMU Kolkata Campus" },
      { href: "/governance", label: "Governance & AGM", desc: "Roles, AGM, minutes and elections" },
      { href: "/finance", label: "Finance & Transparency", desc: "Audited accounts and how funds help cadets" },
    ],
  },
  { href: "/committee", label: "Executive Committee" },
  { href: "/membership", label: "Membership" },
  { href: "/events", label: "Events & Gallery" },
  { href: "/cadet-support", label: "Cadet Support" },
  { href: "/blogs", label: "Blogs" },
  { href: "/contact", label: "Contact" },
];

export type Announcement = { text: string; link?: string; label?: string } | null;
export type QuickContact = { phone?: string; email?: string; whatsapp?: string };

export function Wordmark({ shortName, siteName, logo }: { shortName: string; siteName: string; logo?: string }) {
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt={siteName} className="h-11 w-auto" />;
  }
  const [a, b] = shortName.includes("-") ? shortName.split("-") : [shortName, ""];
  return (
    <span className="flex items-center gap-3 border-l border-gold pl-3">
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[22px] tracking-wide text-white">
          {a}
          {b && <span className="mx-1 inline-block h-1 w-1 -translate-y-1 rounded-full bg-gold align-middle" />}
          {b}
        </span>
        <span className="mt-1.5 hidden whitespace-nowrap text-[9px] font-semibold tracking-[0.18em] text-white/60 uppercase sm:block xl:hidden min-[1420px]:block">{siteName}</span>
      </span>
    </span>
  );
}

/** Small hash so a dismissed announcement re-appears when its text changes. */
const hash = (s: string) => String([...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));

function AnnouncementBar({ a, onClose }: { a: NonNullable<Announcement>; onClose: () => void }) {
  const external = !!a.link && /^https?:\/\//.test(a.link);
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
      <div className="relative flex items-center justify-center gap-3 bg-gradient-to-r from-gold via-gold-bright to-gold px-12 py-2 text-center text-[13px] font-medium text-navy-ink">
        <Megaphone size={15} className="hidden shrink-0 sm:block" />
        <span className="line-clamp-2">{a.text}</span>
        {a.link &&
          (external ? (
            <a href={a.link} target="_blank" rel="noopener noreferrer" className="group inline-flex shrink-0 items-center gap-1 font-bold underline-offset-4 hover:underline">
              {a.label || "Learn more"} <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </a>
          ) : (
            <Link href={a.link} className="group inline-flex shrink-0 items-center gap-1 font-bold underline-offset-4 hover:underline">
              {a.label || "Learn more"} <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        <button type="button" onClick={onClose} aria-label="Dismiss announcement" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 hover:bg-navy-ink/10">
          <X size={14} />
        </button>
      </div>
    </motion.div>
  );
}

export function Header({
  shortName,
  siteName,
  logo,
  announcement = null,
  contact = {},
}: {
  shortName: string;
  siteName: string;
  logo?: string;
  announcement?: Announcement;
  contact?: QuickContact;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [search, setSearch] = useState(false);
  const [showAnn, setShowAnn] = useState(false);
  const lastY = useRef(0);
  const headerRef = useRef<HTMLElement>(null);
  const [hh, setHh] = useState(84);

  // Real header height (changes with scroll state and the announcement bar) — the mobile menu opens just below it
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHh(el.getBoundingClientRect().height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Scroll: solid background once scrolled; slide away when scrolling down, return when scrolling up
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        const d = y - lastY.current;
        if (Math.abs(d) > 6) {
          setHidden(d > 0 && y > 260);
          lastY.current = y;
        }
      });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const isHidden = hidden && !open && !search && !drop;
  useEffect(() => {
    document.documentElement.dataset.header = isHidden ? "hidden" : "shown";
  }, [isHidden]);

  useEffect(() => {
    setOpen(false);
    setDrop(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open || search ? "hidden" : "";
  }, [open, search]);

  // Keyboard: Esc closes menus; Ctrl/⌘+K or "/" opens search
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setDrop(false);
        setSearch(false);
      }
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable;
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(false);
        setSearch(true);
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  // Announcement: shown unless this exact text was dismissed on this device
  useEffect(() => {
    if (!announcement?.text) return;
    let dismissed = false;
    try {
      dismissed = localStorage.getItem("aec-ann-dismissed") === hash(announcement.text);
    } catch {}
    setShowAnn(!dismissed);
  }, [announcement?.text]);
  const dismissAnn = () => {
    setShowAnn(false);
    try {
      if (announcement?.text) localStorage.setItem("aec-ann-dismissed", hash(announcement.text));
    } catch {}
  };

  const isActive = (n: NavItem) =>
    n.href === "/" ? pathname === "/" : n.children ? n.children.some((c) => pathname.startsWith(c.href)) : pathname.startsWith(n.href);
  const about = NAV.find((n) => n.children)!.children!;
  const main = NAV.filter((n) => !n.children);

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
          isHidden && "-translate-y-full",
          scrolled || open ? "border-b border-white/10 bg-navy-ink/85 shadow-[0_10px_40px_-20px_rgb(0_0_0/0.6)] backdrop-blur-xl" : "border-b border-white/5 bg-transparent",
        )}
      >
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-lg focus:bg-gold focus:px-3 focus:py-2 focus:text-navy">
          Skip to content
        </a>
        <AnimatePresence>{announcement?.text && showAnn && <AnnouncementBar a={announcement} onClose={dismissAnn} />}</AnimatePresence>
        <div className={cn("container-x flex items-center justify-between gap-4 transition-[height] duration-500", scrolled ? "h-[68px]" : "h-[84px]")}>
          <Link href="/" aria-label={`${siteName} — home`} className="shrink-0">
            <Wordmark shortName={shortName} siteName={siteName} logo={logo} />
          </Link>

          <nav className="hidden items-center xl:flex" aria-label="Main">
            {NAV.map((n) =>
              n.children ? (
                <div key={n.label} className="relative" onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)}>
                  <button
                    type="button"
                    aria-expanded={drop}
                    aria-haspopup="true"
                    onClick={() => setDrop((d) => !d)}
                    className={cn(
                      "relative flex items-center gap-1 whitespace-nowrap px-[7px] py-2 text-[13px] transition-colors min-[1420px]:px-3 min-[1420px]:text-[13.5px]",
                      isActive(n) ? "text-white" : "text-white/75 hover:text-white",
                    )}
                  >
                    {n.label}
                    <ChevronDown size={13} className={cn("transition-transform", drop && "rotate-180")} />
                    {isActive(n) && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold" />}
                  </button>
                  <AnimatePresence>
                    {drop && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="absolute left-0 top-full w-80 origin-top-left pt-3"
                      >
                        <div className="rounded-2xl border border-white/10 bg-navy-deep/95 p-2 shadow-lift backdrop-blur-md">
                          {n.children.map((c, i) => (
                            <motion.div key={c.href} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                              <Link href={c.href} className="group flex items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-white/5">
                                <span className="flex-1">
                                  <span className="block text-[15px] font-semibold text-white group-hover:text-gold-bright">{c.label}</span>
                                  <span className="mt-0.5 block text-xs text-white/55">{c.desc}</span>
                                </span>
                                <ChevronRight size={15} className="-translate-x-1 text-gold-bright opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                              </Link>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "relative whitespace-nowrap px-[7px] py-2 text-[13px] transition-colors min-[1420px]:px-3 min-[1420px]:text-[13.5px]",
                    isActive(n) ? "text-white" : "text-white/75 hover:text-white",
                  )}
                >
                  {n.label}
                  {isActive(n) && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold" />}
                </Link>
              ),
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearch(true)}
              aria-label="Search the website (Ctrl+K)"
              title="Search (Ctrl+K)"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-gold hover:text-gold xl:h-9 xl:w-9 min-[1420px]:h-10 min-[1420px]:w-10"
            >
              <Search size={16} />
            </button>
            <Link
              href="/members"
              aria-label="Member login"
              title="Member login"
              className={cn(
                "hidden h-10 w-10 items-center justify-center rounded-full border transition-colors sm:flex xl:h-9 xl:w-9 min-[1420px]:h-10 min-[1420px]:w-10",
                pathname.startsWith("/members") ? "border-gold text-gold" : "border-white/25 text-white/80 hover:border-gold hover:text-gold",
              )}
            >
              <UserRound size={16} />
            </Link>
            <Link href="/membership#apply" className="btn btn-gold hidden whitespace-nowrap !px-4 !py-2.5 !text-[13px] sm:inline-flex min-[1420px]:!px-5">
              Become a Member
            </Link>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center text-white xl:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={open ? "x" : "m"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                  {open ? <X size={24} /> : <Menu size={24} />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>

      </header>
      {/* Mobile / tablet menu — rendered outside <header>: the header's blur/transform would otherwise
          trap this fixed panel inside the header's own box (making it invisible) */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            id="mobile-menu"
            className="fixed inset-x-0 bottom-0 z-[49] flex flex-col bg-navy-deep xl:hidden"
            style={{ top: hh }}
          >
            <nav className="container-x flex-1 overflow-y-auto pb-6 pt-4" aria-label="Mobile">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setSearch(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-[15px] text-white/60"
              >
                <Search size={17} className="text-gold-bright" /> Search the website…
              </button>
              <ul className="mt-3">
                {main.map((n, i) => {
                  const active = n.href === "/" ? pathname === "/" : pathname.startsWith(n.href);
                  return (
                    <motion.li key={n.href} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 + i * 0.035 }}>
                      <Link href={n.href} className={cn("flex items-center justify-between border-b border-white/10 py-3.5 text-lg font-semibold", active ? "text-gold-bright" : "text-white")}>
                        {n.label}
                        <ChevronRight size={18} className={active ? "text-gold-bright" : "text-white/30"} />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 text-[11px] font-semibold tracking-[0.2em] text-white/40 uppercase">
                About us
              </motion.p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {about.map((c, i) => (
                  <motion.div key={c.href} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.04 }}>
                    <Link
                      href={c.href}
                      className={cn(
                        "block h-full rounded-xl border p-3 transition-colors",
                        pathname.startsWith(c.href) ? "border-gold/50 bg-gold/10" : "border-white/10 bg-white/[0.03] hover:border-white/25",
                      )}
                    >
                      <span className="block text-[14px] font-semibold text-white">{c.label}</span>
                      <span className="mt-0.5 block text-[11.5px] leading-snug text-white/50">{c.desc}</span>
                    </Link>
                  </motion.div>
                ))}
              </div>
              {(contact.phone || contact.email || contact.whatsapp) && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {contact.phone && (
                    <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/80">
                      <Phone size={14} className="text-gold-bright" /> Call
                    </a>
                  )}
                  {contact.email && (
                    <a href={`mailto:${contact.email}`} className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/80">
                      <Mail size={14} className="text-gold-bright" /> Email
                    </a>
                  )}
                  {contact.whatsapp && (
                    <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/80">
                      <span className="h-2 w-2 rounded-full bg-[#25D366]" /> WhatsApp
                    </a>
                  )}
                </div>
              )}
            </nav>
            {/* Primary actions stay visible at the bottom */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-2 gap-3 border-t border-white/10 bg-navy-ink/80 px-5 py-4 backdrop-blur"
            >
              <Link href="/membership#apply" className="btn btn-gold !px-3">
                Become a Member
              </Link>
              <Link href="/members" className="btn btn-ghost-light !px-3">
                <UserRound size={15} /> Member Login
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
    </>
  );
}
