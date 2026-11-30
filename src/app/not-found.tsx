import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-navy text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/sea.svg" alt="" className="absolute inset-0 h-full w-full animate-kenburns object-cover opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-transparent" />
      <div className="container-x relative">
        <p className="eyebrow eyebrow-light mb-6">Error 404</p>
        <h1 className="text-5xl text-white sm:text-7xl">
          Off the charted <em>course.</em>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-white/70">The page you were looking for could not be found. It may have moved, or the link may be incorrect.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/" className="btn btn-gold">
            Return Home <ArrowRight size={14} />
          </Link>
          <Link href="/contact" className="btn btn-ghost-light">
            Contact the Association
          </Link>
        </div>
      </div>
    </main>
  );
}
