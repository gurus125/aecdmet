"use client";

import type { Field } from "@/lib/fields";
import { cn } from "@/lib/utils";
import { MediaInput } from "./MediaInput";
import { MarkdownEditor } from "./MarkdownEditor";

export const inputCls = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-navy focus:ring-2 focus:ring-gold/30";

export function FieldInput({ f, value, error, dynamicOptions }: { f: Field; value: unknown; error?: string; dynamicOptions?: { value: string; label: string }[] }) {
  const v = value === null || value === undefined ? (f.default ?? "") : value;
  const str = v instanceof Date ? v.toISOString().slice(0, 10) : String(v);
  const invalid = !!error;

  if (f.type === "checkbox") {
    const checked = typeof v === "boolean" ? v : str === "true";
    return (
      <div className={cn(f.wide && "md:col-span-2")}>
        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800">
          <input type="checkbox" name={f.name} defaultChecked={checked} className="h-4 w-4 accent-navy" />
          {f.label}
        </label>
        {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
      </div>
    );
  }

  let control: React.ReactNode;
  switch (f.type) {
    case "textarea":
      control = <textarea name={f.name} defaultValue={str} rows={4} className={cn(inputCls, invalid && "border-danger")} />;
      break;
    case "richtext":
      control = <MarkdownEditor name={f.name} defaultValue={str} invalid={invalid} />;
      break;
    case "image":
    case "video":
    case "file":
    case "media":
      control = <MediaInput name={f.name} defaultValue={str} kind={f.type} invalid={invalid} />;
      break;
    case "select": {
      const opts = f.optionsFrom ? [{ value: "", label: "— None —" }, ...(dynamicOptions ?? [])] : (f.options ?? []);
      control = (
        <select name={f.name} defaultValue={str} className={cn(inputCls, invalid && "border-danger")}>
          {!f.optionsFrom && !str && <option value="">Select…</option>}
          {opts.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    }
    case "date":
      control = <input type="date" name={f.name} defaultValue={str} className={cn(inputCls, invalid && "border-danger")} />;
      break;
    case "number":
      control = <input type="number" name={f.name} defaultValue={str} className={cn(inputCls, "max-w-40", invalid && "border-danger")} />;
      break;
    case "url":
      control = <input type="url" name={f.name} defaultValue={str} placeholder="https://" className={cn(inputCls, invalid && "border-danger")} />;
      break;
    default:
      control = (
        <>
          <input name={f.name} defaultValue={str} list={f.suggestions ? `dl-${f.name}` : undefined} autoComplete={f.suggestions ? "off" : undefined} className={cn(inputCls, invalid && "border-danger")} />
          {f.suggestions && (
            <datalist id={`dl-${f.name}`}>
              {f.suggestions.map((o) => (
                <option key={o} value={o} />
              ))}
            </datalist>
          )}
        </>
      );
  }

  return (
    <div className={cn((f.wide || ["textarea", "richtext", "image", "video", "file", "media"].includes(f.type)) && "md:col-span-2")}>
      <label className="mb-1.5 block text-sm font-medium text-slate-800">
        {f.label} {f.required && <span className="text-danger">*</span>}
      </label>
      {control}
      {f.help && !error && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
      {error && <p className="mt-1 text-xs text-danger">{error}</p>}
    </div>
  );
}
