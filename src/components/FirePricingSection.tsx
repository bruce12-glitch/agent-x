import { ArrowRight, Check } from "lucide-react";
import { motion } from "motion/react";
import { SERVICE_TIERS, type ServiceTier } from "../data/siteContent";
import { AsciiCanvasField } from "./AsciiCanvasField";
import {
  CurvyCorners,
  FULL_BLEED_FRAME,
  GridIntersectionConnectors,
  RevealBlock,
  SectionBeamDivider,
  SectionIndexBand,
  SpotlightSurface,
} from "./FireGridChrome";

interface FirePricingSectionProps {
  onSelectTier: (tier: ServiceTier) => void;
}

export function FirePricingSection({ onSelectTier }: FirePricingSectionProps) {
  return (
    <section
      id="pricing"
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="pricing-heading"
    >
      <div className={FULL_BLEED_FRAME}>
        <SectionBeamDivider delaySec={1.9} />
        <GridIntersectionConnectors position="bottom" />
        <SectionIndexBand index="04" total="05" label="Fixed-scope tiers" />

        {/* Header with Firecrawl-style Radial ASCII Wave */}
        <div className="relative overflow-hidden border-b border-[var(--border-faint)]">
          <AsciiCanvasField mode="radial" className="opacity-70" />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 68% 72% at 50% 50%, rgba(10,10,10,0.82) 0%, rgba(10,10,10,0.25) 70%, rgba(10,10,10,0.88) 100%)",
            }}
            aria-hidden="true"
          />
          <RevealBlock className="relative z-10 px-5 py-14 text-center sm:px-8 sm:py-16">
            <h2
              id="pricing-heading"
              className="text-balance text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
            >
              Fixed-scope <span className="text-[var(--heat-100)]">tiers</span>
            </h2>
            <p className="mx-auto mt-3.5 max-w-[560px] text-[15px] leading-[1.6] text-[#9A9A9A]">
              Clear timelines, explicit scope boundaries, and working code handed over to your team.
            </p>
          </RevealBlock>
        </div>

        {/* Full-Width 3-Column Pricing Grid */}
        <div className="relative grid grid-cols-1 lg:grid-cols-3">
          <CurvyCorners />
          {SERVICE_TIERS.map((tier, idx) => (
            <SpotlightSurface
              key={tier.id}
              intensity={tier.highlighted ? 0.13 : 0.08}
              className="border-b border-[var(--border-faint)] lg:border-r lg:border-b-0 lg:last:border-r-0"
            >
              <motion.article
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className={`relative z-10 flex h-full flex-col p-6 transition-colors duration-200 sm:p-9 ${
                  tier.highlighted
                    ? "bg-[var(--heat-4)] hover:bg-[var(--heat-8)]"
                    : "bg-transparent hover:bg-[var(--background-lighter)]/50"
                }`}
              >
                {tier.highlighted && (
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-gradient-to-r from-transparent via-[var(--heat-40)] to-transparent"
                    aria-hidden="true"
                  >
                    <span className="block h-full w-32 bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent animate-shimmer-line" />
                  </div>
                )}

                <div className="border-b border-[var(--border-faint)] pb-6">
                  <p className="font-mono text-[12px] text-[#737373]">
                    <span className={tier.highlighted ? "text-[var(--heat-100)]" : "text-[#A3A3A3]"}>
                      {tier.tierLabel}
                    </span>
                    {" · "}
                    <span>{tier.timeline}</span>
                  </p>

                  <h3 className="mt-2 text-[21px] font-semibold tracking-[-0.02em] text-white">
                    {tier.name}
                  </h3>

                  <p className="tier-price mt-3 text-[36px] leading-none font-semibold tracking-[-0.03em] text-white tabular-nums">
                    {tier.price}
                  </p>
                </div>

                <p className="mt-5 text-[14.5px] leading-[1.6] text-[#A3A3A3]">{tier.outcome}</p>

                <ul className="mt-6 flex-1 space-y-3 text-[14px] leading-[1.55] text-[#D4D4D4]">
                  {tier.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        size={15}
                        className="mt-0.5 shrink-0 text-[var(--heat-100)]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 rounded-lg border border-[var(--border-faint)] bg-[var(--background-base)]/60 p-3.5">
                  <p className="font-mono text-[10.5px] tracking-[0.04em] text-[#737373]">
                    Scope boundary
                  </p>
                  <p className="mt-1 text-[13px] leading-[1.5] text-[#A3A3A3]">{tier.scopeLimit}</p>
                </div>

                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  type="button"
                  onClick={() => onSelectTier(tier)}
                  className={`mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors duration-150 ${
                    tier.highlighted
                      ? "bg-[var(--heat-100)] text-white shadow-[0_6px_24px_rgba(250,93,25,0.24)] hover:bg-[#FF6B2B]"
                      : "border border-[var(--border-faint)] bg-[var(--surface)] text-white hover:border-[var(--border-loud)] hover:bg-[var(--surface-raised)]"
                  }`}
                >
                  <span>{tier.ctaLabel}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </motion.button>
              </motion.article>
            </SpotlightSurface>
          ))}
        </div>

        {/* Billing Footnote */}
        <div className="border-t border-[var(--border-faint)] bg-[var(--background-lighter)] px-5 py-4 text-center sm:px-8">
          <p className="text-[13.5px] text-[#8E8E8E]">
            50% upfront via Stripe or Razorpay, 50% when your evaluation suite passes. You own 100%
            of the code and API keys.
          </p>
        </div>
      </div>
    </section>
  );
}
