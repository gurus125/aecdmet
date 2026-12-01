import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";

/** Renders admin-written Markdown (raw HTML is stripped in renderMarkdown). */
export function Markdown({ source, className, dropCap }: { source?: string | null; className?: string; dropCap?: boolean }) {
  if (!source?.trim()) return null;
  return <div className={cn("rich", dropCap && "prose-aec", className)} dangerouslySetInnerHTML={{ __html: renderMarkdown(source) }} />;
}
