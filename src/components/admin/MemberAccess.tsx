"use client";

import { useState, useTransition } from "react";
import { Check, Copy, KeyRound, Loader2, Mail, ShieldOff } from "lucide-react";
import { inviteMember, revokeMemberAccess, type InviteState } from "@/app/admin/actions";

export function MemberAccess({ id, hasEmail, active, lastLogin }: { id: string; hasEmail: boolean; active: boolean; lastLogin: string | null }) {
  const [state, setState] = useState<InviteState>({});
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-4 text-sm">
      <p className="flex items-center gap-2">
        <KeyRound size={16} className={active ? "text-emerald-600" : "text-slate-400"} />
        {active ? (
          <span>
            Account active{lastLogin ? ` · last sign-in ${lastLogin}` : " · not signed in yet"}
          </span>
        ) : (
          <span className="text-slate-500">No portal account yet</span>
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending || !hasEmail}
          onClick={() => start(async () => setState(await inviteMember(id)))}
          className="inline-flex items-center gap-2 rounded-md bg-navy px-3 py-2 text-white hover:bg-navy-soft disabled:opacity-50"
        >
          {pending ? <Loader2 size={15} className="animate-spin" /> : <Mail size={15} />}
          {active ? "Send password-reset link" : "Send invitation"}
        </button>
        {active && (
          <button
            type="button"
            disabled={pending}
            onClick={() => confirm("Remove this member's portal password? They will need a new invitation to sign in.") && start(() => revokeMemberAccess(id))}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-slate-600 hover:bg-red-50 hover:text-danger"
          >
            <ShieldOff size={15} /> Revoke access
          </button>
        )}
      </div>
      {!hasEmail && <p className="text-xs text-slate-500">Add an email address and save before inviting.</p>}
      {state.error && <p className="text-danger">{state.error}</p>}
      {state.link && (
        <div className="rounded-md bg-slate-50 p-3">
          <p className="mb-2 text-xs text-slate-600">
            {state.emailed ? "Emailed to the member. You can also share this one-time link (valid 14 days):" : "Email is not set up, so share this one-time link with the member yourself (e.g. WhatsApp). Valid for 14 days:"}
          </p>
          <div className="flex gap-2">
            <input readOnly value={state.link} className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs" onFocus={(e) => e.target.select()} />
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(state.link!);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="rounded border border-slate-300 bg-white px-2"
              aria-label="Copy link"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
