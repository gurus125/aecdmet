import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AuthCard } from "@/components/site/AuthCard";
import { MemberLoginForm } from "@/components/site/MemberForms";
import { getMember } from "@/lib/memberAuth";

export const metadata: Metadata = { title: "Member sign in", robots: { index: false } };

export default async function MemberLogin() {
  if (await getMember()) redirect("/members");
  return (
    <AuthCard title="Member sign in" subtitle="For registered members of AEC-DMET. Your account is set up by the association — use the invitation link you received.">
      <MemberLoginForm />
    </AuthCard>
  );
}
