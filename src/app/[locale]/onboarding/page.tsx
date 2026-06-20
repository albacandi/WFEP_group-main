"use client";

import dynamic from "next/dynamic";

const OnboardingForm = dynamic(() => import("./OnboardingForm"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-teal border-t-transparent" />
    </div>
  ),
});

export default function OnboardingPage() {
  return <OnboardingForm />;
}
