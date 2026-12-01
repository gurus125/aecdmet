"use server";

import { randomBytes } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimited } from "@/lib/ratelimit";
import { getSettings } from "@/lib/settings";
import { siteOrigin } from "@/lib/site";
import { razorpayConfigured } from "@/lib/razorpay";
import { button, escapeHtml, layout, notifyAdmins, sendEmail, table } from "@/lib/email";
import { formatDate } from "@/lib/utils";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string>; payUrl?: string };

function fieldErrors(e: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of e.issues) {
    const k = String(i.path[0]);
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

const req = (label: string, max = 200) => z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
const opt = (max = 200) => z.string().trim().max(max).optional().default("");
const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(160);

/* ---------------- Membership application ---------------- */

const membershipSchema = z.object({
  fullName: req("Full name", 120),
  email,
  phone: req("Phone number", 30).regex(/^[+\d][\d\s()-]{6,}$/, "Enter a valid phone number"),
  institute: z.enum(["DMET", "MERI", "IMU Kolkata"], { message: "Select DMET / MERI" }),
  batch: req("Batch", 60),
  yearOfPassing: z
    .string()
    .trim()
    .regex(/^(19|20)\d{2}$/, "Enter a four-digit year"),
  profession: req("Current profession", 120),
  organisation: opt(160),
  country: req("Current country", 80),
  category: req("Membership category", 120),
  additional: opt(2000),
  consent: z.literal("on", { message: "Please confirm to continue" }),
});

export async function submitMembership(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("website")) return { ok: true, message: "Thank you." }; // honeypot
  if (await rateLimited("membership", 5)) return { ok: false, message: "Too many submissions. Please try again later." };
  const parsed = membershipSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { consent: _c, ...data } = parsed.data;

  const category = await prisma.membershipCategory.findFirst({ where: { name: data.category, published: true } });
  const amount = category?.amount ?? 0;
  const payToken = amount > 0 ? randomBytes(24).toString("base64url") : null;
  const app = await prisma.membershipApplication.create({ data: { ...data, amount, payToken } });

  const s = await getSettings();
  const origin = await siteOrigin();
  const payUrl = payToken && razorpayConfigured() ? `${origin}/pay/${payToken}` : undefined;

  const details = table([
    ["Name", app.fullName],
    ["Email", app.email],
    ["Phone", app.phone],
    ["Institute / batch", `${app.institute} ${app.batch} (${app.yearOfPassing})`],
    ["Profession", [app.profession, app.organisation].filter(Boolean).join(", ")],
    ["Country", app.country],
    ["Category", app.category + (amount ? ` — ₹${amount.toLocaleString("en-IN")}` : "")],
    ["Additional information", app.additional],
  ]);
  await Promise.all([
    notifyAdmins(
      `New membership application: ${app.fullName}`,
      "New membership application",
      `${details}${button(`${origin}/admin/applications/${app.id}`, "Review application")}`,
      app.email,
    ),
    s.notifications.confirmApplicant === "true" &&
      sendEmail({
        to: app.email,
        subject: "We have received your AEC-DMET membership application",
        html: layout(
          "Application received",
          `<p>Dear ${escapeHtml(app.fullName)},</p><p>Thank you for applying for membership of the ${escapeHtml(s.general.siteName)}. Every application is reviewed by the association and we will contact you by email.</p>${
            payUrl ? `<p>Your membership fee of <strong>₹${amount.toLocaleString("en-IN")}</strong> can be paid securely online:</p>${button(payUrl, "Pay membership fee")}` : ""
          }${details}`,
        ),
      }),
  ]);

  return {
    ok: true,
    message: payUrl
      ? `Thank you — your application has been received. You can pay the membership fee of ₹${amount.toLocaleString("en-IN")} online now, or later using the link we have emailed you.`
      : "Thank you — your application has been received. The association will review it and contact you by email.",
    payUrl,
  };
}

/* ---------------- Contact ---------------- */

const contactSchema = z.object({
  fullName: req("Full name", 120),
  email,
  phone: opt(30),
  subject: req("Subject", 160),
  message: req("Message", 5000).min(10, "Message is too short"),
  consent: z.literal("on", { message: "Please agree to continue" }),
});

export async function submitContact(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("website")) return { ok: true, message: "Thank you." };
  if (await rateLimited("contact", 5)) return { ok: false, message: "Too many messages. Please try again later." };
  const parsed = contactSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { consent: _c, ...data } = parsed.data;
  const msg = await prisma.contactMessage.create({ data });
  const s = await getSettings();
  const origin = await siteOrigin();
  await Promise.all([
    notifyAdmins(
      `Website message: ${msg.subject}`,
      "New message from the website",
      `${table([
        ["From", msg.fullName],
        ["Email", msg.email],
        ["Phone", msg.phone],
        ["Subject", msg.subject],
      ])}<p style="white-space:pre-line;border-left:2px solid #c6a15b;padding-left:12px">${escapeHtml(msg.message)}</p><p>Reply to this email to answer ${escapeHtml(msg.fullName)} directly.</p>${button(`${origin}/admin/messages`, "Open messages")}`,
      msg.email,
    ),
    s.notifications.confirmContact === "true" &&
      sendEmail({
        to: msg.email,
        subject: `We received your message: ${msg.subject}`,
        html: layout(
          "Thank you for writing to us",
          `<p>Dear ${escapeHtml(msg.fullName)},</p><p>Your message has reached the ${escapeHtml(s.general.siteName)}. We will respond as soon as possible.</p><p style="white-space:pre-line;color:#6b7c8c;border-left:2px solid #dfe4ea;padding-left:12px">${escapeHtml(msg.message)}</p>`,
        ),
      }),
  ]);
  return { ok: true, message: "Thank you — your message has been sent. The association will respond as soon as possible." };
}

/* ---------------- Newsletter ---------------- */

export async function subscribe(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("website")) return { ok: true, message: "Subscribed." };
  if (await rateLimited("subscribe", 5)) return { ok: false, message: "Too many attempts. Please try again later." };
  const parsed = z.object({ email, name: opt(120) }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Enter a valid email address." };
  const { email: e, name } = parsed.data;
  await prisma.subscriber.upsert({
    where: { email: e },
    create: { email: e, name, token: randomBytes(18).toString("base64url") },
    update: { active: true, ...(name ? { name } : {}) },
  });
  return { ok: true, message: "Thank you — you are subscribed to association updates." };
}

/* ---------------- Event registration (RSVP) ---------------- */

const rsvpSchema = z.object({
  fullName: req("Full name", 120),
  email,
  phone: opt(30),
  batch: opt(60),
  guests: z.coerce.number().int().min(0, "Cannot be negative").max(10, "Up to 10 guests"),
  note: opt(500),
});

export async function submitRsvp(eventId: string, _: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("website")) return { ok: true, message: "Registered." };
  if (await rateLimited("rsvp", 8)) return { ok: false, message: "Too many attempts. Please try again later." };
  const parsed = rsvpSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", errors: fieldErrors(parsed.error) };
  const ev = await prisma.event.findFirst({ where: { id: eventId, published: true, rsvpEnabled: true } });
  if (!ev) return { ok: false, message: "Registration for this event is not open." };
  if (ev.rsvpDeadline && ev.rsvpDeadline.getTime() + 86400 * 1000 < Date.now()) return { ok: false, message: "Registration for this event has closed." };

  const d = parsed.data;
  const existing = await prisma.rsvp.findUnique({ where: { eventId_email: { eventId, email: d.email } } });
  if (ev.capacity > 0) {
    const agg = await prisma.rsvp.aggregate({ where: { eventId, NOT: existing ? { id: existing.id } : undefined }, _count: true, _sum: { guests: true } });
    const taken = agg._count + (agg._sum.guests ?? 0);
    if (taken + 1 + d.guests > ev.capacity) {
      const left = Math.max(0, ev.capacity - taken);
      return { ok: false, message: left ? `Only ${left} place${left === 1 ? "" : "s"} left — please reduce your guests.` : "Sorry, this event is full." };
    }
  }
  await prisma.rsvp.upsert({ where: { eventId_email: { eventId, email: d.email } }, create: { ...d, eventId }, update: d });

  const origin = await siteOrigin();
  await sendEmail({
    to: d.email,
    subject: `Registration confirmed: ${ev.title}`,
    html: layout(
      "You're registered",
      `<p>Dear ${escapeHtml(d.fullName)},</p><p>Your registration for <strong>${escapeHtml(ev.title)}</strong> is confirmed${existing ? " (your earlier registration was updated)" : ""}.</p>${table([
        ["Date", ev.date ? formatDate(ev.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "To be confirmed"],
        ["Venue", ev.venue || "To be confirmed"],
        ["Attendees", `You${d.guests ? ` + ${d.guests} guest${d.guests === 1 ? "" : "s"}` : ""}`],
      ])}${button(`${origin}/events/${ev.slug}`, "Event details")}`,
    ),
  });
  return {
    ok: true,
    message: existing ? "Your registration has been updated. A confirmation has been sent to your email." : "You're registered! A confirmation has been sent to your email.",
  };
}
