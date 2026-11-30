import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isAllowedUrl } from "@/lib/uploads";

export const runtime = "nodejs";

/** Records a file the browser uploaded directly to Blob storage in the media library. */
export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const { url, name, mime, size } = await req.json();
  if (typeof url !== "string" || !isAllowedUrl(url)) return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  await prisma.mediaFile.create({ data: { url, name: String(name ?? "file").slice(0, 200), mime: String(mime ?? ""), size: Number(size) || 0 } });
  return NextResponse.json({ ok: true });
}
