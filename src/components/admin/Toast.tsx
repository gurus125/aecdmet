"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export function Toast() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const m = sp.get("saved") ? "Saved successfully" : sp.get("deleted") ? "Deleted" : "";
    if (!m) return;
    setMsg(m);
    router.replace(pathname, { scroll: false });
    const t = setTimeout(() => setMsg(""), 2600);
    return () => clearTimeout(t);
  }, [sp, router, pathname]);
  return (
    <AnimatePresence>
      {msg && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-md bg-navy px-5 py-3 text-sm text-white shadow-lift"
        >
          <CheckCircle2 size={18} className="text-gold" /> {msg}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
