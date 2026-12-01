"use client";

import { useRef, useState } from "react";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Minus, Quote } from "lucide-react";
import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";
import { uploadFile } from "./MediaInput";
import { inputCls } from "./FieldInput";

/** Simple Markdown editor: toolbar, image upload, and a live preview styled like the website. */
export function MarkdownEditor({ name, defaultValue, rows = 12, invalid }: { name: string; defaultValue?: string; rows?: number; invalid?: boolean }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState<number | null>(null);
  const ta = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);

  const apply = (fn: (sel: string) => { text: string; select?: [number, number] }) => {
    const el = ta.current;
    if (!el) return;
    const [a, b] = [el.selectionStart, el.selectionEnd];
    const { text, select } = fn(value.slice(a, b));
    const next = value.slice(0, a) + text + value.slice(b);
    setValue(next);
    requestAnimationFrame(() => {
      el.focus();
      const [s, e] = select ?? [text.length, text.length];
      el.setSelectionRange(a + s, a + e);
    });
  };
  const wrap = (mark: string, placeholder: string) =>
    apply((sel) => {
      const t = sel || placeholder;
      return { text: `${mark}${t}${mark}`, select: [mark.length, mark.length + t.length] };
    });
  const linePrefix = (prefix: string | ((i: number) => string), placeholder: string) =>
    apply((sel) => {
      const lines = (sel || placeholder).split("\n");
      const text = lines.map((l, i) => `${typeof prefix === "string" ? prefix : prefix(i)}${l}`).join("\n");
      const needsBreak = ta.current && ta.current.selectionStart > 0 && value[ta.current.selectionStart - 1] !== "\n";
      return { text: (needsBreak ? "\n\n" : "") + text };
    });

  const insertImage = async (f?: File) => {
    if (!f) return;
    setUploading(0);
    try {
      const url = await uploadFile(f, setUploading);
      apply(() => ({ text: `\n\n![${f.name.replace(/\.[^.]+$/, "")}](${url})\n\n` }));
    } catch (e) {
      alert((e as Error).message);
    } finally {
      setUploading(null);
    }
  };

  const tools = [
    { I: Bold, t: "Bold", on: () => wrap("**", "bold text") },
    { I: Italic, t: "Italic", on: () => wrap("_", "italic text") },
    { I: Heading2, t: "Heading", on: () => linePrefix("## ", "Heading") },
    { I: Heading3, t: "Sub-heading", on: () => linePrefix("### ", "Sub-heading") },
    { I: List, t: "Bulleted list", on: () => linePrefix("- ", "List item") },
    { I: ListOrdered, t: "Numbered list", on: () => linePrefix((i) => `${i + 1}. `, "List item") },
    { I: Quote, t: "Quote", on: () => linePrefix("> ", "Quotation") },
    {
      I: Link2,
      t: "Link",
      on: () => {
        const url = prompt("Link address (https://…)");
        if (url) apply((sel) => ({ text: `[${sel || "link text"}](${url})`, select: [1, 1 + (sel || "link text").length] }));
      },
    },
    { I: Minus, t: "Divider", on: () => apply(() => ({ text: "\n\n---\n\n" })) },
  ];

  return (
    <div className={cn("overflow-hidden rounded-md border bg-white", invalid ? "border-danger" : "border-slate-300")}>
      <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 px-1.5 py-1">
        {tools.map(({ I, t, on }) => (
          <button key={t} type="button" title={t} aria-label={t} disabled={tab === "preview"} onClick={on} className="rounded p-1.5 text-slate-600 hover:bg-slate-200 disabled:opacity-30">
            <I size={16} />
          </button>
        ))}
        <button
          type="button"
          title="Insert image"
          aria-label="Insert image"
          disabled={tab === "preview" || uploading !== null}
          onClick={() => file.current?.click()}
          className="flex items-center gap-1 rounded p-1.5 text-slate-600 hover:bg-slate-200 disabled:opacity-40"
        >
          {uploading !== null ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
          {uploading !== null && <span className="text-xs">{uploading}%</span>}
        </button>
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => insertImage(e.target.files?.[0])} />
        <div className="ml-auto flex rounded bg-slate-200 p-0.5 text-xs">
          {(["write", "preview"] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cn("rounded px-2.5 py-1 capitalize", tab === t ? "bg-white text-navy shadow-sm" : "text-slate-600")}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <textarea
        ref={ta}
        name={name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={rows}
        className={cn(inputCls, "rounded-none border-0 font-mono text-[13px] leading-relaxed focus:ring-0", tab === "preview" && "hidden")}
        onPaste={(e) => {
          const f = Array.from(e.clipboardData.files).find((x) => x.type.startsWith("image/"));
          if (f) {
            e.preventDefault();
            insertImage(f);
          }
        }}
      />
      {tab === "preview" && (
        <div className="rich min-h-40 px-5 py-4 font-sans text-[15px] text-ink" dangerouslySetInnerHTML={{ __html: renderMarkdown(value) || '<p class="text-slate-400">Nothing to preview.</p>' }} />
      )}
      <p className="border-t border-slate-100 px-3 py-1.5 text-[11px] text-slate-500">
        Leave a blank line between paragraphs. Paste or upload images directly into the text.
      </p>
    </div>
  );
}
