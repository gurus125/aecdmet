import Link from "next/link";
import type { Metadata } from "next";
import { AuthCard } from "@/components/site/AuthCard";
import { ForgotForm } from "@/components/site/MemberForms";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function Forgot() {
  return (
    <AuthCard title="Forgot password" subtitle="Enter the email address the association has on record for you.">
      <ForgotForm />
      <Link href="/members/login" className="link-arrow mt-6">
        Back to sign in
      </Link>
    </AuthCard>
  );
}
