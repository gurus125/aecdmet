import { cn } from "@/lib/utils";
import { Reveal, RevealGroup, RevealItem } from "./Motion";

export function SectionHeading({
  eyebrow,
  title,
  description,
  light,
  center,
  className,
  action,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  light?: boolean;
  center?: boolean;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", center && "items-center text-center md:flex-col md:items-center", className)}>
      {/* Label, then title sliding up from a mask, then description */}
      <RevealGroup className={cn("max-w-2xl", center && "mx-auto flex flex-col items-center")}>
        {eyebrow && (
          <RevealItem>
            <p className={cn("eyebrow mb-5", light && "eyebrow-light", center && "justify-center")}>{eyebrow}</p>
          </RevealItem>
        )}
        <RevealItem kind="mask">
          <h2 className={cn("text-4xl leading-[1.1] sm:text-5xl", light && "text-white")}>{title}</h2>
        </RevealItem>
        {description && (
          <RevealItem>
            <p className={cn("mt-6 text-lg leading-relaxed", light ? "text-white/70" : "text-body")}>{description}</p>
          </RevealItem>
        )}
      </RevealGroup>
      {action && (
        <Reveal delay={0.25} className="shrink-0">
          {action}
        </Reveal>
      )}
    </div>
  );
}
