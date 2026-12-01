import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { MEMBER_COOKIE, verifySession } from "./session";

export async function getMember() {
  const s = await verifySession((await cookies()).get(MEMBER_COOKIE)?.value, "member");
  if (!s) return null;
  const m = await prisma.member.findUnique({ where: { id: s.sub } }).catch(() => null);
  if (!m || !m.passwordHash || m.status === "inactive" || m.status === "deceased") return null;
  return m;
}

export async function requireMember() {
  const m = await getMember();
  if (!m) redirect("/members/login");
  return m;
}

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

/** Creates a one-time invite / reset token (valid for `days`). Only its hash is stored. */
export async function issueMemberToken(memberId: string, days = 7) {
  const token = randomBytes(32).toString("base64url");
  await prisma.member.update({
    where: { id: memberId },
    data: { tokenHash: hashToken(token), tokenExpires: new Date(Date.now() + days * 86400 * 1000) },
  });
  return token;
}
