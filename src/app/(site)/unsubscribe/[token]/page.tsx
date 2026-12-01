import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/site/AuthCard";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

async function confirm(token: string) {
  "use server";
  await prisma.subscriber.updateMany({ where: { token }, data: { active: false } });
  redirect(`/unsubscribe/${token}?done=1`);
}

/** Asks for a click before unsubscribing, so email link-scanners can't unsubscribe people by prefetching. */
export default async function Unsubscribe({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ done?: string }> }) {
  const { token } = await params;
  const { done } = await searchParams;
  const sub = await prisma.subscriber.findUnique({ where: { token } }).catch(() => null);
  if (!sub)
    return (
      <AuthCard title="Link not recognised" subtitle="This unsubscribe link is not valid. Please contact the association if you keep receiving emails.">
        <Link href="/" className="btn btn-navy">Return to the website</Link>
      </AuthCard>
    );
  if (done || !sub.active)
    return (
      <AuthCard title="You have been unsubscribed" subtitle={`${sub.email} will no longer receive newsletters from AEC-DMET. You can subscribe again at any time from the website footer.`}>
        <Link href="/" className="btn btn-navy">Return to the website</Link>
      </AuthCard>
    );
  return (
    <AuthCard title="Unsubscribe" subtitle={`Stop sending AEC-DMET newsletters to ${sub.email}?`}>
      <form action={confirm.bind(null, token)}>
        <button className="btn btn-navy w-full">Yes, unsubscribe me</button>
      </form>
    </AuthCard>
  );
}
