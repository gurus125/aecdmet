"use client";

import { useState, useTransition } from "react";
import { Check, Copy, Link2, Loader2 } from "lucide-react";
import { ensurePayLink } from "@/app/admin/actions";

export function PayLink({ applicationId }: { applicationId: string }) {
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  if (!link)
    return (
      <button
        type="button"
        onClick={() => start(async () => setLink((await ensurePayLink(applicationId)).link ?? ""))}
        className="mt-2 inline-flex items-center gap-2 text-sm text-navy hover:underline"
      >
        {pending ? <Loader2 size={14} className="animate-spin" /> : <Link2 size={14} />} Get payment link to share
      </button>
    );
  return (
    <div className="mt-2 flex gap-2">
      <input readOnly value={link} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1.5 font-mono text-xs" />
      <button
        type="button"
        aria-label="Copy"
        onClick={async () => {
          await navigator.clipboard.writeText(link);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="rounded border border-slate-300 px-2"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </div>
  );
}
