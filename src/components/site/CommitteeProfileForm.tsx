"use client";

import { startTransition, useActionState, useState } from "react";
import { motion } from "framer-motion";
import { Camera, CheckCircle2, Loader2, Send } from "lucide-react";
import { submitCommitteeProfile, type CommitteeFormState } from "@/app/(site)/committee/update/actions";
import { compressImage } from "@/components/admin/MediaInput";
import { cn } from "@/lib/utils";

export function CommitteeProfileForm({ formKey, designations }: { formKey: string; designations: string[] }) {
  const [s, dispatch, pending] = useActionState(submitCommitteeProfile.bind(null, formKey), { ok: false, message: "" } as CommitteeFormState);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [bioLen, setBioLen] = useState(0);
  const e = s.errors;

  if (s.ok)
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-12 text-center">
        <CheckCircle2 size={56} className="mx-auto text-gold" strokeWidth={1.3} />
        <p className="mt-6 font-serif text-3xl text-navy">Received with thanks</p>
        <p className="mx-auto mt-3 max-w-md">{s.message}</p>
      </motion.div>
    );

  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    fd.delete("photo");
    if (photo) fd.set("photo", photo);
    startTransition(() => dispatch(fd));
  };

  const field = (name: string, label: string, opts: { required?: boolean; type?: string; placeholder?: string; list?: string; className?: string; inputMode?: "numeric" } = {}) => (
    <div className={opts.className}>
      <label htmlFor={name} className="label">
        {label} {opts.required ? <span className="text-danger">*</span> : <span className="font-normal text-muted">(optional)</span>}
      </label>
      <input id={name} name={name} type={opts.type ?? "text"} list={opts.list} inputMode={opts.inputMode} placeholder={opts.placeholder} autoComplete={opts.list ? "off" : undefined} className={cn("field", e?.[name] && "border-danger")} />
      {e?.[name] && <p className="mt-1.5 text-xs text-danger">{e[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="relative space-y-8" noValidate>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {s.message && !s.ok && (
        <p className="border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
          {s.message}
        </p>
      )}

      {/* Photo */}
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <label className={cn("group relative flex h-40 w-32 shrink-0 cursor-pointer items-center justify-center overflow-hidden bg-navy text-white/60", e?.photo && "ring-2 ring-danger")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : <Camera size={30} strokeWidth={1.3} />}
          <span className="absolute inset-x-0 bottom-0 bg-navy/80 py-1.5 text-center text-[11px] text-white opacity-0 transition-opacity group-hover:opacity-100">Change</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (ev) => {
              const f = ev.target.files?.[0];
              if (!f) return;
              const c = await compressImage(f);
              setPhoto(c);
              setPreview(URL.createObjectURL(c));
            }}
          />
        </label>
        <div className="text-sm">
          <p className="font-medium text-ink">
            Photograph <span className="text-danger">*</span>
          </p>
          <p className="mt-1 text-muted">A clear, recent portrait (head and shoulders). Tap the box to choose a photo — it is resized automatically.</p>
          {e?.photo && <p className="mt-1.5 text-xs text-danger">{e.photo}</p>}
        </div>
      </div>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 text-[11px] font-semibold tracking-[0.2em] text-gold-ink uppercase">About you</legend>
        {field("fullName", "Full name (as it should appear)", { required: true, className: "sm:col-span-2" })}
        {field("designation", "Designation at AEC-DMET", { required: true, list: "designations", placeholder: "e.g. Treasurer" })}
        <datalist id="designations">
          {designations.map((d) => (
            <option key={d} value={d} />
          ))}
        </datalist>
        {field("email", "Email", { required: true, type: "email" })}
        {field("phone", "Phone", { type: "tel" })}
        {field("city", "City")}
      </fieldset>

      <fieldset className="grid gap-5 border-t border-line pt-8 sm:grid-cols-3">
        <legend className="mb-5 pt-8 text-[11px] font-semibold tracking-[0.2em] text-gold-ink uppercase">DMET &amp; career</legend>
        <div>
          <label htmlFor="institute" className="label">Institute</label>
          <select id="institute" name="institute" className="field" defaultValue="DMET">
            <option>DMET</option>
            <option>MERI</option>
            <option>IMU Kolkata</option>
          </select>
        </div>
        {field("batch", "Batch")}
        {field("yearOfPassing", "Year of passing", { inputMode: "numeric" })}
        {field("profession", "Current role / rank", { className: "sm:col-span-3" })}
        {field("organisation", "Current organisation(s)", { className: "sm:col-span-3" })}
        {field("linkedin", "LinkedIn profile URL", { className: "sm:col-span-3", placeholder: "https://www.linkedin.com/in/…" })}
      </fieldset>

      <div className="border-t border-line pt-8">
        <label htmlFor="bio" className="label">
          Short biography <span className="text-danger">*</span>
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={6}
          maxLength={1200}
          onChange={(ev) => setBioLen(ev.target.value.length)}
          placeholder="Your career, roles and contribution to the association — written in the third person, e.g. “Mr. … is a Marine Engineer …”"
          className={cn("field", e?.bio && "border-danger")}
        />
        <div className="mt-1.5 flex justify-between text-xs">
          <span className="text-danger">{e?.bio}</span>
          <span className="text-muted">{bioLen}/1200</span>
        </div>
      </div>

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-navy" />
        <span>
          I agree that my name, designation, photograph, batch, organisation and biography may be published on the AEC-DMET website. My email and phone number are for
          the association&apos;s records only.
          {e?.consent && <span className="mt-1 block text-xs text-danger">{e.consent}</span>}
        </span>
      </label>

      <button type="submit" disabled={pending} className="btn btn-navy disabled:opacity-60">
        {pending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Submit my profile
      </button>
    </form>
  );
}
