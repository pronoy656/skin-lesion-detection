import type { Metadata } from "next";
import { DoctorHome } from "@/components/home/DoctorHome";
import { PageShell } from "@/components/layout/PageShell";

export const metadata: Metadata = {
  title: "DermaScan AI — Skin lesion review for dermatologists",
  description:
    "Review patient-shared skin lesion cases sorted by urgency, with the photo, ABCDE findings, AI differential and patient history in one place.",
};

export default function HomePage() {
  return (
    <PageShell>
      <DoctorHome />
    </PageShell>
  );
}
