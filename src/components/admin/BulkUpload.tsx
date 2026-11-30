"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UploadCloud } from "lucide-react";
import { bulkAddGallery } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { uploadFile } from "./MediaInput";

export function BulkUpload({ events }: { events: { value: string; label: string }[] }) {
  const [eventId, setEventId] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const run = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const urls: string[] = [];
    const list = Array.from(files);
    for (let i = 0; i < list.length; i++) {
      try {
        urls.push(await uploadFile(list[i], (p) => setStatus(`Uploading ${i + 1} of ${list.length} — ${p}%`)));
      } catch (e) {
        setStatus(`${list[i].name}: ${(e as Error).message}`);
      }
    }
    const n = await bulkAddGallery(urls, eventId || null);
    setStatus(`Added ${n} item${n === 1 ? "" : "s"} to the gallery.`);
    setBusy(false);
    router.refresh();
  };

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
        run(e.dataTransfer.files);
      }}
      className={cn("mb-6 rounded-lg border-2 border-dashed p-6 transition-colors", drag ? "border-gold bg-gold-soft/40" : "border-slate-300 bg-white")}
    >
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <UploadCloud className="text-gold-ink" size={36} strokeWidth={1.4} />
        <div className="flex-1">
          <p className="font-medium text-slate-900">Bulk upload photos & videos</p>
          <p className="text-sm text-slate-500">Drop many files at once, or choose them. Optionally attach them all to an event.</p>
          {status && <p className="mt-1 text-sm text-navy">{status}</p>}
        </div>
        <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="">No event</option>
          {events.map((e) => (
            <option key={e.value} value={e.value}>
              {e.label}
            </option>
          ))}
        </select>
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2 text-sm text-white disabled:opacity-60">
          {busy && <Loader2 size={14} className="animate-spin" />} Choose files
        </button>
        <input ref={input} type="file" multiple accept="image/*,video/mp4,video/webm,video/quicktime" className="hidden" onChange={(e) => run(e.target.files)} />
      </div>
    </div>
  );
}
