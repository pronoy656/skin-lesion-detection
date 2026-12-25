import type { Metadata } from "next";
import { HomeLanding } from "@/components/home/HomeLanding";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = { title: "For patients — DermaScan AI" };

export default function ForPatientsPage() {
  return (
    <PageShell>
      <HomeLanding />
    </PageShell>
  );
}
