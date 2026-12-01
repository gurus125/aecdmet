"use client";

import { useActionState, useRef, startTransition } from "react";
import { Loader2, Send, TestTube2 } from "lucide-react";
import { sendCampaign, type CampaignState } from "@/app/admin/actions";
import { MarkdownEditor } from "./MarkdownEditor";
import { inputCls } from "./FieldInput";

export function CampaignForm({ subscribers, members }: { subscribers: number; members: number }) {
  const [s, dispatch, pending] = useActionState(sendCampaign, {} as CampaignState);
  const form = useRef<HTMLFormElement>(null);
  const submit = (mode: "test" | "send") => {
    const f = form.current!;
    const fd = new FormData(f);
    fd.set("mode", mode);
    if (mode === "send") {
      const aud = fd.get("audience");
      const label = aud === "members" ? `${members} members` : aud === "both" ? "all subscribers and members" : `${subscribers} subscribers`;
      if (!confirm(`Send “${fd.get("subject")}” to ${label}? This cannot be undone.`)) return;
    }
    startTransition(() => dispatch(fd));
  };
  return (
    <form ref={form} onSubmit={(e) => e.preventDefault()} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-800">Subject</label>
        <input name="subject" required className={inputCls} placeholder="e.g. DMET Day 2026 — save the date" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-800">Message</label>
        <MarkdownEditor name="body" rows={14} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-800">Send to</label>
        <select name="audience" className={inputCls} defaultValue="both">
          <option value="both">Subscribers + members with an email (recommended)</option>
          <option value="subscribers">Newsletter subscribers only ({subscribers})</option>
          <option value="members">Members only ({members})</option>
        </select>
      </div>
      {s.error && <p className="rounded bg-red-50 px-3 py-2 text-sm text-danger">{s.error}</p>}
      {s.sent !== undefined && (
        <p className="rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          {s.preview ? "Test email sent." : `Sent to ${s.sent} of ${s.total} recipients.`}
        </p>
      )}
      <div className="flex flex-wrap items-end gap-3 border-t border-slate-100 pt-5">
        <div className="flex-1">
          <label className="mb-1.5 block text-xs text-slate-500">Send a test to</label>
          <input name="testTo" type="email" className={inputCls} placeholder="you@example.com" />
        </div>
        <button type="button" disabled={pending} onClick={() => submit("test")} className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2.5 text-sm text-navy hover:bg-slate-50 disabled:opacity-50">
          <TestTube2 size={15} /> Send test
        </button>
        <button type="button" disabled={pending} onClick={() => submit("send")} className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-50">
          {pending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Send newsletter
        </button>
      </div>
    </form>
  );
}
