"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { confirmPayment, paymentFailed, startPayment } from "@/app/(site)/pay/actions";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, cb: () => void) => void };

function loadCheckout(): Promise<RazorpayCtor> {
  const w = window as unknown as { Razorpay?: RazorpayCtor };
  if (w.Razorpay) return Promise.resolve(w.Razorpay);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => (w.Razorpay ? resolve(w.Razorpay) : reject(new Error("Checkout failed to load")));
    s.onerror = () => reject(new Error("Could not load the payment window. Check your connection."));
    document.body.appendChild(s);
  });
}

export function PayButton({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const pay = async () => {
    setBusy(true);
    setError("");
    try {
      const o = await startPayment(token);
      if ("error" in o) throw new Error(o.error);
      const Razorpay = await loadCheckout();
      const rz = new Razorpay({
        key: o.keyId,
        amount: o.amount,
        currency: "INR",
        order_id: o.orderId,
        name: "AEC-DMET",
        description: o.description,
        prefill: { name: o.name, email: o.email, contact: o.phone },
        theme: { color: "#102A43" },
        handler: async (r: RazorpayResponse) => {
          const res = await confirmPayment(r.razorpay_order_id, r.razorpay_payment_id, r.razorpay_signature);
          if (!res.ok) setError(res.error ?? "Payment could not be verified.");
          router.refresh();
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", () => {
        paymentFailed(o.orderId);
        setError("The payment did not go through. You can try again.");
        setBusy(false);
      });
      rz.open();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div>
      <button type="button" onClick={pay} disabled={busy} className="btn btn-gold w-full disabled:opacity-60">
        {busy ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />} Pay securely
      </button>
      {error && <p className="mt-3 text-sm text-danger">{error}</p>}
    </div>
  );
}
