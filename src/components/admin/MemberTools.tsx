"use client";

import { useActionState, useRef } from "react";
import { Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import { importMembers, type ImportState } from "@/app/admin/actions";
import { submitWith } from "@/lib/useSubmit";

/** Import members from CSV / export the register. */
export function MemberTools() {
  const [s, action, pending] = useActionState(importMembers, {} as ImportState);
  const form = useRef<HTMLFormElement>(null);
  return (
    <div className="mb-6 rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <FileSpreadsheet className="hidden text-gold-ink lg:block" size={32} strokeWidth={1.4} />
        <div className="flex-1">
          <p className="font-medium text-slate-900">Import or export the member register</p>
          <p className="text-sm text-slate-500">
            Upload a CSV from Excel or Google Sheets (File → Download → CSV). Existing members are matched by email, then membership number, and updated.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/admin/export?type=members-template" className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-navy hover:bg-slate-50">
            <Download size={15} /> Template
          </a>
          <a href="/api/admin/export?type=members" className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-navy hover:bg-slate-50">
            <Download size={15} /> Export all
          </a>
          <form ref={form} action={action} onSubmit={submitWith(action)}>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-navy px-3 py-2 text-sm text-white hover:bg-navy-soft">
              {pending ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />} Import CSV
              <input
                type="file"
                name="file"
                accept=".csv,text/csv"
                className="hidden"
                disabled={pending}
                onChange={() => form.current?.requestSubmit()}
              />
            </label>
          </form>
        </div>
      </div>
      {s.error && <p className="mt-3 rounded bg-red-50 px-3 py-2 text-sm text-danger">{s.error}</p>}
      {s.created !== undefined && (
        <div className="mt-3 rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Import finished: {s.created} added, {s.updated} updated{s.skipped?.length ? `, ${s.skipped.length} row(s) with problems` : ""}.
          {!!s.skipped?.length && (
            <ul className="mt-1 list-disc pl-5 text-xs text-amber-800">
              {s.skipped.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
