import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Create account — DermaScan AI" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ role?: string | string[] }> }) {
  const { role } = await searchParams;
  return (
    <AuthShell variant="signup">
      <SignupForm initialRole={role === "doctor" ? "doctor" : "patient"} />
    </AuthShell>
  );
}
