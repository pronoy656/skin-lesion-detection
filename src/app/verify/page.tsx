import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Verify — DermaScan AI" };

type Flow = "login" | "signup" | "reset";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ flow?: string | string[]; role?: string | string[] }> }) {
  const { flow: raw, role } = await searchParams;
  const flow: Flow = raw === "login" || raw === "reset" ? raw : "signup";
  return (
    <AuthShell variant={flow === "signup" ? "signup" : flow === "reset" ? "recovery" : "login"}>
      <VerifyForm flow={flow} role={role === "doctor" ? "doctor" : "patient"} />
    </AuthShell>
  );
}
