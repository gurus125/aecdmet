// Content page without forms: safe to show a loading skeleton (see PageSkeleton for why form pages don't).
import { PageSkeleton } from "@/components/site/PageSkeleton";

export default function Loading() {
  return <PageSkeleton />;
}
