"use client";

import { submitWith } from "@/lib/useSubmit";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login } from "../actions";
import { inputCls } from "@/components/admin/FieldInput";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, { error: "" });
  return (
    <form action={action} onSubmit={submitWith(action)} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-800">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className={inputCls} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-800">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputCls} />
      </div>
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      <button disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-md bg-navy py-2.5 text-sm font-medium text-white hover:bg-navy-soft disabled:opacity-60">
        {pending && <Loader2 size={16} className="animate-spin" />} Sign in
      </button>
    </form>
  );
}
