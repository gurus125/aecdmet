"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { clearRateLimit, rateLimited } from "@/lib/ratelimit";
import { getMember, hashToken, issueMemberToken, requireMember } from "@/lib/memberAuth";
import { MEMBER_COOKIE, MEMBER_MAX_AGE, signSession } from "@/lib/session";
import { button, emailConfigured, escapeHtml, layout, sendEmail } from "@/lib/email";
import { siteOrigin } from "@/lib/site";
import { saveUpload } from "@/lib/uploads";

type S = { error?: string; ok?: boolean; message?: string };
let dummy: string | null = null;

async function startSession(m: { id: string; email: string | null; fullName: string }) {
  if (process.env.NODE_ENV === "production" && (process.env.AUTH_SECRET ?? "").length < 16) throw new Error("AUTH_SECRET not set");
  const token = await signSession({ sub: m.id, email: m.email ?? "", name: m.fullName }, "member");
  (await cookies()).set(MEMBER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIES,
    path: "/",
    maxAge: MEMBER_MAX_AGE,
  });
  await prisma.member.update({ where: { id: m.id }, data: { lastLoginAt: new Date() } });
}

export async function memberLogin(_: S, fd: FormData): Promise<S> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if ((await rateLimited("member-login-ip", 30, 15 * 60 * 1000)) || (await rateLimited("member-login", 8, 15 * 60 * 1000, email)))
    return { error: "Too many attempts. Try again in 15 minutes." };
  const m = email ? await prisma.member.findUnique({ where: { email } }) : null;
  const ok = m?.passwordHash ? await bcrypt.compare(password, m.passwordHash) : await bcrypt.compare(password, (dummy ??= await bcrypt.hash("x", 10)));
  if (!m || !m.passwordHash || !ok) return { error: "Incorrect email or password. If you have not set up your account yet, use the link the association sent you." };
  if (m.status === "inactive" || m.status === "deceased") return { error: "This membership is not active. Please contact the association." };
  await clearRateLimit("member-login", email);
  await startSession(m);
  redirect("/members");
}

export async function memberLogout() {
  (await cookies()).delete(MEMBER_COOKIE);
  redirect("/members/login");
}

export async function activateAccount(token: string, _: S, fd: FormData): Promise<S> {
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8) return { error: "Choose a password of at least 8 characters." };
  if (password !== confirm) return { error: "The two passwords do not match." };
  const m = await prisma.member.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!m || !m.tokenExpires || m.tokenExpires < new Date()) return { error: "This link has expired or was already used. Ask the association for a new one, or use “Forgot password”." };
  await prisma.member.update({ where: { id: m.id }, data: { passwordHash: await bcrypt.hash(password, 12), tokenHash: null, tokenExpires: null } });
  await startSession(m);
  redirect("/members/profile?welcome=1");
}

export async function forgotPassword(_: S, fd: FormData): Promise<S> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const generic = { ok: true, message: "If that email belongs to a member, a link to set a new password has been sent. Please check your inbox (and spam folder)." };
  if (!emailConfigured()) return { error: "Password emails are not available yet — please contact the association to receive a new link." };
  if ((await rateLimited("forgot", 5, 60 * 60 * 1000)) || (await rateLimited("forgot-email", 3, 60 * 60 * 1000, email))) return generic;
  const m = email ? await prisma.member.findUnique({ where: { email } }) : null;
  if (m && m.status !== "inactive" && m.status !== "deceased") {
    const token = await issueMemberToken(m.id, 1);
    const link = `${await siteOrigin()}/members/activate/${token}`;
    await sendEmail({
      to: email,
      subject: "Set a new password — AEC-DMET members",
      html: layout(
        "Set a new password",
        `<p>Dear ${escapeHtml(m.fullName)},</p><p>We received a request to set a new password for the AEC-DMET member portal.</p>${button(link, "Choose a new password")}<p style="font-size:13px;color:#6b7c8c">This link is valid for 24 hours. If you did not ask for this, you can ignore this email.</p>`,
      ),
    });
  }
  return generic;
}

const profileSchema = z.object({
  phone: z.string().trim().max(30),
  city: z.string().trim().max(80),
  country: z.string().trim().max(80),
  address: z.string().trim().max(500),
  profession: z.string().trim().max(120),
  organisation: z.string().trim().max(160),
  linkedin: z
    .string()
    .trim()
    .max(300)
    .refine((v) => !v || /^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(v), "Enter a LinkedIn profile URL (https://www.linkedin.com/in/…)"),
  bio: z.string().trim().max(1500),
});

export async function updateProfile(_: S, fd: FormData): Promise<S> {
  const m = await requireMember();
  const parsed = profileSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const photo = fd.get("photo");
  let photoUrl: string | undefined;
  if (photo instanceof File && photo.size) {
    if (!photo.type.startsWith("image/")) return { error: "The photo must be an image." };
    if (photo.size > 4 * 1024 * 1024) return { error: "The photo is too large (max 4 MB)." };
    try {
      photoUrl = await saveUpload(photo);
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
  await prisma.member.update({
    where: { id: m.id },
    data: {
      ...parsed.data,
      showInDirectory: fd.get("showInDirectory") === "on",
      showContact: fd.get("showContact") === "on",
      ...(photoUrl ? { photo: photoUrl } : {}),
    },
  });
  revalidatePath("/members");
  revalidatePath("/committee");
  return { ok: true, message: "Your details have been saved." };
}

export async function changeMemberPassword(_: S, fd: FormData): Promise<S> {
  const m = await getMember();
  if (!m?.passwordHash) return { error: "Please sign in again." };
  if (!(await bcrypt.compare(String(fd.get("current") ?? ""), m.passwordHash))) return { error: "Your current password is incorrect." };
  const next = String(fd.get("next") ?? "");
  if (next.length < 8) return { error: "Choose a password of at least 8 characters." };
  await prisma.member.update({ where: { id: m.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  return { ok: true, message: "Password changed." };
}
