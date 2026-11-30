import { LoginForm } from "./LoginForm";

export const metadata = { title: "Admin sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy px-5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/sea.svg" alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-50" />
      <div className="relative w-full max-w-sm rounded-lg bg-white p-8 shadow-lift">
        <p className="font-serif text-2xl text-navy">
          AEC<span className="text-gold">·</span>DMET
        </p>
        <p className="mt-1 text-sm text-slate-500">Sign in to the admin panel</p>
        <LoginForm next={next ?? ""} />
      </div>
    </main>
  );
}
