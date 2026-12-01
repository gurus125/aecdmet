"use client";

import { useActionState, useState, startTransition } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, UserRound } from "lucide-react";
import { activateAccount, changeMemberPassword, forgotPassword, memberLogin, updateProfile } from "@/app/(site)/members/actions";
import { submitWith } from "@/lib/useSubmit";
import { compressImage } from "@/components/admin/MediaInput";
import { img } from "@/lib/img";

type S = { error?: string; ok?: boolean; message?: string };

function Msg({ s }: { s: S }) {
  if (s.error) return <p className="border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">{s.error}</p>;
  if (s.ok && s.message)
    return (
      <p className="flex items-center gap-2 border-l-2 border-success bg-success/5 px-4 py-3 text-sm text-success" role="status">
        <CheckCircle2 size={16} /> {s.message}
      </p>
    );
  return null;
}

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className="btn btn-navy w-full disabled:opacity-60">
      {pending && <Loader2 size={14} className="animate-spin" />} {children}
    </button>
  );
}

export function MemberLoginForm() {
  const [s, action, pending] = useActionState(memberLogin, {} as S);
  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-5">
      <Msg s={s} />
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field" />
      </div>
      <div>
        <div className="flex justify-between">
          <label htmlFor="password" className="label">Password</label>
          <Link href="/members/forgot" className="text-xs text-gold-ink hover:underline">Forgot password?</Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      <Submit pending={pending}>Sign in</Submit>
    </form>
  );
}

export function ActivateForm({ token }: { token: string }) {
  const [s, action, pending] = useActionState(activateAccount.bind(null, token), {} as S);
  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-5">
      <Msg s={s} />
      <div>
        <label htmlFor="password" className="label">New password</label>
        <input id="password" name="password" type="password" minLength={8} autoComplete="new-password" required className="field" />
        <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>
      </div>
      <div>
        <label htmlFor="confirm" className="label">Confirm password</label>
        <input id="confirm" name="confirm" type="password" minLength={8} autoComplete="new-password" required className="field" />
      </div>
      <Submit pending={pending}>Save password &amp; sign in</Submit>
    </form>
  );
}

export function ForgotForm() {
  const [s, action, pending] = useActionState(forgotPassword, {} as S);
  if (s.ok) return <Msg s={s} />;
  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-5">
      <Msg s={s} />
      <div>
        <label htmlFor="email" className="label">Your email</label>
        <input id="email" name="email" type="email" required className="field" />
      </div>
      <Submit pending={pending}>Email me a link</Submit>
    </form>
  );
}

type Profile = {
  fullName: string;
  photo: string;
  phone: string;
  city: string;
  country: string;
  address: string;
  profession: string;
  organisation: string;
  linkedin: string;
  bio: string;
  showInDirectory: boolean;
  showContact: boolean;
};

export function ProfileForm({ m }: { m: Profile }) {
  const [s, dispatch, pending] = useActionState(updateProfile, {} as S);
  const [preview, setPreview] = useState(m.photo ? img(m.photo, 384) : "");
  const [photo, setPhoto] = useState<File | null>(null);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.delete("photo");
    if (photo) fd.set("photo", photo);
    startTransition(() => dispatch(fd));
  };

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <Msg s={s} />
      <div className="flex items-center gap-6">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy text-white/50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {preview ? <img src={preview} alt="" className="h-full w-full object-cover" /> : <UserRound size={36} />}
        </div>
        <label className="btn btn-ghost cursor-pointer !py-2.5">
          Change photo
          <input
            type="file"
            name="photo"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const c = await compressImage(f);
              setPhoto(c);
              setPreview(URL.createObjectURL(c));
            }}
          />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {(
          [
            ["phone", "Phone"],
            ["profession", "Current profession / rank"],
            ["organisation", "Current organisation"],
            ["city", "City"],
            ["country", "Country"],
            ["linkedin", "LinkedIn profile URL"],
          ] as const
        ).map(([k, l]) => (
          <div key={k}>
            <label htmlFor={k} className="label">{l}</label>
            <input id={k} name={k} defaultValue={m[k]} className="field" />
          </div>
        ))}
        <div className="sm:col-span-2">
          <label htmlFor="address" className="label">Postal address</label>
          <textarea id="address" name="address" rows={2} defaultValue={m.address} className="field" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="bio" className="label">About you <span className="font-normal text-muted">(shown in the directory)</span></label>
          <textarea id="bio" name="bio" rows={4} defaultValue={m.bio} className="field" />
        </div>
      </div>
      <fieldset className="space-y-3 border-t border-line pt-6">
        <legend className="mb-3 text-[11px] font-semibold tracking-[0.2em] text-gold-ink uppercase">Privacy</legend>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="showInDirectory" defaultChecked={m.showInDirectory} className="mt-1 h-4 w-4 accent-navy" />
          List me in the members-only directory
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="showContact" defaultChecked={m.showContact} className="mt-1 h-4 w-4 accent-navy" />
          Show my email and phone number to other signed-in members
        </label>
      </fieldset>
      <button type="submit" disabled={pending} className="btn btn-navy disabled:opacity-60">
        {pending && <Loader2 size={14} className="animate-spin" />} Save my details
      </button>
    </form>
  );
}

export function MemberPasswordForm() {
  const [s, action, pending] = useActionState(changeMemberPassword, {} as S);
  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-4">
      <Msg s={s} />
      <input name="current" type="password" placeholder="Current password" autoComplete="current-password" required className="field" />
      <input name="next" type="password" placeholder="New password (8+ characters)" autoComplete="new-password" minLength={8} required className="field" />
      <button type="submit" disabled={pending} className="btn btn-ghost disabled:opacity-60">
        {pending && <Loader2 size={14} className="animate-spin" />} Change password
      </button>
    </form>
  );
}
