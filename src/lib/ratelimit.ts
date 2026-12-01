import "server-only";
import { headers } from "next/headers";
import { prisma } from "./db";

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "local";
}

/**
 * Database-backed rate limit, so it holds across Vercel's serverless instances.
 * Returns true when the caller is over the limit.
 */
export async function rateLimited(bucket: string, max = 5, windowMs = 10 * 60 * 1000, id?: string) {
  const key = `${bucket}:${id ?? (await clientIp())}`;
  const since = new Date(Date.now() - windowMs);
  try {
    const n = await prisma.rateHit.count({ where: { key, at: { gte: since } } });
    if (n >= max) return true;
    await prisma.rateHit.create({ data: { key } });
    // Occasional cleanup of old entries
    if (Math.random() < 0.02) await prisma.rateHit.deleteMany({ where: { at: { lt: new Date(Date.now() - 24 * 3600 * 1000) } } });
  } catch (e) {
    console.error("[ratelimit]", (e as Error).message);
  }
  return false;
}

export async function clearRateLimit(bucket: string, id: string) {
  await prisma.rateHit.deleteMany({ where: { key: `${bucket}:${id}` } }).catch(() => {});
}
