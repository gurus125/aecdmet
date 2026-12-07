"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, UserRound, X } from "lucide-react";
import { cn } from "@/lib/utils";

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

export function Header({ shortName, siteName, logo }: { shortName: string; siteName: string; logo?: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setOpen(false);
    setDrop(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (n: NavItem) =>
    n.href === "/" ? pathname === "/" : n.children ? n.children.some((c) => pathname.startsWith(c.href)) : pathname.startsWith(n.href);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled ? "border-b border-white/10 bg-navy-ink/80 shadow-[0_10px_40px_-20px_rgb(0_0_0/0.6)] backdrop-blur-xl" : "border-b border-white/5 bg-transparent",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-gold focus:px-3 focus:py-2 focus:text-navy">
        Skip to content
      </a>
      <div className={cn("container-x flex items-center justify-between gap-5 transition-all duration-500", scrolled ? "h-[68px]" : "h-[84px]")}>
        <Link href="/" aria-label={`${siteName} — home`}>
          <Wordmark shortName={shortName} siteName={siteName} logo={logo} />
        </Link>

        <nav className="hidden items-center xl:flex" aria-label="Main">
          {NAV.map((n) =>
            n.children ? (
              <div key={n.label} className="relative" onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)}>
                <button
                  type="button"
                  aria-expanded={drop}
                  onClick={() => setDrop((d) => !d)}
                  className={cn("relative flex items-center gap-1 whitespace-nowrap px-2 py-2 text-[13px] transition-colors min-[1420px]:px-3 min-[1420px]:text-[13.5px]", isActive(n) ? "text-white" : "text-white/75 hover:text-white")}
                >
                  {n.label}
                  <ChevronDown size={13} className={cn("transition-transform", drop && "rotate-180")} />
                  {isActive(n) && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold" />}
                </button>
                <AnimatePresence>
                  {drop && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-0 top-full w-72 pt-3"
                    >
                      <div className="border border-white/10 bg-navy-deep/95 p-2 shadow-lift backdrop-blur-md">
                        {n.children.map((c) => (
                          <Link key={c.href} href={c.href} className="group block px-4 py-3 transition-colors hover:bg-white/5">
                            <span className="block font-serif text-[17px] text-white group-hover:text-gold">{c.label}</span>
                            <span className="mt-0.5 block text-xs text-white/55">{c.desc}</span>
                          </Link>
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
                className={cn("relative whitespace-nowrap px-2 py-2 text-[13px] transition-colors min-[1420px]:px-3 min-[1420px]:text-[13.5px]", isActive(n) ? "text-white" : "text-white/75 hover:text-white")}
              >
                {n.label}
                {isActive(n) && <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-px bg-gold" />}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/members"
            aria-label="Member login"
            title="Member login"
            className={cn("hidden h-10 w-10 items-center justify-center rounded-full border transition-colors sm:flex", pathname.startsWith("/members") ? "border-gold text-gold" : "border-white/25 text-white/80 hover:border-gold hover:text-gold")}
          >
            <UserRound size={17} />
          </Link>
          <Link href="/membership#apply" className="btn btn-gold hidden whitespace-nowrap !px-4 !py-2.5 !text-[13px] sm:inline-flex min-[1420px]:!px-5">
            Become a Member
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center text-white xl:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 top-[68px] overflow-y-auto bg-navy-deep xl:hidden"
          >
            <nav className="container-x flex flex-col py-6" aria-label="Mobile">
              {NAV.flatMap((n) => (n.children ? n.children.map((c) => ({ href: c.href, label: c.label })) : [{ href: n.href, label: n.label }])).map(
                (n, i) => (
                  <motion.div key={n.href + n.label} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                    <Link
                      href={n.href}
                      className={cn(
                        "block border-b border-white/10 py-4 font-serif text-2xl",
                        (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)) ? "text-gold" : "text-white",
                      )}
                    >
                      {n.label}
                    </Link>
                  </motion.div>
                ),
              )}
              <Link href="/membership#apply" className="btn btn-gold mt-8">
                Become a Member
              </Link>
              <Link href="/members" className="btn btn-ghost-light mt-3">
                <UserRound size={14} /> Member Login
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
