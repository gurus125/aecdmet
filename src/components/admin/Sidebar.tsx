"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Anchor,
  BookOpen,
  CalendarDays,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  History,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  UserCog,
  Users,
  Wallet,
  X,
  FolderOpen,
  ClipboardList,
  IndianRupee,
  Contact,
  Megaphone,
  BellRing,
  Landmark,
  UserCheck,
  Gavel,
} from "lucide-react";
import { logout } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

const GROUPS = [
  {
    title: "",
    items: [{ href: "/admin", label: "Dashboard", I: LayoutDashboard }],
  },
  {
    title: "Inbox",
    items: [
      { href: "/admin/applications", label: "Applications", I: FileText, badge: "applications" },
      { href: "/admin/messages", label: "Messages", I: Inbox, badge: "messages" },
      { href: "/admin/registrations", label: "Event registrations", I: ClipboardList },
      { href: "/admin/payments", label: "Payments", I: IndianRupee },
      { href: "/admin/finance", label: "Finance & audit", I: Landmark },
      { href: "/admin/meetings", label: "AGM & meetings", I: Gavel },
    ],
  },
  {
    title: "Members",
    items: [
      { href: "/admin/members", label: "Member register", I: Contact },
      { href: "/admin/committee-submissions", label: "Committee submissions", I: UserCheck, badge: "committee" },
      { href: "/admin/newsletter", label: "Newsletter", I: Megaphone },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/events", label: "Events", I: CalendarDays },
      { href: "/admin/gallery", label: "Gallery", I: Images },
      { href: "/admin/blogs", label: "Blogs", I: Newspaper },
      { href: "/admin/committee", label: "Committee", I: Users },
      { href: "/admin/milestones", label: "History milestones", I: History },
      { href: "/admin/archive", label: "Archive", I: BookOpen },
      { href: "/admin/cadet-programmes", label: "Cadet programmes", I: GraduationCap },
      { href: "/admin/membership-categories", label: "Membership categories", I: Wallet },
      { href: "/admin/faqs", label: "FAQs", I: HelpCircle },
      { href: "/admin/media", label: "Media library", I: FolderOpen },
    ],
  },
  {
    title: "Site settings",
    items: [
      { href: "/admin/settings/general", label: "General", I: Settings },
      { href: "/admin/settings/home", label: "Home page", I: Anchor },
      { href: "/admin/settings/about", label: "About page", I: Settings },
      { href: "/admin/settings/history", label: "History page", I: Settings },
      { href: "/admin/settings/membership", label: "Membership", I: Settings },
      { href: "/admin/settings/cadet", label: "Cadet support", I: Settings },
      { href: "/admin/settings/contact", label: "Contact & social", I: Settings },
      { href: "/admin/settings/notifications", label: "Email & notifications", I: BellRing },
      { href: "/admin/settings/governance", label: "Governance page", I: Settings },
      { href: "/admin/account", label: "Admins & password", I: UserCog },
    ],
  },
];

export function Sidebar({ name, counts }: { name: string; counts: Record<string, number> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/admin" ? pathname === "/admin" : pathname === h || pathname.startsWith(h + "/"));

  const nav = (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
      {GROUPS.map((g) => (
        <div key={g.title}>
          {g.title && <p className="mb-2 px-3 text-[10px] font-semibold tracking-[0.18em] text-white/40 uppercase">{g.title}</p>}
          <ul className="space-y-0.5">
            {g.items.map(({ href, label, I, ...rest }) => {
              const badge = "badge" in rest ? counts[rest.badge as string] : 0;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                      active(href) ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <I size={16} className={active(href) ? "text-gold" : ""} />
                    <span className="flex-1">{label}</span>
                    {badge > 0 && <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-navy">{badge}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const shell = (
    <div className="flex h-full flex-col bg-navy-deep">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin" className="font-serif text-lg text-white">
          AEC<span className="text-gold">·</span>DMET <span className="ml-1 text-xs font-sans tracking-widest text-white/50 uppercase">Admin</span>
        </Link>
        <button className="text-white lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X size={20} />
        </button>
      </div>
      {nav}
      <div className="space-y-1 border-t border-white/10 p-3">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/65 hover:bg-white/5 hover:text-white">
          <ExternalLink size={16} /> View website
        </a>
        <form action={logout}>
          <button className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-white/65 hover:bg-white/5 hover:text-white">
            <LogOut size={16} /> Sign out <span className="ml-auto truncate text-xs text-white/35">{name}</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 bg-navy-deep px-4 lg:hidden">
        <button className="text-white" onClick={() => setOpen(true)} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <span className="font-serif text-white">AEC·DMET Admin</span>
      </div>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">{shell}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72">{shell}</aside>
        </div>
      )}
    </>
  );
}
