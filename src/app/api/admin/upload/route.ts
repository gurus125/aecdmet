import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { DB_MAX_BYTES, saveUpload, storageMode } from "@/lib/uploads";

export const runtime = "nodejs";

/** Tells the admin UI which upload path to use. */
export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const mode = storageMode();
  return NextResponse.json({ blob: mode === "blob", mode, maxBytes: mode === "database" ? DB_MAX_BYTES : null, error: null });
}

export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const form = await req.formData();
  const files = form.getAll("file").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return NextResponse.json({ error: "No file" }, { status: 400 });
  try {
    const urls = [];
    for (const f of files) urls.push(await saveUpload(f));
    return NextResponse.json({ url: urls[0], urls });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
