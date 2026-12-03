"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getResource } from "@/lib/resources";
import { SETTINGS_GROUPS } from "@/lib/settings";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from "@/lib/session";
import { isAllowedUrl, removeStoredFile } from "@/lib/uploads";
import { slugify } from "@/lib/utils";
import { clearRateLimit, rateLimited } from "@/lib/ratelimit";
import { getSettings } from "@/lib/settings";
import { button, emailConfigured, escapeHtml, layout, mdToEmailHtml, sendBatch, sendEmail } from "@/lib/email";
import { issueMemberToken } from "@/lib/memberAuth";
import { siteOrigin } from "@/lib/site";
import { parseCsv } from "@/lib/csv";
import { randomBytes } from "node:crypto";
import { rotateCommitteeKey, setCommitteeFormOpen } from "@/lib/committeeForm";
import type { Field } from "@/lib/fields";

/* ---------------- Auth ---------------- */

let dummyHash: string | null = null;

export async function login(_: { error: string }, fd: FormData) {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if ((await rateLimited("admin-login-ip", 20, 15 * 60 * 1000)) || (await rateLimited("admin-login", 6, 15 * 60 * 1000, email)))
    return { error: "Too many attempts. Try again in 15 minutes." };

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : await bcrypt.compare(password, (dummyHash ??= await bcrypt.hash("timing-equaliser", 10)));
  if (!user || !ok) return { error: "Incorrect email or password." };
  await clearRateLimit("admin-login", email);
  if (process.env.NODE_ENV === "production" && (process.env.AUTH_SECRET ?? "").length < 16) {
    return { error: "Server not configured: set the AUTH_SECRET environment variable (16+ characters) and redeploy." };
  }
  const token = await signSession({ sub: user.id, email: user.email, name: user.name });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIES,
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  const next = String(fd.get("next") ?? "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/* ---------------- Generic content CRUD ---------------- */

function parseField(f: Field, fd: FormData): unknown {
  const raw = fd.get(f.name);
  if (f.nullable && !String(raw ?? "").trim()) return null;
  if (f.name === "email" && raw) return String(raw).trim().toLowerCase();
  switch (f.type) {
    case "checkbox":
      return raw === "on";
    case "number":
      return parseInt(String(raw ?? "0"), 10) || 0;
    case "date": {
      const v = String(raw ?? "").trim();
      return v ? new Date(`${v}T00:00:00Z`) : null;
    }
    case "select":
      if (f.optionsFrom) return String(raw ?? "") || null;
      return String(raw ?? f.default ?? "");
    default:
      return String(raw ?? "").trim();
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const delegate = (model: string) => (prisma as any)[model];

export type SaveState = { error?: string; fieldErrors?: Record<string, string> };

export async function saveResource(key: string, id: string, _: SaveState, fd: FormData): Promise<SaveState> {
  await requireAdmin();
  const r = getResource(key);
  if (!r) return { error: "Unknown content type" };
  const data: Record<string, unknown> = {};
  const fieldErrors: Record<string, string> = {};
  for (const f of r.fields) {
    const v = parseField(f, fd);
    if (f.required && (v === "" || v === null)) fieldErrors[f.name] = `${f.label} is required`;
    data[f.name] = v;
  }
  if (Object.keys(fieldErrors).length) return { error: "Please fill in the required fields.", fieldErrors };

  const slugField = r.fields.find((f) => f.type === "slug");
  if (slugField) {
    let base = slugify(String(data[slugField.name] || data[slugField.from!] || "item")) || "item";
    let slug = base;
    for (let i = 2; ; i++) {
      const clash = await delegate(r.model).findFirst({ where: { slug, NOT: id === "new" ? undefined : { id } } });
      if (!clash) break;
      slug = `${base}-${i}`;
    }
    base = slug;
    data[slugField.name] = base;
  }

  try {
    if (id === "new") await delegate(r.model).create({ data });
    else await delegate(r.model).update({ where: { id }, data });
  } catch (e) {
    const err = e as { code?: string; meta?: { target?: string[] }; message: string };
    if (err.code === "P2002") {
      const field = String(err.meta?.target ?? "").includes("email") ? "email" : "slug";
      return { error: "That value is already used by another record.", fieldErrors: { [field]: "Already used by another record" } };
    }
    return { error: `Could not save: ${err.message.split("\n").pop()}` };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/${key}?saved=1`);
}

export async function deleteResource(key: string, id: string) {
  await requireAdmin();
  const r = getResource(key);
  if (!r) return;
  await delegate(r.model).delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect(`/admin/${key}?deleted=1`);
}

export async function togglePublished(key: string, id: string, value: boolean) {
  await requireAdmin();
  const r = getResource(key);
  if (!r || !r.fields.some((f) => f.name === "published")) return;
  await delegate(r.model).update({ where: { id }, data: { published: value } });
  revalidatePath("/", "layout");
}

export async function moveResource(key: string, id: string, dir: -1 | 1) {
  await requireAdmin();
  const r = getResource(key);
  if (!r || !r.fields.some((f) => f.name === "order")) return;
  const rows: { id: string; order: number }[] = await delegate(r.model).findMany({ orderBy: r.orderBy, select: { id: true, order: true } });
  const i = rows.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await prisma.$transaction(rows.map((row, idx) => delegate(r.model).update({ where: { id: row.id }, data: { order: idx * 10 } })));
  revalidatePath("/", "layout");
  revalidatePath(`/admin/${key}`);
}

/** Creates gallery items from already-uploaded file URLs. */
export async function bulkAddGallery(urls: string[], eventId: string | null) {
  await requireAdmin();
  const clean = urls.filter((u) => typeof u === "string" && isAllowedUrl(u));
  const max = await prisma.galleryItem.aggregate({ _max: { order: true } });
  let order = (max._max.order ?? 0) + 10;
  await prisma.galleryItem.createMany({
    data: clean.map((url) => ({
      url,
      type: /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url) ? "video" : "image",
      eventId: eventId || null,
      order: (order += 10),
    })),
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/gallery");
  return clean.length;
}

/* ---------------- Settings ---------------- */

export async function saveSettings(group: string, _: SaveState, fd: FormData): Promise<SaveState> {
  await requireAdmin();
  const g = SETTINGS_GROUPS.find((x) => x.key === group);
  if (!g) return { error: "Unknown settings group" };
  await prisma.$transaction(
    g.fields.map((f) => {
      const value = f.type === "checkbox" ? (fd.get(f.name) === "on" ? "true" : "false") : String(fd.get(f.name) ?? "").trim();
      const key = `${group}.${f.name}`;
      return prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
    }),
  );
  revalidatePath("/", "layout");
  redirect(`/admin/settings/${group}?saved=1`);
}

/* ---------------- Applications & messages ---------------- */

export async function setApplicationStatus(id: string, fd: FormData) {
  await requireAdmin();
  const status = String(fd.get("status"));
  if (!["pending", "approved", "rejected"].includes(status)) return;
  const before = await prisma.membershipApplication.findUnique({ where: { id } });
  const a = await prisma.membershipApplication.update({ where: { id }, data: { status, adminNotes: String(fd.get("adminNotes") ?? "") } });
  if (fd.get("notify") === "on" && before?.status !== status && status !== "pending") {
    const s = await getSettings();
    const text =
      status === "approved"
        ? `<p>Dear ${escapeHtml(a.fullName)},</p><p>We are pleased to inform you that your application for membership of the ${escapeHtml(s.general.siteName)} has been <strong>approved</strong>. Welcome aboard!</p>`
        : `<p>Dear ${escapeHtml(a.fullName)},</p><p>Thank you for applying for membership of the ${escapeHtml(s.general.siteName)}. After review, the association is unable to approve your application at this time. Please contact us if you have any questions.</p>`;
    await sendEmail({ to: a.email, subject: `Your AEC-DMET membership application`, html: layout(status === "approved" ? "Application approved" : "Your application", text) });
  }
  revalidatePath("/admin/applications");
  redirect(`/admin/applications/${id}?saved=1`);
}

export async function deleteApplication(id: string) {
  await requireAdmin();
  await prisma.membershipApplication.delete({ where: { id } });
  revalidatePath("/admin/applications");
  redirect("/admin/applications?deleted=1");
}

export async function setMessageRead(id: string, read: boolean) {
  await requireAdmin();
  await prisma.contactMessage.update({ where: { id }, data: { read } });
  revalidatePath("/admin/messages");
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(id: string) {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin/messages");
}

/* ---------------- Media ---------------- */

export async function deleteMedia(id: string) {
  await requireAdmin();
  const m = await prisma.mediaFile.findUnique({ where: { id } });
  if (!m) return;
  await removeStoredFile(m.url);
  await prisma.mediaFile.delete({ where: { id } });
  revalidatePath("/admin/media");
}

/* ---------------- Account ---------------- */

export async function changePassword(_: SaveState & { ok?: boolean }, fd: FormData) {
  const me = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const user = await prisma.adminUser.findUnique({ where: { id: me.id } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return { error: "Current password is incorrect." };
  if (next.length < 10) return { error: "New password must be at least 10 characters." };
  await prisma.adminUser.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  return { ok: true };
}

export async function addAdmin(_: SaveState & { ok?: boolean }, fd: FormData) {
  await requireAdmin();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const name = String(fd.get("name") ?? "").trim() || "Administrator";
  const password = String(fd.get("password") ?? "");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email." };
  if (password.length < 10) return { error: "Password must be at least 10 characters." };
  if (await prisma.adminUser.findUnique({ where: { email } })) return { error: "An admin with this email already exists." };
  await prisma.adminUser.create({ data: { email, name, passwordHash: await bcrypt.hash(password, 12) } });
  revalidatePath("/admin/account");
  return { ok: true };
}

export async function removeAdmin(id: string) {
  const me = await requireAdmin();
  if (id === me.id) return;
  if ((await prisma.adminUser.count()) <= 1) return;
  await prisma.adminUser.delete({ where: { id } });
  revalidatePath("/admin/account");
}

/* ---------------- Members ---------------- */

/** Creates a member record from an approved application and links the two. */
export async function createMemberFromApplication(applicationId: string) {
  await requireAdmin();
  const a = await prisma.membershipApplication.findUnique({ where: { id: applicationId } });
  if (!a) return;
  if (a.memberId) redirect(`/admin/members/${a.memberId}`);
  const email = a.email.toLowerCase();
  const existing = await prisma.member.findUnique({ where: { email } });
  const data = {
    fullName: a.fullName,
    phone: a.phone,
    institute: a.institute,
    batch: a.batch,
    yearOfPassing: a.yearOfPassing,
    profession: a.profession,
    organisation: a.organisation,
    country: a.country,
    category: a.category,
    feePaid: a.paid,
    applicationId: a.id,
  };
  const m = existing
    ? await prisma.member.update({ where: { id: existing.id }, data })
    : await prisma.member.create({ data: { ...data, email, designation: "Ordinary Member", status: "active", joinedOn: new Date() } });
  await prisma.membershipApplication.update({ where: { id: a.id }, data: { memberId: m.id, status: "approved" } });
  revalidatePath("/admin/members");
  redirect(`/admin/members/${m.id}?saved=1`);
}

export type InviteState = { error?: string; link?: string; emailed?: boolean };

/** Generates a one-time link for the member to set their password; emails it when email is configured. */
export async function inviteMember(memberId: string): Promise<InviteState> {
  await requireAdmin();
  const m = await prisma.member.findUnique({ where: { id: memberId } });
  if (!m) return { error: "Member not found" };
  if (!m.email) return { error: "Add an email address to this member first." };
  const token = await issueMemberToken(m.id, 14);
  const link = `${await siteOrigin()}/members/activate/${token}`;
  const s = await getSettings();
  const emailed = await sendEmail({
    to: m.email,
    subject: m.passwordHash ? "Reset your AEC-DMET member password" : "Your AEC-DMET member account",
    html: layout(
      m.passwordHash ? "Reset your password" : "Welcome to the member portal",
      `<p>Dear ${escapeHtml(m.fullName)},</p><p>${
        m.passwordHash
          ? "Use the button below to choose a new password for the member portal."
          : `You have been invited to the members-only area of the ${escapeHtml(s.general.siteName)} website, where you can view the alumni directory and keep your details up to date.`
      }</p>${button(link, m.passwordHash ? "Choose a new password" : "Set up your account")}<p style="font-size:13px;color:#6b7c8c">This link is valid for 14 days and can be used once.</p>`,
    ),
  });
  return { link, emailed };
}

export async function revokeMemberAccess(memberId: string) {
  await requireAdmin();
  await prisma.member.update({ where: { id: memberId }, data: { passwordHash: null, tokenHash: null, tokenExpires: null } });
  revalidatePath(`/admin/members/${memberId}`);
}

const HEADER_MAP: Record<string, string> = {
  name: "fullName", fullname: "fullName", membername: "fullName",
  designation: "designation", post: "designation", role: "designation", position: "designation",
  membershipno: "membershipNo", membershipnumber: "membershipNo", memberno: "membershipNo", no: "membershipNo",
  category: "category", membershipcategory: "category", type: "category",
  status: "status",
  email: "email", emailaddress: "email", mail: "email",
  phone: "phone", mobile: "phone", phonenumber: "phone", contact: "phone",
  institute: "institute", batch: "batch", yearofpassing: "yearOfPassing", passingyear: "yearOfPassing", year: "yearOfPassing",
  profession: "profession", rank: "profession", occupation: "profession",
  organisation: "organisation", organization: "organisation", company: "organisation", employer: "organisation",
  city: "city", country: "country", address: "address", linkedin: "linkedin", bio: "bio",
  joinedon: "joinedOn", membersince: "joinedOn", joined: "joinedOn", validuntil: "validUntil", expiry: "validUntil",
  feepaid: "feePaid", paid: "feePaid", notes: "notes",
};

function parseDate(v: string) {
  const t = v.trim();
  if (!t) return null;
  const dmy = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/); // Indian format DD/MM/YYYY
  const d = dmy ? new Date(Date.UTC(+dmy[3], +dmy[2] - 1, +dmy[1])) : new Date(t);
  return isNaN(d.getTime()) ? null : d;
}

export type ImportState = { error?: string; created?: number; updated?: number; skipped?: string[] };

/** Imports members from CSV. Matches existing members by email, then membership number. */
export async function importMembers(_: ImportState, fd: FormData): Promise<ImportState> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a CSV file." };
  if (file.size > 5 * 1024 * 1024) return { error: "CSV is larger than 5 MB." };
  const rows = parseCsv(await file.text());
  if (rows.length < 2) return { error: "The CSV has no data rows." };
  const header = rows[0].map((h) => HEADER_MAP[h.toLowerCase().replace(/[^a-z]/g, "")] ?? null);
  if (!header.includes("fullName")) return { error: 'The CSV needs a "Name" or "Full name" column.' };
  let created = 0, updated = 0;
  const skipped: string[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.every((c) => !c.trim())) continue;
    const data: Record<string, unknown> = {};
    header.forEach((h, j) => {
      if (!h) return;
      const v = (r[j] ?? "").trim();
      if (h === "joinedOn" || h === "validUntil") data[h] = parseDate(v);
      else if (h === "feePaid") data[h] = /^(y|yes|true|1|paid)$/i.test(v);
      else if (h === "email") data[h] = v ? v.toLowerCase() : null;
      else if (h === "status") data[h] = ["active", "lapsed", "inactive", "deceased"].includes(v.toLowerCase()) ? v.toLowerCase() : "active";
      else data[h] = v;
    });
    if (!data.fullName) {
      skipped.push(`Row ${i + 1}: no name`);
      continue;
    }
    if (data.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(data.email))) {
      skipped.push(`Row ${i + 1}: invalid email "${data.email}"`);
      data.email = null;
    }
    try {
      let existing: { id: string } | null = null;
      if (data.email) existing = await prisma.member.findUnique({ where: { email: String(data.email) }, select: { id: true } });
      if (!existing && data.membershipNo) existing = await prisma.member.findFirst({ where: { membershipNo: String(data.membershipNo) }, select: { id: true } });
      if (existing) {
        await prisma.member.update({ where: { id: existing.id }, data });
        updated++;
      } else {
        await prisma.member.create({ data: data as { fullName: string } });
        created++;
      }
    } catch (e) {
      skipped.push(`Row ${i + 1}: ${(e as Error).message.split("\n").pop()}`);
    }
  }
  revalidatePath("/admin/members");
  revalidatePath("/", "layout");
  return { created, updated, skipped: skipped.slice(0, 50) };
}

/* ---------------- Event registrations ---------------- */

export async function deleteRsvp(id: string) {
  await requireAdmin();
  await prisma.rsvp.delete({ where: { id } });
  revalidatePath("/admin/registrations");
}

/* ---------------- Payments ---------------- */

/** Makes (or returns) the payment link for an application, so admins can send it manually. */
export async function ensurePayLink(applicationId: string) {
  await requireAdmin();
  const a = await prisma.membershipApplication.findUnique({ where: { id: applicationId } });
  if (!a) return { error: "Not found" };
  const token = a.payToken ?? randomBytes(24).toString("base64url");
  if (!a.payToken) await prisma.membershipApplication.update({ where: { id: a.id }, data: { payToken: token } });
  return { link: `${await siteOrigin()}/pay/${token}` };
}

/* ---------------- Newsletter ---------------- */

export type CampaignState = { error?: string; sent?: number; total?: number; preview?: boolean };

export async function sendCampaign(_: CampaignState, fd: FormData): Promise<CampaignState> {
  await requireAdmin();
  const subject = String(fd.get("subject") ?? "").trim();
  const body = String(fd.get("body") ?? "").trim();
  const audience = String(fd.get("audience") ?? "subscribers");
  const testTo = String(fd.get("testTo") ?? "").trim();
  if (!subject || !body) return { error: "Subject and message are required." };
  if (!emailConfigured()) return { error: "Email sending is not set up yet (RESEND_API_KEY and EMAIL_FROM). See the README." };

  const s = await getSettings();
  const origin = await siteOrigin();
  const html = (token: string | null) =>
    layout(
      subject,
      mdToEmailHtml(body),
      `${escapeHtml(s.notifications.newsletterFooter)}${token ? `<br><a href="${origin}/unsubscribe/${token}" style="color:#6b7c8c">Unsubscribe</a>` : ""}`,
    );

  if (fd.get("mode") === "test") {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(testTo)) return { error: "Enter an email address for the test." };
    const ok = await sendEmail({ to: testTo, subject: `[TEST] ${subject}`, html: html(null) });
    return ok ? { sent: 1, total: 1, preview: true } : { error: "The test email could not be sent — check the server logs." };
  }

  if (audience === "members" || audience === "both") {
    // Every member with an email gets a subscriber row (so they have an unsubscribe link). Opt-outs are respected.
    const members = await prisma.member.findMany({ where: { status: { in: ["active", "lapsed"] }, email: { not: null } }, select: { email: true, fullName: true } });
    for (const m of members) {
      await prisma.subscriber.upsert({
        where: { email: m.email! },
        create: { email: m.email!, name: m.fullName, token: randomBytes(18).toString("base64url") },
        update: {},
      });
    }
  }
  let list: { email: string; token: string }[];
  if (audience === "members") {
    const emails = (await prisma.member.findMany({ where: { status: { in: ["active", "lapsed"] }, email: { not: null } }, select: { email: true } })).map((m) => m.email!);
    list = await prisma.subscriber.findMany({ where: { active: true, email: { in: emails } }, select: { email: true, token: true } });
  } else {
    list = await prisma.subscriber.findMany({ where: { active: true }, select: { email: true, token: true } });
  }
  if (!list.length) return { error: "There is nobody to send to in this audience yet." };
  const sent = await sendBatch(list.map((x) => ({ to: x.email, subject, html: html(x.token) })));
  await prisma.campaign.create({ data: { subject, body, audience, recipients: sent } });
  revalidatePath("/admin/newsletter");
  return { sent, total: list.length };
}

export async function removeSubscriber(id: string) {
  await requireAdmin();
  await prisma.subscriber.delete({ where: { id } });
  revalidatePath("/admin/newsletter");
}

/* ---------------- Committee self-service submissions ---------------- */

export async function approveCommitteeSubmission(id: string, fd: FormData) {
  await requireAdmin();
  const s = await prisma.committeeSubmission.findUnique({ where: { id } });
  if (!s || s.status !== "pending") return;
  const group = fd.get("committeeGroup") === "member" ? "member" : "office";
  const order = parseInt(String(fd.get("committeeOrder") ?? "0"), 10) || 0;
  const details = {
    fullName: s.fullName,
    designation: s.designation,
    institute: s.institute,
    // Only overwrite existing member details with values that were actually provided
    ...Object.fromEntries(
      (["phone", "batch", "yearOfPassing", "profession", "organisation", "city", "linkedin", "bio", "photo"] as const).filter((k) => s[k]).map((k) => [k, s[k]]),
    ),
    onCommittee: true,
    committeeGroup: group,
    committeeOrder: order,
  };
  const existing = await prisma.member.findUnique({ where: { email: s.email } });
  const m = existing
    ? await prisma.member.update({ where: { id: existing.id }, data: details })
    : await prisma.member.create({ data: { ...details, email: s.email, status: "active" } });
  await prisma.committeeSubmission.update({ where: { id }, data: { status: "approved", memberId: m.id } });
  revalidatePath("/", "layout");
  revalidatePath("/admin/committee-submissions");
}

export async function rejectCommitteeSubmission(id: string) {
  await requireAdmin();
  const s = await prisma.committeeSubmission.findUnique({ where: { id } });
  if (!s) return;
  if (s.photo) await removeStoredFile(s.photo);
  await prisma.committeeSubmission.delete({ where: { id } });
  revalidatePath("/admin/committee-submissions");
}

export async function newCommitteeFormLink() {
  await requireAdmin();
  await rotateCommitteeKey();
  revalidatePath("/admin/committee-submissions");
}

export async function toggleCommitteeForm(open: boolean) {
  await requireAdmin();
  await setCommitteeFormOpen(open);
  revalidatePath("/admin/committee-submissions");
}
