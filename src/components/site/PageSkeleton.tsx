/**
 * Shown instantly while a page's data loads (e.g. a serverless cold start).
 *
 * Only used by content pages WITHOUT forms (see each route's loading.tsx). A route-level
 * loading boundary streams the page in a separate Suspense chunk; if a visitor submits a
 * server-action form before that chunk hydrates, the action's result can be lost and the
 * button stays "pending" (reproduced in testing). Form pages therefore have no loading.tsx.
 */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <section className="grid-lines relative overflow-hidden pb-20 pt-36 sm:pb-24 sm:pt-44">
        <div className="container-x">
          <div className="skeleton-dark h-3 w-40" />
          <div className="skeleton-dark mt-10 h-6 w-36 rounded-full" />
          <div className="skeleton-dark mt-7 h-12 w-[min(560px,85%)] sm:h-16" />
          <div className="skeleton-dark mt-4 h-12 w-[min(420px,65%)] sm:h-16" />
          <div className="skeleton-dark mt-8 h-4 w-[min(520px,90%)]" />
          <div className="skeleton-dark mt-3 h-4 w-[min(440px,75%)]" />
        </div>
      </section>
      <section className="bg-paper py-20">
        <div className="container-x">
          <div className="skeleton h-6 w-28 rounded-full" />
          <div className="skeleton mt-6 h-10 w-[min(460px,80%)]" />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-line bg-white">
                <div className="skeleton aspect-[3/2] rounded-none" />
                <div className="space-y-3 p-6">
                  <div className="skeleton h-3 w-24" />
                  <div className="skeleton h-5 w-4/5" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-3 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
