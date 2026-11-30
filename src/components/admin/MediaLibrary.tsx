"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Loader2, UploadCloud } from "lucide-react";
import { uploadFile } from "./MediaInput";

export function MediaUploader() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const run = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const list = Array.from(files);
    for (let i = 0; i < list.length; i++) {
      try {
        await uploadFile(list[i], (p) => setStatus(`Uploading ${i + 1} of ${list.length} — ${p}%`));
      } catch (e) {
        setStatus(`${list[i].name}: ${(e as Error).message}`);
      }
    }
    setBusy(false);
    setStatus("Upload complete.");
    router.refresh();
  };
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        run(e.dataTransfer.files);
      }}
      className="mb-6 flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-slate-300 bg-white p-8 text-center"
    >
      <UploadCloud size={36} className="text-gold-ink" strokeWidth={1.4} />
      <p className="text-sm text-slate-600">Drag files here (images, MP4/WebM videos, PDFs — up to 200 MB each)</p>
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2 text-sm text-white disabled:opacity-60">
        {busy && <Loader2 size={14} className="animate-spin" />} Choose files
      </button>
      {status && <p className="text-sm text-navy">{status}</p>}
      <input ref={input} type="file" multiple className="hidden" onChange={(e) => run(e.target.files)} />
    </div>
  );
}

export function CopyUrl({ url }: { url: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(url);
        setOk(true);
        setTimeout(() => setOk(false), 1500);
      }}
      className="inline-flex items-center gap-1.5 text-xs text-navy hover:underline"
    >
      {ok ? <Check size={13} /> : <Copy size={13} />} {ok ? "Copied" : "Copy URL"}
    </button>
  );
}
