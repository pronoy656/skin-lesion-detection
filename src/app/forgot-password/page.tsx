import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Reset password — DermaScan AI" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell variant="recovery">
      <ForgotForm />
    </AuthShell>
  );
}
