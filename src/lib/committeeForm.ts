import "server-only";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { prisma } from "./db";

const KEY = "committeeForm.key";
const OPEN = "committeeForm.open";

/** The private link's secret and whether the form is open. A key is created on first use. */
export async function committeeFormConfig() {
  const rows = await prisma.setting.findMany({ where: { key: { in: [KEY, OPEN] } } });
  let key = rows.find((r) => r.key === KEY)?.value;
  if (!key) key = await rotateCommitteeKey();
  return { key, open: rows.find((r) => r.key === OPEN)?.value !== "false" };
}

export async function rotateCommitteeKey() {
  const key = randomBytes(12).toString("base64url");
  await prisma.setting.upsert({ where: { key: KEY }, create: { key: KEY, value: key }, update: { value: key } });
  return key;
}

export async function setCommitteeFormOpen(open: boolean) {
  await prisma.setting.upsert({ where: { key: OPEN }, create: { key: OPEN, value: String(open) }, update: { value: String(open) } });
}

/** True when the visitor's key matches the current one (timing-safe) and the form is open. */
export async function committeeKeyValid(key: string | undefined | null) {
  if (!key) return false;
  const c = await committeeFormConfig().catch(() => null);
  if (!c || !c.open) return false;
  const a = Buffer.from(key);
  const b = Buffer.from(c.key);
  return a.length === b.length && timingSafeEqual(a, b);
}
