"use client";

import { useRef, useState } from "react";
import { FileText, Film, ImageIcon, Loader2, Upload, X } from "lucide-react";
import { cn, isVideoFile, videoEmbedUrl, youtubeThumb } from "@/lib/utils";

let uploadMode: Promise<{ blob: boolean; error: string | null; maxBytes?: number | null }> | null = null;
function getUploadMode() {
  uploadMode ??= fetch("/api/admin/upload")
    .then((r) => r.json())
    .catch(() => ({ blob: false, error: null }));
  return uploadMode;
}

function xhrUpload(file: File, onProgress?: (p: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const fd = new FormData();
    fd.append("file", file);
    xhr.open("POST", "/api/admin/upload");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      try {
        const j = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) resolve(j.url);
        else reject(new Error(j.error || "Upload failed"));
      } catch {
        reject(new Error(xhr.status === 413 ? "File too large for the server" : "Upload failed"));
      }
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(fd);
  });
}

const MAX_EDGE = 2560;

/**
 * Shrinks large photos in the browser before upload (phone photos are often 5–12 MB).
 * JPEG/PNG/WebP over 1.2 MB or larger than 2560px are resized and re-encoded as WebP (keeps transparency).
 * Anything that fails to decode is uploaded unchanged.
 */
export async function compressImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1.2 * 1024 * 1024) {
      bmp.close();
      return file;
    }
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.84));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file;
  }
}

/** Uploads a file: straight to Vercel Blob when configured, otherwise through the server to disk. */
export async function uploadFile(original: File, onProgress?: (p: number) => void): Promise<string> {
  const file = await compressImage(original);
  const mode = await getUploadMode();
  if (mode.error) throw new Error(mode.error);
  if (mode.maxBytes && file.size > mode.maxBytes)
    throw new Error(
      file.type.startsWith("video/")
        ? "Videos over 4 MB can't be stored yet — paste a YouTube link instead, or connect Vercel Blob storage."
        : "This file is over 4 MB. Please use a smaller file, or connect Vercel Blob storage.",
    );
  if (!mode.blob) return xhrUpload(file, onProgress);
  const { upload } = await import("@vercel/blob/client");
  const now = new Date();
  const clean = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const b = await upload(`uploads/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${clean}`, file, {
    access: "public",
    handleUploadUrl: "/api/admin/blob",
    multipart: file.size > 8 * 1024 * 1024,
    onUploadProgress: (e) => onProgress?.(Math.round(e.percentage)),
  });
  await fetch("/api/admin/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: b.url, name: file.name, mime: file.type, size: file.size }),
  });
  return b.url;
}

const ACCEPT: Record<string, string> = {
  image: "image/*",
  video: "video/mp4,video/webm,video/ogg,video/quicktime",
  file: "application/pdf,image/*",
  media: "image/*,video/mp4,video/webm,video/ogg,video/quicktime",
};

export function MediaInput({ name, defaultValue, kind, invalid }: { name: string; defaultValue?: string; kind: "image" | "video" | "file" | "media"; invalid?: boolean }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const handle = async (file?: File) => {
    if (!file) return;
    setError("");
    setProgress(0);
    try {
      setValue(await uploadFile(file, setProgress));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProgress(null);
    }
  };

  const embed = value ? videoEmbedUrl(value) : null;
  const isVid = value && (isVideoFile(value) || embed);
  const isImg = value && !isVid && /\.(png|jpe?g|webp|gif|avif|svg)(\?|$)/i.test(value);
  const thumb = embed ? youtubeThumb(value) : null;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        handle(e.dataTransfer.files?.[0]);
      }}
      className={cn("rounded-md border border-dashed p-3 transition-colors", drag ? "border-gold bg-gold-soft/40" : invalid ? "border-danger" : "border-slate-300 bg-slate-50")}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-200 text-slate-400">
          {isImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" className="h-full w-full object-cover" />
          ) : isVid ? (
            isVideoFile(value) ? <video src={value} muted className="h-full w-full object-cover" /> : <Film size={24} />
          ) : value ? (
            <FileText size={24} />
          ) : kind === "video" ? (
            <Film size={24} />
          ) : (
            <ImageIcon size={24} />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-2">
            <input
              name={name}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={kind === "video" || kind === "media" ? "Upload, or paste a URL / YouTube link" : "Upload, or paste a URL"}
              className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy"
            />
            {value && (
              <button type="button" onClick={() => setValue("")} className="rounded border border-slate-300 bg-white px-2 text-slate-500 hover:text-danger" aria-label="Clear">
                <X size={16} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={progress !== null}
              className="inline-flex items-center gap-2 rounded bg-navy px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-soft disabled:opacity-60"
            >
              {progress !== null ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {progress !== null ? `Uploading ${progress}%` : "Upload file"}
            </button>
            <span className="text-xs text-slate-500">or drag & drop here</span>
          </div>
          {progress !== null && (
            <div className="h-1 overflow-hidden rounded bg-slate-200">
              <div className="h-full bg-gold transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
          {error && <p className="text-xs text-danger">{error}</p>}
          <input ref={input} type="file" accept={ACCEPT[kind]} className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
        </div>
      </div>
    </div>
  );
}
