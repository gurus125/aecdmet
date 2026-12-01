import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getAdmin } from "@/lib/auth";
import { ALLOWED_TYPES, MAX_BYTES, blobToken } from "@/lib/uploads";

export const runtime = "nodejs";

/** Issues short-lived tokens so the admin's browser can upload directly to Vercel Blob (no 4.5 MB limit). */
export async function POST(req: Request) {
  const body = (await req.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      token: blobToken(),
      body,
      request: req,
      onBeforeGenerateToken: async () => {
        if (!(await getAdmin())) throw new Error("Unauthorised");
        return { allowedContentTypes: ALLOWED_TYPES, maximumSizeInBytes: MAX_BYTES, addRandomSuffix: true };
      },
    });
    return NextResponse.json(json);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
