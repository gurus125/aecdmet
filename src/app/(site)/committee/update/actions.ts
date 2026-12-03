"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimited } from "@/lib/ratelimit";
import { committeeKeyValid } from "@/lib/committeeForm";
import { saveUpload, removeStoredFile } from "@/lib/uploads";
import { button, notifyAdmins, table } from "@/lib/email";
import { siteOrigin } from "@/lib/site";

export type CommitteeFormState = { ok: boolean; message: string; errors?: Record<string, string> };

const req = (label: string, max = 160) => z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
const opt = (max = 160) => z.string().trim().max(max).optional().default("");

const schema = z.object({
  fullName: req("Full name", 120),
  designation: req("Designation", 80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  phone: opt(30),
  institute: z.enum(["DMET", "MERI", "IMU Kolkata"]).default("DMET"),
  batch: opt(60),
  yearOfPassing: z
    .string()
    .trim()
    .refine((v) => !v || /^(19|20)\d{2}$/.test(v), "Enter a four-digit year")
    .optional()
    .default(""),
  profession: opt(120),
  organisation: opt(160),
  city: opt(80),
  linkedin: z
    .string()
    .trim()
    .max(300)
    .refine((v) => !v || /^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(v), "Enter a LinkedIn profile URL (https://www.linkedin.com/in/…)")
    .optional()
    .default(""),
  bio: req("Short biography", 1200),
  consent: z.literal("on", { message: "Please give your consent to publish" }),
});

export async function submitCommitteeProfile(key: string, _: CommitteeFormState, fd: FormData): Promise<CommitteeFormState> {
  if (fd.get("website")) return { ok: true, message: "Thank you." }; // honeypot
  if (!(await committeeKeyValid(key))) return { ok: false, message: "This form link is no longer active. Please ask the association for the current link." };
  if (await rateLimited("committee-form", 8)) return { ok: false, message: "Too many submissions. Please try again later." };

  const parsed = schema.safeParse(Object.fromEntries(fd));
  const errors: Record<string, string> = {};
  if (!parsed.success) for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
  const photo = fd.get("photo");
  const hasPhoto = photo instanceof File && photo.size > 0;
  if (!hasPhoto) errors.photo = "Please add a photograph";
  else if (!(photo as File).type.startsWith("image/")) errors.photo = "The photograph must be an image";
  else if ((photo as File).size > 4 * 1024 * 1024) errors.photo = "The photograph is too large (max 4 MB)";
  if (Object.keys(errors).length || !parsed.success) return { ok: false, message: "Please correct the highlighted fields.", errors };

  let photoUrl = "";
  try {
    photoUrl = await saveUpload(photo as File);
  } catch (e) {
    return { ok: false, message: (e as Error).message, errors: { photo: (e as Error).message } };
  }
  const { consent: _c, ...data } = parsed.data;
  try {
    // One pending submission per email: a resubmission replaces the earlier one
    const prev = await prisma.committeeSubmission.findFirst({ where: { email: data.email, status: "pending" } });
    if (prev) {
      if (prev.photo) await removeStoredFile(prev.photo);
      await prisma.committeeSubmission.update({ where: { id: prev.id }, data: { ...data, photo: photoUrl, createdAt: new Date() } });
    } else {
      await prisma.committeeSubmission.create({ data: { ...data, photo: photoUrl } });
    }
  } catch (e) {
    await removeStoredFile(photoUrl);
    throw e;
  }

  const origin = await siteOrigin();
  await notifyAdmins(
    `Committee profile submitted: ${data.fullName} (${data.designation})`,
    "Committee profile to review",
    `${table([
      ["Name", data.fullName],
      ["Designation", data.designation],
      ["Email", data.email],
      ["Batch", [data.institute, data.batch, data.yearOfPassing].filter(Boolean).join(" ")],
    ])}${button(`${origin}/admin/committee-submissions`, "Review & approve")}`,
  );
  return {
    ok: true,
    message: "Thank you — your details have been sent to the association. They will appear on the website once reviewed and approved.",
  };
}
