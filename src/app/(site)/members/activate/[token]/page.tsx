import type { Metadata } from "next";
import { AuthCard } from "@/components/site/AuthCard";
import { ActivateForm } from "@/components/site/MemberForms";
import { prisma } from "@/lib/db";
import { hashToken } from "@/lib/memberAuth";

export const metadata: Metadata = { title: "Set your password", robots: { index: false } };

export default async function Activate({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const m = await prisma.member.findUnique({ where: { tokenHash: hashToken(token) }, select: { fullName: true, tokenExpires: true, passwordHash: true } }).catch(() => null);
  const valid = m && m.tokenExpires && m.tokenExpires > new Date();
  return (
    <AuthCard
      title={valid ? (m.passwordHash ? "Choose a new password" : `Welcome, ${m.fullName.split(" ")[0]}`) : "Link expired"}
      subtitle={valid ? "Set the password you will use to sign in to the member portal." : "This link has expired or was already used. Use “Forgot password” on the sign-in page, or ask the association for a new invitation."}
    >
      {valid && <ActivateForm token={token} />}
    </AuthCard>
  );
}
