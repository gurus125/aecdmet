"use client";

import Link from "next/link";
import { RotateCw } from "lucide-react";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-navy pt-24 text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/sea.svg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
      <div className="container-x relative">
        <p className="eyebrow eyebrow-light mb-6">Temporarily unavailable</p>
        <h1 className="text-5xl text-white sm:text-6xl">Heavy weather.</h1>
        <p className="mt-6 max-w-lg text-lg text-white/70">This page could not be loaded right now. Please try again in a moment.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <button onClick={reset} className="btn btn-gold">
            <RotateCw size={14} /> Try again
          </button>
          <Link href="/" className="btn btn-ghost-light">
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
