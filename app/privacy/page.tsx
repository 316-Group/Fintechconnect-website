// app/privacy/page.tsx
import type { Metadata } from "next";

import LegalDocument from "@/components/legal/LegalDocument";
import { PRIVACY_SECTIONS } from "@/app/privacy/sections";

export const metadata: Metadata = {
  title: "Privacy Policy · FintecConnect",
  description:
    "How FintecConnect, the modular financial-technology platform by 316 Group, processes personal data.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument
      eyebrow="Privacy Policy"
      title="FintecConnect Privacy Policy"
      navLabel="Privacy Policy sections"
      sections={PRIVACY_SECTIONS}
    />
  );
}
