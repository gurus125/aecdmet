"use client";

import { submitWith } from "@/lib/useSubmit";
import { useActionState } from "react";
import { addAdmin, changePassword } from "@/app/admin/actions";
import { inputCls } from "./FieldInput";

type S = { error?: string; ok?: boolean };

export function PasswordForm() {
  const [s, action, pending] = useActionState(changePassword, {} as S);
  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-3">
      <input name="current" type="password" placeholder="Current password" autoComplete="current-password" className={inputCls} required />
      <input name="next" type="password" placeholder="New password (10+ characters)" autoComplete="new-password" className={inputCls} required />
      {s.error && <p className="text-sm text-danger">{s.error}</p>}
      {s.ok && <p className="text-sm text-emerald-700">Password updated.</p>}
      <button disabled={pending} className="rounded-md bg-navy px-4 py-2 text-sm text-white disabled:opacity-60">
        Update password
      </button>
    </form>
  );
}

export function AddAdminForm() {
  const [s, action, pending] = useActionState(addAdmin, {} as S);
  return (
    <form action={action} onSubmit={submitWith(action)} className="space-y-3">
      <input name="name" placeholder="Name" className={inputCls} />
      <input name="email" type="email" placeholder="Email" className={inputCls} required />
      <input name="password" type="password" placeholder="Temporary password (10+ characters)" autoComplete="new-password" className={inputCls} required />
      {s.error && <p className="text-sm text-danger">{s.error}</p>}
      {s.ok && <p className="text-sm text-emerald-700">Administrator added.</p>}
      <button disabled={pending} className="rounded-md bg-navy px-4 py-2 text-sm text-white disabled:opacity-60">
        Add administrator
      </button>
    </form>
  );
}
