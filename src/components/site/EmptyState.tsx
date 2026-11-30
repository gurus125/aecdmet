import { Anchor } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({ title, text, className, light }: { title: string; text?: string; className?: string; light?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[2px] border border-dashed px-6 py-14 text-center",
        light ? "border-white/20 text-white/70" : "border-line bg-paper text-body",
        className,
      )}
    >
      <Anchor className="mb-4 text-gold" size={26} strokeWidth={1.4} />
      <p className={cn("font-serif text-xl", light ? "text-white" : "text-navy")}>{title}</p>
      {text && <p className="mt-2 max-w-md text-sm">{text}</p>}
    </div>
  );
}
