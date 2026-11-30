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
import type { Field } from "@/lib/fields";

/* ---------------- Auth ---------------- */

const attempts = new Map<string, { n: number; t: number }>();
let dummyHash: string | null = null;

export async function login(_: { error: string }, fd: FormData) {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const a = attempts.get(email);
  if (a && a.n >= 5 && Date.now() - a.t < 15 * 60 * 1000) return { error: "Too many attempts. Try again in 15 minutes." };

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : await bcrypt.compare(password, (dummyHash ??= await bcrypt.hash("timing-equaliser", 10)));
  if (!user || !ok) {
    attempts.set(email, { n: (a?.n ?? 0) + 1, t: Date.now() });
    return { error: "Incorrect email or password." };
  }
  attempts.delete(email);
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
    return { error: `Could not save: ${(e as Error).message.split("\n").pop()}` };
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
  await prisma.membershipApplication.update({ where: { id }, data: { status, adminNotes: String(fd.get("adminNotes") ?? "") } });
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
