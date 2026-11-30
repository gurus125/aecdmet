"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> };

const hits = new Map<string, number[]>();
async function rateLimited(bucket: string, max = 5, windowMs = 10 * 60 * 1000) {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > max;
}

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

const membershipSchema = z.object({
  fullName: req("Full name", 120),
  email: z.string().trim().email("Enter a valid email address").max(160),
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
  if (await rateLimited("membership")) return { ok: false, message: "Too many submissions. Please try again later." };
  const parsed = membershipSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { consent: _c, ...data } = parsed.data;
  await prisma.membershipApplication.create({ data });
  return {
    ok: true,
    message: "Thank you — your application has been received. The association will review it and contact you by email.",
  };
}

const contactSchema = z.object({
  fullName: req("Full name", 120),
  email: z.string().trim().email("Enter a valid email address").max(160),
  phone: opt(30),
  subject: req("Subject", 160),
  message: req("Message", 5000).min(10, "Message is too short"),
  consent: z.literal("on", { message: "Please agree to continue" }),
});

export async function submitContact(_: FormState, fd: FormData): Promise<FormState> {
  if (fd.get("website")) return { ok: true, message: "Thank you." };
  if (await rateLimited("contact")) return { ok: false, message: "Too many messages. Please try again later." };
  const parsed = contactSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: "Please correct the highlighted fields.", errors: fieldErrors(parsed.error) };
  const { consent: _c, ...data } = parsed.data;
  await prisma.contactMessage.create({ data });
  return { ok: true, message: "Thank you — your message has been sent. The association will respond as soon as possible." };
}
