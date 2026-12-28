"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getPath } from "@/utils/helper";
import OnboardingStep1 from "@/components/onboarding/OnboardingStep1";
import OnboardingStep2 from "@/components/onboarding/OnboardingStep2";
import OnboardingStep3 from "@/components/onboarding/OnboardingStep3";
import OnboardingStep4 from "@/components/onboarding/OnboardingStep4";
import OnboardingStep5 from "@/components/onboarding/OnboardingStep5";
import OnboardingStep6 from "@/components/onboarding/OnboardingStep6";
import OnboardingLoading from "@/components/onboarding/OnboardingLoading";


function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const saveInFlight = useRef(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>(["launch_cards"]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedBuildOption, setSelectedBuildOption] = useState<string>("");

  useEffect(() => {
    if (searchParams.get("onboarding") !== "true") {
      router.replace("/userdashboard", { scroll: false });
      return;
    }

    let cancelled = false;

    const loadProfile = async () => {
      try {
        const response = await fetch("/api/onboarding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "get" }),
        });
        const data = await response.json().catch(() => ({}));

        if (cancelled) return;
        if (response.status === 401 || data.authenticated === false) {
          setShowOnboarding(false);
          router.replace(`/signin?next=${encodeURIComponent("/dashboard?onboarding=true")}`);
          return;
        }
        if (!response.ok) {
          throw new Error(data.message || `Unable to load onboarding progress (${response.status}).`);
        }
        if (data.authenticated !== true) {
          throw new Error("The onboarding service returned an invalid response.");
        }
        if (data.onboarding?.completed) {
          setShowOnboarding(false);
          router.replace("/dashboard/organization", { scroll: false });
          return;
        }

        setShowOnboarding(true);
        const profile = data.onboarding;
        if (profile) {
          setSelectedRoles(typeof profile.businessType === "string" ? [profile.businessType] : []);
          if (Array.isArray(profile.goals)) {
            const goalsAlreadyAnswered = profile.currentStep >= 4;
            setSelectedGoals(profile.goals.length > 0 || goalsAlreadyAnswered ? profile.goals : ["launch_cards"]);
          }
          if (Array.isArray(profile.industries)) setSelectedIndustries(profile.industries);
          if (typeof profile.buildOption === "string") setSelectedBuildOption(profile.buildOption);
          if (Number.isInteger(profile.currentStep) && profile.currentStep >= 1 && profile.currentStep <= 6) {
            setCurrentStep(profile.currentStep === 6 ? 7 : profile.currentStep);
          }
        }
      } catch (error) {
        if (!cancelled) {
          setShowOnboarding(true);
          setProfileLoadError(error instanceof Error ? error.message : "Unable to load onboarding progress.");
        }
      } finally {
        if (!cancelled) setIsLoadingProfile(false);
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [searchParams, router, loadAttempt]);

  const saveOnboardingData = async (data: {
    businessType?: string;
    goals?: string[];
    industries?: string[];
    buildOption?: string;
    currentStep?: number;
    completed?: boolean;
  }) => {
    const response = await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) {
      throw new Error(result.message || `Unable to save onboarding progress (${response.status}).`);
    }
  };

  const persistAndContinue = async (data: Parameters<typeof saveOnboardingData>[0], onSaved: () => void) => {
    if (saveInFlight.current) return;
    saveInFlight.current = true;
    setIsSaving(true);
    setSaveError(null);
    try {
      await saveOnboardingData(data);
      onSaved();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save onboarding progress.");
    } finally {
      saveInFlight.current = false;
      setIsSaving(false);
    }
  };

  const handleStep1Next = () => persistAndContinue({ currentStep: 2 }, () => setCurrentStep(2));

  const handleStep2Next = (roles: string[]) => {
    setSelectedRoles(roles);
    return persistAndContinue(
      { businessType: roles[0] || "startup", currentStep: 3 },
      () => setCurrentStep(3),
    );
  };

  const handleStep3Next = (goals: string[]) => {
    setSelectedGoals(goals);
    return persistAndContinue({ goals, currentStep: 4 }, () => setCurrentStep(4));
  };

  const handleStep4Next = (industries: string[]) => {
    setSelectedIndustries(industries);
    return persistAndContinue({ industries, currentStep: 5 }, () => setCurrentStep(5));
  };

  const handleStep5Next = (buildOption: string) => {
    setSelectedBuildOption(buildOption);
    return persistAndContinue({ buildOption, currentStep: 6 }, () => setCurrentStep(6));
  };

  const handleFinalFinish = () => {
    return persistAndContinue({
      businessType: selectedRoles[0] || undefined,
      goals: selectedGoals,
      industries: selectedIndustries,
      buildOption: selectedBuildOption || undefined,
      completed: true,
      currentStep: 6,
    }, () => router.replace("/dashboard/organization", { scroll: false }));
  };

  const handleBack = () => {
    const prevStep = Math.max(1, currentStep - 1);
    return persistAndContinue({ currentStep: prevStep }, () => setCurrentStep(prevStep));
  };

  const handleSkip = () => {
    return persistAndContinue(
      { completed: true },
      () => router.replace("/dashboard/organization", { scroll: false }),
    );
  };

  if (searchParams.get("onboarding") !== "true" || !showOnboarding) return null;
  if (isLoadingProfile) {
    return <div className="flex min-h-screen items-center justify-center bg-slate-900 text-white">Loading your onboarding progress…</div>;
  }
  if (profileLoadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-900 px-6 text-center text-white">
        <p role="alert">{profileLoadError}</p>
        <button
          type="button"
          onClick={() => {
            setIsLoadingProfile(true);
            setProfileLoadError(null);
            setLoadAttempt((attempt) => attempt + 1);
          }}
          className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900"
        >
          Try again
        </button>
      </div>
    );
  }

  if (showOnboarding) {
    return (
      <div className="min-h-screen bg-slate-900 text-white p-8">
        <img
          src={getPath("/surveybackground.png")}
          alt="Dashboard Background"
          className="fixed inset-0 w-full h-full object-fill opacity-60 pointer-events-none"
        />

        {currentStep === 1 && (
          <OnboardingStep1 onNext={handleStep1Next} onSkip={handleSkip} />
        )}

        {currentStep === 2 && (
          <OnboardingStep2
            initialSelection={selectedRoles[0]}
            onNext={handleStep2Next}
            onBack={handleBack}
          />
        )}

        {currentStep === 3 && (
          <OnboardingStep3
            initialSelections={selectedGoals}
            onNext={handleStep3Next}
            onBack={handleBack}
          />
        )}

        {currentStep === 4 && (
          <OnboardingStep4
            initialSelections={selectedIndustries}
            onNext={handleStep4Next}
            onBack={handleBack}
          />
        )}

        {currentStep === 5 && (
          <OnboardingStep5
            initialSelection={selectedBuildOption}
            onNext={handleStep5Next}
            onBack={handleBack}
          />
        )}

        {currentStep === 6 && (
          <OnboardingLoading
            duration={12000}
            onComplete={() => setCurrentStep(7)}
          />
        )}

        {currentStep === 7 && <OnboardingStep6 onContinue={handleFinalFinish} />}
        {(isSaving || saveError) && (
          <div
            role={saveError ? "alert" : "status"}
            className={`fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-xl px-4 py-3 text-sm shadow-lg ${
              saveError ? "bg-rose-100 text-rose-900" : "bg-white text-slate-900"
            }`}
          >
            {saveError || "Saving your progress…"}
          </div>
        )}
      </div>
    );
  }
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-900" />}>
      <DashboardContent />
    </Suspense>
  );
}