import { cn } from "@/lib/utils";

/** Shows an uploaded photograph, or the design's line-art when none has been supplied yet. */
export function Photo({
  src,
  fallback,
  alt,
  className,
  imgClassName,
  dark = true,
}: {
  src?: string | null;
  fallback: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  dark?: boolean;
}) {
  const has = !!src;
  return (
    <div className={cn("relative overflow-hidden", dark ? "bg-navy" : "bg-mist", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={has ? src! : fallback}
        alt={has ? alt : ""}
        loading="lazy"
        decoding="async"
        className={cn("h-full w-full", has ? "object-cover" : "object-cover opacity-90", imgClassName)}
      />
    </div>
  );
}
