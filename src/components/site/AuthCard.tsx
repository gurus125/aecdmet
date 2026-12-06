export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy px-5 pb-16 pt-32">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/sea.svg" alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-60" />
      <div className="relative w-full max-w-md bg-white p-8 shadow-lift sm:p-10 rounded-2xl">
        <p className="eyebrow mb-4">Members</p>
        <h1 className="text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px]">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}
