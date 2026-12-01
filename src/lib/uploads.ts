import "server-only";
import path from "node:path";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { prisma } from "./db";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "./uploads");

/** Vercel Blob is used whenever its token is present (required on Vercel, whose disk is read-only). */
/**
 * Finds the Vercel Blob token. Normally BLOB_READ_WRITE_TOKEN, but Vercel prefixes it with whatever
 * "custom prefix" was chosen when connecting the store (e.g. STORAGE_READ_WRITE_TOKEN), so accept any of those.
 */
export function blobToken(): string | undefined {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  for (const [k, v] of Object.entries(process.env)) {
    if (k.endsWith("READ_WRITE_TOKEN") && v?.startsWith("vercel_blob_rw_")) return v;
  }
  return undefined;
}
export const blobEnabled = () => !!blobToken();
export const storageMissing = () => !!process.env.VERCEL && !blobEnabled();
export const STORAGE_MISSING_MSG =
  "File storage is not connected. In Vercel: Storage → your Blob store → Connect Project → choose this project (Production + Preview), then Deployments → Redeploy.";

export const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".ogg": "video/ogg",
  ".mov": "video/quicktime",
  ".pdf": "application/pdf",
};
export const ALLOWED_TYPES = [...new Set(Object.values(MIME))];
export const MAX_BYTES = 200 * 1024 * 1024;

export function isAllowedUrl(u: string) {
  return u.startsWith("/uploads/") || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(u);
}

function safeName(name: string) {
  const ext = path.extname(name).toLowerCase();
  const base =
    path
      .basename(name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 50) || "file";
  return { ext, base };
}

/** Server-side upload (used for local/VPS hosting; on Vercel the browser uploads straight to Blob). */
export async function saveUpload(file: File) {
  const { ext, base } = safeName(file.name);
  if (!MIME[ext]) throw new Error(`File type ${ext || "(none)"} is not allowed`);
  if (file.size > MAX_BYTES) throw new Error("File is larger than 200 MB");
  if (storageMissing()) throw new Error(STORAGE_MISSING_MSG);
  const now = new Date();
  const sub = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  let url: string;
  if (blobEnabled()) {
    const { put } = await import("@vercel/blob");
    const b = await put(`uploads/${sub}/${base}${ext}`, file, { access: "public", addRandomSuffix: true, contentType: MIME[ext], token: blobToken() });
    url = b.url;
  } else {
    const name = `${base}-${randomBytes(4).toString("hex")}${ext}`;
    const dir = path.join(UPLOAD_DIR, sub);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    url = `/uploads/${sub}/${name}`;
  }
  await prisma.mediaFile.create({ data: { url, name: file.name, mime: MIME[ext], size: file.size } });
  return url;
}

export async function removeStoredFile(url: string) {
  if (url.startsWith("/uploads/")) {
    const file = path.resolve(UPLOAD_DIR, url.replace(/^\/uploads\//, ""));
    if (file.startsWith(UPLOAD_DIR + path.sep)) await unlink(file).catch(() => {});
  } else if (blobEnabled() && isAllowedUrl(url)) {
    const { del } = await import("@vercel/blob");
    await del(url, { token: blobToken() }).catch(() => {});
  }
}
