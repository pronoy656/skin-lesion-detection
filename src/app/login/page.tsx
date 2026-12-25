import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Log in — DermaScan AI" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ role?: string | string[] }> }) {
  const { role } = await searchParams;
  return (
    <AuthShell variant="login">
      <LoginForm initialRole={role === "doctor" ? "doctor" : "patient"} />
    </AuthShell>
  );
}
