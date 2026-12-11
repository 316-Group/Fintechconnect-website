// app/terms/page.tsx
import type { Metadata } from "next";

import LegalDocument from "@/components/legal/LegalDocument";
import { EFFECTIVE_DATE, TERMS_SECTIONS, TERMS_VERSION } from "@/app/terms/sections";

export const metadata: Metadata = {
  title: "Terms of Service · FintecConnect",
  description:
    "The terms that govern access to and use of FintecConnect, the modular financial-technology platform by 316 Group.",
};

export default function TermsOfServicePage() {
  return (
    <LegalDocument
      eyebrow="Terms of Service"
      title="FintecConnect Terms of Service"
      effectiveDate={EFFECTIVE_DATE}
      navLabel="Terms of Service sections"
      sections={TERMS_SECTIONS}
      footer={`Version ${TERMS_VERSION}`}
    />
  );
}
