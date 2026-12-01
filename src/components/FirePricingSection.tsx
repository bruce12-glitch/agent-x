import { ArrowRight, Check } from "lucide-react";
import { motion } from "motion/react";
import { SERVICE_TIERS, type ServiceTier } from "../data/siteContent";
import {
  CurvyCorners,
  GridIntersectionConnectors,
  RevealBlock,
  SectionIndexRail,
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
      <SectionIndexRail index="06" label="Service tiers" />

      <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)]">
        <GridIntersectionConnectors position="bottom" />

        {/* Header */}
        <RevealBlock className="border-b border-[var(--border-faint)] px-5 py-14 text-center sm:px-8 sm:py-16">
          <h2
            id="pricing-heading"
            className="text-balance text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
          >
            Fixed scope, <span className="text-[var(--heat-100)]">built to own</span>
          </h2>
          <p className="mx-auto mt-3.5 max-w-[540px] text-[15px] leading-[1.6] text-[#9A9A9A]">
            Clear deliverables, explicit scope boundaries, and working code handed over to your
            engineering team.
          </p>
        </RevealBlock>

        {/* 3-Column Architectural Pricing Grid */}
        <div className="relative grid grid-cols-1 lg:grid-cols-3">
          <CurvyCorners />
          {SERVICE_TIERS.map((tier, idx) => (
            <motion.article
              key={tier.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.42, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`flex flex-col border-b border-[var(--border-faint)] p-6 sm:p-8 lg:border-r lg:border-b-0 lg:last:border-r-0 ${
                tier.highlighted ? "bg-[var(--heat-4)]" : "bg-transparent"
              }`}
            >
              <div className="border-b border-[var(--border-faint)] pb-6">
                <p className="font-mono text-[11.5px] text-[#737373]">
                  <span className={tier.highlighted ? "text-[var(--heat-100)]" : "text-[#A3A3A3]"}>
                    {tier.tierLabel}
                  </span>
                  {" · "}
                  <span>{tier.timeline}</span>
                </p>

                <h3 className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-white">
                  {tier.name}
                </h3>

                <p className="tier-price mt-3 text-[34px] leading-none font-semibold tracking-[-0.03em] text-white tabular-nums">
                  {tier.price}
                </p>
              </div>

              <p className="mt-5 text-[14px] leading-[1.6] text-[#A3A3A3]">{tier.outcome}</p>

              <ul className="mt-6 flex-1 space-y-3 text-[13.5px] leading-[1.55] text-[#D4D4D4]">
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

              <div className="mt-7 border-t border-[var(--border-faint)] pt-4">
                <p className="font-mono text-[11px] text-[#737373]">Scope limit</p>
                <p className="mt-1 text-[13px] leading-[1.5] text-[#9A9A9A]">{tier.scopeLimit}</p>
              </div>

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                type="button"
                onClick={() => onSelectTier(tier)}
                className={`mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-[13.5px] font-medium whitespace-nowrap transition-colors duration-150 ${
                  tier.highlighted
                    ? "bg-[var(--heat-100)] text-white hover:bg-[#FF6B2B]"
                    : "border border-[var(--border-faint)] bg-[var(--surface)] text-white hover:border-[var(--border-loud)] hover:bg-[var(--surface-raised)]"
                }`}
              >
                <span>{tier.ctaLabel}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </motion.button>
            </motion.article>
          ))}
        </div>

        {/* Transparent Billing Footnote */}
        <div className="border-t border-[var(--border-faint)] bg-[var(--background-lighter)] px-5 py-4 text-center sm:px-8">
          <p className="text-[13.5px] text-[#8E8E8E]">
            50% upfront via Stripe or Razorpay, 50% when your evaluation suite passes. You own 100%
            of the repository and API keys.
          </p>
        </div>
      </div>
    </section>
  );
}
