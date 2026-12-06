import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { PayButton } from "@/components/site/PayButton";
import { prisma } from "@/lib/db";
import { razorpayConfigured } from "@/lib/razorpay";

export const metadata: Metadata = { title: "Membership payment", robots: { index: false } };

export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const a = await prisma.membershipApplication.findFirst({ where: { payToken: token } }).catch(() => null);
  if (!a || a.amount <= 0) notFound();
  return (
    <>
      <PageHero eyebrow="Membership" title="Membership fee" crumbs={[{ href: "/membership", label: "Membership" }, { label: "Payment" }]} art="/art/document.svg" />
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-xl px-5">
          <div className="border border-line bg-paper p-8 sm:p-10 rounded-2xl">
            {a.paid ? (
              <div className="text-center">
                <CheckCircle2 size={52} className="mx-auto text-gold" strokeWidth={1.3} />
                <p className="mt-5 font-serif text-3xl text-navy">Payment received</p>
                <p className="mt-3">Thank you, {a.fullName}. Your membership fee has been paid.</p>
              </div>
            ) : (
              <>
                <dl className="space-y-4 text-[15px]">
                  <div className="flex justify-between gap-6 border-b border-line pb-4">
                    <dt className="text-muted">Applicant</dt>
                    <dd className="text-right text-ink">{a.fullName}</dd>
                  </div>
                  <div className="flex justify-between gap-6 border-b border-line pb-4">
                    <dt className="text-muted">Membership category</dt>
                    <dd className="text-right text-ink">{a.category}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-6">
                    <dt className="text-muted">Amount</dt>
                    <dd className="font-serif text-4xl text-navy">₹{a.amount.toLocaleString("en-IN")}</dd>
                  </div>
                </dl>
                <div className="mt-8">
                  {razorpayConfigured() ? (
                    <PayButton token={token} />
                  ) : (
                    <p className="border-l-2 border-gold/50 bg-white px-5 py-4 text-sm text-muted">Online payment is not available yet. The association will share payment details with you.</p>
                  )}
                </div>
                <p className="mt-6 flex items-center gap-2 text-xs text-muted">
                  <ShieldCheck size={14} className="text-gold-ink" /> Secure payment by Razorpay — UPI, cards, netbanking and wallets.
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
