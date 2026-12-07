"use client";

import { submitWith } from "@/lib/useSubmit";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Loader2, Send } from "lucide-react";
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

const STEPS = [
  { title: "About you", hint: "Your name and how we can reach you", fields: ["fullName", "email", "phone"] },
  { title: "DMET / MERI", hint: "Your institute and batch", fields: ["institute", "batch", "yearOfPassing"] },
  { title: "Career", hint: "What you do today, and your membership category", fields: ["profession", "organisation", "country", "category", "additional"] },
  { title: "Review", hint: "Check your details and submit", fields: ["consent"] },
] as const;

/** Same rules the server applies, so people see problems before they move on. */
const RULES: Record<string, (v: string) => string | null> = {
  fullName: (v) => (v.trim() ? null : "Full name is required"),
  email: (v) => (!v.trim() ? "Email is required" : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim()) ? null : "Enter a valid email address"),
  phone: (v) => (!v.trim() ? "Phone number is required" : /^[+\d][\d\s()-]{6,}$/.test(v.trim()) ? null : "Enter a valid phone number"),
  batch: (v) => (v.trim() ? null : "Batch is required"),
  yearOfPassing: (v) => (/^(19|20)\d{2}$/.test(v.trim()) ? null : "Enter a four-digit year, e.g. 1998"),
  profession: (v) => (v.trim() ? null : "Current profession is required"),
  country: (v) => (v.trim() ? null : "Current country is required"),
  category: (v) => (v.trim() ? null : "Select a membership category"),
};

const LABELS: Record<string, string> = {
  fullName: "Full name",
  email: "Email",
  phone: "Phone",
  institute: "Institute",
  batch: "Batch",
  yearOfPassing: "Year of passing",
  profession: "Profession",
  organisation: "Organisation",
  country: "Country",
  category: "Category",
  additional: "Additional information",
};

export function MembershipForm({ categories }: { categories: string[] }) {
  const [state, action, pending] = useActionState(submitMembership, INITIAL);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [reached, setReached] = useState(0);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);
  const touched = useRef(false);

  const field = (n: string) => form.current?.elements.namedItem(n) as HTMLInputElement | null;
  const val = (n: string) => field(n)?.value ?? "";

  // Server-side errors: show them and jump back to the first step that has one
  useEffect(() => {
    if (!state.errors) return;
    setErrs(state.errors);
    const first = STEPS.findIndex((st) => st.fields.some((f) => state.errors![f]));
    if (first >= 0) {
      setDir("back");
      setStep(first);
    }
  }, [state]);

  // On every step change: bring the form into view and focus its first field
  useEffect(() => {
    if (!touched.current) return;
    const f = form.current;
    if (!f) return;
    const top = f.getBoundingClientRect().top;
    if (top < 90 || top > innerHeight * 0.6) scrollBy({ top: top - 130, behavior: "smooth" });
    const first = f.querySelector<HTMLElement>(`[data-step="${step}"] input:not([type=hidden]):not([readonly]), [data-step="${step}"] select, [data-step="${step}"] textarea`);
    first?.focus({ preventScroll: true });
  }, [step]);

  const validate = (i: number) => {
    const out: Record<string, string> = {};
    for (const f of STEPS[i].fields) {
      const rule = RULES[f];
      const m = rule && rule(val(f));
      if (m) out[f] = m;
    }
    if (i === STEPS.length - 1 && !field("consent")?.checked) out.consent = "Please confirm to continue";
    return out;
  };

  const goTo = (i: number) => {
    touched.current = true;
    // Refresh the review screen from the current field values whenever it opens
    if (i === STEPS.length - 1) setSummary(Object.fromEntries(Object.keys(LABELS).map((k) => [k, val(k)])));
    setDir(i > step ? "fwd" : "back");
    setStep(i);
  };

  const next = () => {
    const e = validate(step);
    setErrs((prev) => {
      const n = { ...prev };
      STEPS[step].fields.forEach((f) => delete n[f]);
      return { ...n, ...e };
    });
    if (Object.keys(e).length) {
      field(Object.keys(e)[0])?.focus();
      return;
    }
    setReached((r) => Math.max(r, step + 1));
    goTo(step + 1);
  };

  const onSubmit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (step < STEPS.length - 1) return next(); // Enter key moves forward
    const all = STEPS.reduce((acc, _, i) => ({ ...acc, ...validate(i) }), {} as Record<string, string>);
    setErrs(all);
    if (Object.keys(all).length) {
      const first = STEPS.findIndex((st) => st.fields.some((f) => all[f]));
      if (first >= 0 && first !== step) goTo(first);
      return;
    }
    const fd = new FormData(ev.currentTarget);
    startTransition(() => action(fd));
  };

  if (state.ok) return <Success message={state.message} payUrl={state.payUrl} />;
  const e = errs;
  const last = step === STEPS.length - 1;

  return (
    <form
      ref={form}
      action={action}
      onSubmit={onSubmit}
      onInput={(ev) => {
        const n = (ev.target as HTMLInputElement).name;
        if (n && errs[n]) setErrs(({ [n]: _gone, ...rest }) => rest);
      }}
      data-dir={dir}
      className="relative"
      noValidate
    >
      <Honeypot />

      {/* Progress */}
      <div className="mb-8">
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((st, i) => {
            const done = i < step;
            const current = i === step;
            const can = i <= reached && !pending;
            return (
              <li key={st.title}>
                <button
                  type="button"
                  disabled={!can}
                  onClick={() => can && goTo(i)}
                  aria-current={current ? "step" : undefined}
                  className="group flex w-full flex-col items-start gap-2 text-left disabled:cursor-default"
                >
                  <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-line">
                    <motion.span
                      className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-gold to-gold-bright"
                      initial={false}
                      animate={{ width: done ? "100%" : current ? "45%" : "0%" }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </span>
                  <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                    <span
                      className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-full text-[10px] transition-colors",
                        done ? "bg-gold text-navy-ink" : current ? "bg-navy text-white" : "bg-line text-muted",
                      )}
                    >
                      {done ? <Check size={11} strokeWidth={3} /> : i + 1}
                    </span>
                    <span className={cn("hidden sm:inline", current ? "text-ink" : done ? "text-gold-ink group-hover:underline" : "text-muted")}>{st.title}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 text-sm text-muted" aria-live="polite">
          <span className="font-semibold text-ink">
            Step {step + 1} of {STEPS.length}: {STEPS[step].title}
          </span>{" "}
          — {STEPS[step].hint}
        </p>
      </div>

      <Banner state={state} />

      {/* Step 1 */}
      <div data-step={0} className={cn("step-panel grid gap-5 sm:grid-cols-2", step !== 0 && "hidden")}>
        <F name="fullName" label="Full Name" required errors={e} className="sm:col-span-2">
          <input id="fullName" name="fullName" autoComplete="name" className={cn("field", e.fullName && "border-danger")} aria-invalid={!!e.fullName} />
        </F>
        <F name="email" label="Email" required errors={e}>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" className={cn("field", e.email && "border-danger")} aria-invalid={!!e.email} />
        </F>
        <F name="phone" label="Phone Number" required errors={e}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 …" className={cn("field", e.phone && "border-danger")} aria-invalid={!!e.phone} />
        </F>
      </div>

      {/* Step 2 */}
      <div data-step={1} className={cn("step-panel grid gap-5 sm:grid-cols-2", step !== 1 && "hidden")}>
        <F name="institute" label="Institute" required errors={e} className="sm:col-span-2">
          <select id="institute" name="institute" className="field" defaultValue="DMET">
            <option>DMET</option>
            <option>MERI</option>
            <option>IMU Kolkata</option>
          </select>
        </F>
        <F name="batch" label="Batch" required errors={e}>
          <input id="batch" name="batch" placeholder="e.g. 1994" className={cn("field", e.batch && "border-danger")} aria-invalid={!!e.batch} />
        </F>
        <F name="yearOfPassing" label="Year of Passing" required errors={e}>
          <input id="yearOfPassing" name="yearOfPassing" inputMode="numeric" maxLength={4} placeholder="e.g. 1998" className={cn("field", e.yearOfPassing && "border-danger")} aria-invalid={!!e.yearOfPassing} />
        </F>
      </div>

      {/* Step 3 */}
      <div data-step={2} className={cn("step-panel grid gap-5 sm:grid-cols-2", step !== 2 && "hidden")}>
        <F name="profession" label="Current Profession" required errors={e}>
          <input id="profession" name="profession" placeholder="e.g. Chief Engineer" className={cn("field", e.profession && "border-danger")} aria-invalid={!!e.profession} />
        </F>
        <F name="organisation" label="Current Organisation" optional errors={e}>
          <input id="organisation" name="organisation" autoComplete="organization" className="field" />
        </F>
        <F name="country" label="Current Country" required errors={e}>
          <input id="country" name="country" defaultValue="India" autoComplete="country-name" className={cn("field", e.country && "border-danger")} aria-invalid={!!e.country} />
        </F>
        <F name="category" label="Membership Category" required errors={e} hint={categories.length ? undefined : "Categories will be listed once confirmed by the association."}>
          {categories.length ? (
            <select id="category" name="category" className={cn("field", e.category && "border-danger")} defaultValue="" aria-invalid={!!e.category}>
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
          <textarea id="additional" name="additional" rows={4} className="field" placeholder="Anything you would like the association to know" />
        </F>
      </div>

      {/* Step 4: review */}
      <div data-step={3} className={cn("step-panel", step !== 3 && "hidden")}>
        <div className="rounded-2xl border border-line bg-white">
          {STEPS.slice(0, 3).map((st, i) => (
            <div key={st.title} className="border-b border-line p-5 last:border-b-0">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-gold-ink uppercase">{st.title}</p>
                <button type="button" onClick={() => goTo(i)} className="text-[13px] font-semibold text-ink underline-offset-4 hover:underline">
                  Edit
                </button>
              </div>
              <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {st.fields
                  .filter((f) => LABELS[f])
                  .map((f) => (
                    <div key={f} className={f === "additional" ? "sm:col-span-2" : ""}>
                      <dt className="text-xs text-muted">{LABELS[f]}</dt>
                      <dd className="break-words text-[15px] text-ink">{summary[f] || <span className="text-muted">—</span>}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          ))}
        </div>
        <label className="mt-6 flex items-start gap-3 text-sm">
          <input type="checkbox" name="consent" className="mt-1 h-4 w-4 accent-navy" />
          <span>
            I confirm these details are accurate and agree that the association may contact me about my application.
            {e.consent && <span className="mt-1 block text-xs text-danger">{e.consent}</span>}
          </span>
        </label>
      </div>

      {/* Navigation */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        {step > 0 ? (
          <button type="button" onClick={() => goTo(step - 1)} disabled={pending} className="btn btn-ghost !px-5">
            <ArrowLeft size={15} /> Back
          </button>
        ) : (
          <span className="text-xs text-muted">Takes about 2 minutes</span>
        )}
        <button type="submit" disabled={pending} className={cn("btn disabled:opacity-60", last ? "btn-gold" : "btn-navy")}>
          {pending ? (
            <>
              <Loader2 size={15} className="animate-spin" /> Submitting…
            </>
          ) : last ? (
            <>
              <Send size={15} /> Submit Application
            </>
          ) : (
            <>
              Next: {STEPS[step + 1].title} <ArrowRight size={15} />
            </>
          )}
        </button>
      </div>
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
      <div className={cn("flex overflow-hidden rounded-xl border", dark ? "border-white/20" : "border-line")}>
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
