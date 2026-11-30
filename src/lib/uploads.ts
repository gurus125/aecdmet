import "server-only";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { prisma } from "./db";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "./uploads");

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

const MAX_BYTES = 200 * 1024 * 1024;

export async function saveUpload(file: File) {
  const ext = path.extname(file.name).toLowerCase();
  if (!MIME[ext]) throw new Error(`File type ${ext || "(none)"} is not allowed`);
  if (file.size > MAX_BYTES) throw new Error("File is larger than 200 MB");
  const now = new Date();
  const sub = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const base =
    path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 50) || "file";
  const name = `${base}-${randomBytes(4).toString("hex")}${ext}`;
  const dir = path.join(UPLOAD_DIR, sub);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  const url = `/uploads/${sub}/${name}`;
  await prisma.mediaFile.create({ data: { url, name: file.name, mime: MIME[ext], size: file.size } });
  return url;
}
