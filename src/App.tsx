import { useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { ArchitectureTicker } from "./components/ArchitectureTicker";
import { FireFooter } from "./components/FireFooter";
import { FireHeader } from "./components/FireHeader";
import { FireHero } from "./components/FireHero";
import { FirePricingSection } from "./components/FirePricingSection";
import { FloatingScopeButton } from "./components/FloatingScopeButton";
import { HardPartsSection } from "./components/HardPartsSection";
import { OpenSourceAndFaqSection } from "./components/OpenSourceAndFaqSection";
import { ScopeCallDialog } from "./components/ScopeCallDialog";
import { ScrollProgressBar } from "./components/ScrollProgressBar";
import { SdkWorkbenchSection } from "./components/SdkWorkbenchSection";
import { UseCasesSection } from "./components/UseCasesSection";
import type { ServiceTier } from "./data/siteContent";

export default function App() {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [selectedTierLabel, setSelectedTierLabel] = useState("Tier 2: Copilot + Approvals");
  const [selectedPaymentUrl, setSelectedPaymentUrl] = useState<string | undefined>(undefined);

  function openScopeCall(tier?: ServiceTier) {
    if (tier) {
      setSelectedTierLabel(`${tier.tierLabel}: ${tier.name}`);
      setSelectedPaymentUrl(tier.paymentUrl);
    } else {
      setSelectedTierLabel("Tier 2: Copilot + Approvals");
      setSelectedPaymentUrl(undefined);
    }
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--background-base)] text-[var(--accent-black)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-[var(--heat-100)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to content
        </a>

        <ScrollProgressBar />
        <FireHeader onBookScopeCall={() => openScopeCall()} />

        <main id="main-content">
          <FireHero onBookScopeCall={() => openScopeCall()} />
          <ArchitectureTicker />
          <UseCasesSection />
          <SdkWorkbenchSection />
          <HardPartsSection />
          <FirePricingSection onSelectTier={(tier) => openScopeCall(tier)} />
          <OpenSourceAndFaqSection />
        </main>

        <FireFooter onBookScopeCall={() => openScopeCall()} />

        <FloatingScopeButton onBookScopeCall={() => openScopeCall()} />

        <ScopeCallDialog
          dialogRef={dialogRef}
          initialTier={selectedTierLabel}
          initialPaymentUrl={selectedPaymentUrl}
        />
      </div>
    </MotionConfig>
  );
}
