"use client";

import { submitWith } from "@/lib/useSubmit";
import { Fragment, useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import Link from "next/link";
import type { Field } from "@/lib/fields";
import { saveResource, saveSettings, type SaveState } from "@/app/admin/actions";
import { FieldInput } from "./FieldInput";

function Actions({ pending, cancel }: { pending: boolean; cancel?: string }) {
  return (
    <div className="sticky bottom-0 -mx-6 mt-8 flex items-center gap-3 border-t border-slate-200 bg-white/95 px-6 py-4 backdrop-blur">
      <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60">
        {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
      </button>
      {cancel && (
        <Link href={cancel} className="rounded-md px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100">
          Cancel
        </Link>
      )}
    </div>
  );
}

export function ResourceForm({
  resourceKey,
  id,
  fields,
  values,
  dynamicOptions,
}: {
  resourceKey: string;
  id: string;
  fields: Field[];
  values: Record<string, unknown>;
  dynamicOptions: Record<string, { value: string; label: string }[]>;
}) {
  const [state, action, pending] = useActionState(saveResource.bind(null, resourceKey, id), {} as SaveState);
  return (
    <form action={action} onSubmit={submitWith(action)}>
      {state.error && <p className="mb-6 rounded-md bg-red-50 px-4 py-3 text-sm text-danger">{state.error}</p>}
      <div className="grid gap-6 md:grid-cols-2">
        {fields.map((f) => (
          <Fragment key={f.name}>
            {f.section && <h3 className="-mb-2 border-b border-slate-200 pb-2 pt-4 font-serif text-lg text-navy md:col-span-2">{f.section}</h3>}
            <FieldInput f={f} value={values[f.name]} error={state.fieldErrors?.[f.name]} dynamicOptions={f.optionsFrom ? dynamicOptions[f.optionsFrom] : undefined} />
          </Fragment>
        ))}
      </div>
      <Actions pending={pending} cancel={`/admin/${resourceKey}`} />
    </form>
  );
}

export function SettingsForm({ group, fields, values }: { group: string; fields: Field[]; values: Record<string, string> }) {
  const [state, action, pending] = useActionState(saveSettings.bind(null, group), {} as SaveState);
  return (
    <form action={action} onSubmit={submitWith(action)}>
      {state.error && <p className="mb-6 rounded-md bg-red-50 px-4 py-3 text-sm text-danger">{state.error}</p>}
      <div className="grid gap-6 md:grid-cols-2">
        {fields.map((f) => (
          <FieldInput key={f.name} f={f} value={values[f.name]} />
        ))}
      </div>
      <Actions pending={pending} />
    </form>
  );
}
