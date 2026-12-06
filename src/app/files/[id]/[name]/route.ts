import { prisma } from "@/lib/db";

export const runtime = "nodejs";

/** Serves uploads stored in the database (see storageMode in lib/uploads). Immutable: each upload gets a new id. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string; name: string }> }) {
  const { id } = await params;
  const f = await prisma.storedFile.findUnique({ where: { id } }).catch(() => null);
  if (!f) return new Response("Not found", { status: 404 });
  const buf = Buffer.from(f.data);
  const headers: Record<string, string> = {
    "Content-Type": f.mime,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
  if (f.mime === "image/svg+xml") headers["Content-Security-Policy"] = "script-src 'none'";
  // Videos: let the browser cache, but keep CDNs (e.g. Vercel's) from caching a full 200 response and
  // ignoring Range requests — Safari/iOS will not play a video unless partial (206) responses work.
  if (f.mime.startsWith("video/")) {
    headers["CDN-Cache-Control"] = "no-store";
    headers["Vercel-CDN-Cache-Control"] = "no-store";
  }
  const m = req.headers.get("range")?.match(/bytes=(\d*)-(\d*)/);
  if (m) {
    const start = m[1] ? parseInt(m[1], 10) : Math.max(0, buf.length - parseInt(m[2], 10));
    const end = m[1] && m[2] ? Math.min(parseInt(m[2], 10), buf.length - 1) : buf.length - 1;
    if (start >= buf.length || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${buf.length}` } });
    return new Response(buf.subarray(start, end + 1), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${buf.length}`, "Content-Length": String(end - start + 1) } });
  }
  return new Response(buf, { headers: { ...headers, "Content-Length": String(buf.length) } });
}
