import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "New password — DermaScan AI" };

export default function ResetPasswordPage() {
  return (
    <AuthShell variant="recovery">
      <ResetForm />
    </AuthShell>
  );
}
