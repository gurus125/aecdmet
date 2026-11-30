import { cn } from "@/lib/utils";
import { Reveal } from "./Motion";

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
      <Reveal className={cn("max-w-2xl", center && "mx-auto flex flex-col items-center")}>
        {eyebrow && <p className={cn("eyebrow mb-5", light && "eyebrow-light", center && "justify-center")}>{eyebrow}</p>}
        <h2 className={cn("text-4xl leading-[1.1] sm:text-5xl", light && "text-white")}>{title}</h2>
        <div className={cn("divider-diamond", center && "justify-center")}>
          <span className="block h-1.5 w-1.5 rotate-45 bg-gold" />
        </div>
        {description && <p className={cn("mt-6 text-lg leading-relaxed", light ? "text-white/70" : "text-body")}>{description}</p>}
      </Reveal>
      {action && <Reveal delay={0.15} className="shrink-0">{action}</Reveal>}
    </div>
  );
}
