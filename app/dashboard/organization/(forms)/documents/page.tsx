"use client";

import React, { useState, useSyncExternalStore, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Info, ArrowRight } from "lucide-react";

import EntityFormation from "@/app/dashboard/organization/(forms)/documents/EntityFormation";
import RegulatoryProof from "@/app/dashboard/organization/(forms)/documents/RegulatoryProof";
import FinancialStatements from "@/app/dashboard/organization/(forms)/documents/FinancialStatements";
import OwnershipStructure from "@/app/dashboard/organization/(forms)/documents/OwnershipStructure";
import { DocumentUploadsProvider, useDocumentUploads } from "@/app/dashboard/organization/(forms)/documents/uploads";

/** The jurisdictions chosen on the Regulatory Compliance step; each needs its operating licence. */
const STORAGE_KEY_JURISDICTIONS = "regulatory_compliance_jurisdictions";
const ALWAYS_REQUIRED = ["Certificate of Incorporation", "Articles of Association", "UBO Register"];

function parseJurisdictions(saved: string | null): string[] {
  try {
    const parsed = JSON.parse(saved || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function DocumentUploadPage() {
  return (
    <DocumentUploadsProvider>
      <DocumentUploadContent />
    </DocumentUploadsProvider>
  );
}

function DocumentUploadContent() {
  const router = useRouter();
  const { uploads, addUpload } = useDocumentUploads();
  const savedJurisdictions = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(STORAGE_KEY_JURISDICTIONS),
    () => null
  );
  const jurisdictions = parseJurisdictions(savedJurisdictions);

  const requiredDocs = [...ALWAYS_REQUIRED, ...jurisdictions.map((country) => `${country} Operating License`)];
  const requiredDone = requiredDocs.filter((doc) => uploads[doc]).length;
  const progress = requiredDocs.length ? Math.round((requiredDone / requiredDocs.length) * 100) : 0;
  const [openSection, setOpenSection] = useState<string | null>("entity");

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section);
  };

  /** Keeps the chosen file as the document for docKey (docName unless the section gives its own key). */
  const handleFileChange = (
    e: ChangeEvent<HTMLInputElement>,
    docName: string,
    docKey: string = docName
  ) => {
    const file = e.target.files?.[0];
    if (file) addUpload(docKey, file, docName);
    // Clear the input so choosing the same file again still counts as a change.
    e.target.value = "";
  };

  return (
    <div className="w-full space-y-6">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
        <span>Merchants</span>
        <span>&rsaquo;</span>
        <span>New Onboarding</span>
        <span>&rsaquo;</span>
        <span className="text-slate-600 font-semibold">Business Profile</span>
      </div>

      {/* Page Title & Description */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Document Upload
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Provide the required entity documentation to verify your regulatory
          status and business structure. All uploads are securely encrypted.
        </p>
      </div>

      {/* Compliance Note Banner */}
      <div className="bg-[#EEF4FF] border border-[#D0E2FF] rounded-lg p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-xs">
          <h4 className="font-bold text-blue-900 mb-0.5">Compliance Note</h4>
          <p className="text-slate-600 leading-relaxed">
            Files are processed immediately upon upload. Our compliance team
            aims to verify documents within 24 hours.
          </p>
        </div>
      </div>

      {/* Main Accordion & Form Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        {/* Accordion 1: Entity Formation */}
        <EntityFormation
          isOpen={openSection === "entity"}
          onToggle={() => toggleSection("entity")}
          onFileChange={handleFileChange}
        />

        {/* Accordion 2: Regulatory Proof */}
        <RegulatoryProof
          isOpen={openSection === "regulatory"}
          onToggle={() => toggleSection("regulatory")}
          onFileChange={handleFileChange}
        />

        {/* Accordion 3: Financial Statements */}
        <FinancialStatements
          isOpen={openSection === "financial"}
          onToggle={() => toggleSection("financial")}
          onFileChange={handleFileChange}
        />

        {/* Accordion 4: Ownership Structure */}
        <OwnershipStructure
          isOpen={openSection === "ownership"}
          onToggle={() => toggleSection("ownership")}
          onFileChange={handleFileChange}
        />

        {/* Pending Uploads Card */}
        <div className="bg-[#EEF4FF]/70 border border-[#D0E2FF] rounded-lg p-5 flex items-center gap-4 mt-6">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: `conic-gradient(#2563eb ${progress * 3.6}deg, #dbe4f3 0deg)` }}
            role="img"
            aria-label={`${progress}% of required documents uploaded`}
          >
            <span className="w-8 h-8 rounded-full bg-[#F5F8FF] flex items-center justify-center text-blue-600 text-[10px] font-bold">
              {progress}%
            </span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              {requiredDone === requiredDocs.length ? "All required documents uploaded" : "Pending Uploads"}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {requiredDone} of {requiredDocs.length} required documents uploaded
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between mt-8">
          <Link
            href="/dashboard/organization/beneficial-ownership"
            className="px-6 py-2.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition"
          >
            Back
          </Link>
          <button
            type="button"
            onClick={() => router.push("/dashboard/organization/verification")}
            className="px-6 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-2 transition shadow-sm"
          >
            Save and Continue
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}