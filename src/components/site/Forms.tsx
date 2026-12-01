"use client";

import { submitWith } from "@/lib/useSubmit";
import { useActionState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Loader2, Send } from "lucide-react";
import { submitContact, submitMembership, submitRsvp, subscribe, type FormState } from "@/app/(site)/actions";
import { cn } from "@/lib/utils";

const INITIAL: FormState = { ok: false, message: "" };

function F({
  name,
  label,
  required,
  optional,
  errors,
  className,
  children,
  hint,
}: {
  name: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  errors?: Record<string, string>;
  className?: string;
  children?: React.ReactNode;
  hint?: string;
}) {
  const err = errors?.[name];
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label} {required && <span className="text-danger">*</span>}
        {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children ?? <input id={name} name={name} className={cn("field", err && "border-danger")} aria-invalid={!!err} required={required} />}
      {hint && !err && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
      {err && <p className="mt-1.5 text-xs text-danger">{err}</p>}
    </div>
  );
}

function Success({ message, payUrl, title = "Received with thanks" }: { message: string; payUrl?: string; title?: string }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center px-6 py-16 text-center">
      <motion.div initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, delay: 0.1 }}>
        <CheckCircle2 size={56} className="text-gold" strokeWidth={1.3} />
      </motion.div>
      <p className="mt-6 font-serif text-3xl text-navy">{title}</p>
      <p className="mt-3 max-w-md">{message}</p>
      {payUrl && (
        <a href={payUrl} className="btn btn-gold mt-8">
          Pay membership fee now <ArrowRight size={14} />
        </a>
      )}
    </motion.div>
  );
}

function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

function Banner({ state }: { state: FormState }) {
  return (
    <AnimatePresence>
      {state.message && !state.ok && (
        <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-6 border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
          {state.message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function MembershipForm({ categories }: { categories: string[] }) {
  const [state, action, pending] = useActionState(submitMembership, INITIAL);
  const e = state.errors;
  if (state.ok) return <Success message={state.message} payUrl={state.payUrl} />;
  return (
    <form action={action} onSubmit={submitWith(action)} className="relative space-y-10" noValidate>
      <Honeypot />
      <Banner state={state} />
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-5 text-[11px] font-semibold tracking-[0.2em] text-gold-ink uppercase">Personal details</legend>
        <F name="fullName" label="Full Name" required errors={e} className="sm:col-span-2" />
        <F name="email" label="Email" required errors={e}>
          <input id="email" name="email" type="email" className={cn("field", e?.email && "border-danger")} required />
        </F>
        <F name="phone" label="Phone Number" required errors={e}>
          <input id="phone" name="phone" type="tel" className={cn("field", e?.phone && "border-danger")} required />
        </F>
      </fieldset>
      <fieldset className="grid gap-5 border-t border-line pt-8 sm:grid-cols-2">
        <legend className="mb-5 pt-8 text-[11px] font-semibold tracking-[0.2em] text-gold-ink uppercase">DMET / MERI</legend>
        <F name="institute" label="Institute" required errors={e}>
          <select id="institute" name="institute" className="field" defaultValue="DMET">
            <option>DMET</option>
            <option>MERI</option>
            <option>IMU Kolkata</option>
          </select>
        </F>
        <F name="batch" label="Batch" required errors={e} />
        <F name="yearOfPassing" label="Year of Passing" required errors={e}>
          <input id="yearOfPassing" name="yearOfPassing" inputMode="numeric" maxLength={4} className={cn("field", e?.yearOfPassing && "border-danger")} required />
        </F>
      </fieldset>
      <fieldset className="grid gap-5 border-t border-line pt-8 sm:grid-cols-2">
        <legend className="mb-5 pt-8 text-[11px] font-semibold tracking-[0.2em] text-gold-ink uppercase">Professional details</legend>
        <F name="profession" label="Current Profession" required errors={e} />
        <F name="organisation" label="Current Organisation" optional errors={e} />
        <F name="country" label="Current Country" required errors={e}>
          <input id="country" name="country" defaultValue="India" className={cn("field", e?.country && "border-danger")} required />
        </F>
        <F name="category" label="Membership Category" required errors={e} hint={categories.length ? undefined : "Categories will be listed once confirmed by the association."}>
          {categories.length ? (
            <select id="category" name="category" className={cn("field", e?.category && "border-danger")} defaultValue="">
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          ) : (
            <input id="category" name="category" defaultValue="To be confirmed" readOnly className="field bg-paper" />
          )}
        </F>
        <F name="additional" label="Additional Information" optional errors={e} className="sm:col-span-2">
          <textarea id="additional" name="additional" rows={4} className="field" />
        </F>
      </fieldset>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-navy" />
        <span>
          I confirm these details are accurate and agree that the association may contact me about my application.
          {e?.consent && <span className="mt-1 block text-xs text-danger">{e.consent}</span>}
        </span>
      </label>
      <button type="submit" disabled={pending} className="btn btn-navy disabled:opacity-60">
        {pending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Submit Application
      </button>
    </form>
  );
}

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, INITIAL);
  const e = state.errors;
  if (state.ok) return <Success message={state.message} />;
  return (
    <form action={action} onSubmit={submitWith(action)} className="relative grid gap-5 sm:grid-cols-2" noValidate>
      <Honeypot />
      <div className="sm:col-span-2">
        <Banner state={state} />
      </div>
      <F name="fullName" label="Full Name" required errors={e} />
      <F name="email" label="Email" required errors={e}>
        <input id="email" name="email" type="email" className={cn("field", e?.email && "border-danger")} required />
      </F>
      <F name="phone" label="Phone" optional errors={e}>
        <input id="phone" name="phone" type="tel" className="field" />
      </F>
      <F name="subject" label="Subject" required errors={e} />
      <F name="message" label="Message" required errors={e} className="sm:col-span-2">
        <textarea id="message" name="message" rows={6} className={cn("field", e?.message && "border-danger")} required />
      </F>
      <label className="flex items-start gap-3 text-sm sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-navy" />
        <span>
          I agree that the association may use these details to respond to my enquiry.
          {e?.consent && <span className="mt-1 block text-xs text-danger">{e.consent}</span>}
        </span>
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-navy disabled:opacity-60">
          {pending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Send Message
        </button>
      </div>
    </form>
  );
}

export function NewsletterForm({ dark = true }: { dark?: boolean }) {
  const [state, action, pending] = useActionState(subscribe, INITIAL);
  if (state.ok)
    return (
      <p className={cn("flex items-center gap-2 text-sm", dark ? "text-white/80" : "text-ink")}>
        <CheckCircle2 size={16} className="text-gold" /> {state.message}
      </p>
    );
  return (
    <form action={action} onSubmit={submitWith(action)} className="relative" noValidate>
      <Honeypot />
      <div className={cn("flex overflow-hidden rounded-[2px] border", dark ? "border-white/20" : "border-line")}>
        <label htmlFor="nl-email" className="sr-only">
          Email address
        </label>
        <input
          id="nl-email"
          name="email"
          type="email"
          required
          placeholder="Your email address"
          className={cn("min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none", dark ? "text-white placeholder:text-white/40" : "text-ink")}
        />
        <button type="submit" disabled={pending} className="bg-gold px-4 text-[11px] font-semibold tracking-[0.14em] text-navy uppercase transition hover:bg-[#d4b26f] disabled:opacity-60">
          {pending ? <Loader2 size={14} className="animate-spin" /> : "Subscribe"}
        </button>
      </div>
      {state.message && !state.ok && <p className="mt-2 text-xs text-[#e6a19b]">{state.message}</p>}
    </form>
  );
}

export function RsvpForm({ eventId, placesLeft }: { eventId: string; placesLeft: number | null }) {
  const [state, action, pending] = useActionState(submitRsvp.bind(null, eventId), INITIAL);
  const e = state.errors;
  if (state.ok) return <Success title="See you there" message={state.message} />;
  return (
    <form action={action} onSubmit={submitWith(action)} className="relative grid gap-4" noValidate>
      <Honeypot />
      <Banner state={state} />
      {placesLeft !== null && <p className="text-sm text-gold-ink">{placesLeft} place{placesLeft === 1 ? "" : "s"} left</p>}
      <F name="fullName" label="Full Name" required errors={e}>
        <input id="fullName" name="fullName" className={cn("field", e?.fullName && "border-danger")} required />
      </F>
      <F name="email" label="Email" required errors={e}>
        <input id="email" name="email" type="email" className={cn("field", e?.email && "border-danger")} required />
      </F>
      <div className="grid grid-cols-2 gap-4">
        <F name="phone" label="Phone" optional errors={e}>
          <input id="phone" name="phone" type="tel" className="field" />
        </F>
        <F name="batch" label="Batch" optional errors={e}>
          <input id="batch" name="batch" className="field" />
        </F>
      </div>
      <F name="guests" label="Guests accompanying you" errors={e}>
        <input id="guests" name="guests" type="number" min={0} max={10} defaultValue={0} className="field max-w-28" />
      </F>
      <F name="note" label="Note" optional errors={e}>
        <textarea id="note" name="note" rows={2} className="field" />
      </F>
      <button type="submit" disabled={pending} className="btn btn-navy disabled:opacity-60">
        {pending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Register
      </button>
    </form>
  );
}
