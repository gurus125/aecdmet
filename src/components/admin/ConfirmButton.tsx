"use client";

import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function ConfirmButton({
  action,
  confirm,
  children,
  className,
  title,
}: {
  action: () => Promise<unknown>;
  confirm?: string;
  children: React.ReactNode;
  className?: string;
  title?: string;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={pending}
      className={cn("inline-flex items-center gap-1.5 disabled:opacity-50", className)}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          await action();
        });
      }}
    >
      {pending ? <Loader2 size={15} className="animate-spin" /> : children}
    </button>
  );
}
