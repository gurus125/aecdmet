"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {}
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const wa = () => window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${window.location.href}`)}`, "_blank", "noopener");
  return (
    <div className="flex items-center gap-3">
      <span className="text-[11px] font-semibold tracking-[0.18em] text-muted uppercase">Share</span>
      <button type="button" onClick={share} className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-navy transition hover:border-gold hover:bg-gold" aria-label="Share or copy link">
        {copied ? <Check size={15} /> : <Link2 size={15} />}
      </button>
      <button type="button" onClick={wa} className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-navy transition hover:border-gold hover:bg-gold" aria-label="Share on WhatsApp">
        <Share2 size={15} />
      </button>
    </div>
  );
}
