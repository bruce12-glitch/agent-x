import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { CATEGORIZED_FAQS, DELIVERY_PHASES } from "../data/fireContent";
import { AsciiCanvasField } from "./AsciiCanvasField";
import {
  CurvyCorners,
  FULL_BLEED_FRAME,
  GridIntersectionConnectors,
  RevealBlock,
  SectionBeamDivider,
  SectionIndexBand,
} from "./FireGridChrome";

export function OpenSourceAndFaqSection() {
  const [openKey, setOpenKey] = useState<string>("0-0");

  return (
    <>
      {/* HOW EVERY BUILD SHIPS */}
      <section
        className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
        aria-labelledby="delivery-process-heading"
      >
        <div className={FULL_BLEED_FRAME}>
          <SectionBeamDivider delaySec={2.8} />
          <GridIntersectionConnectors position="bottom" />
          <SectionIndexBand index="05" total="05" label="Handoff & FAQ" />

          <div className="px-5 py-14 sm:px-8 sm:py-16">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <RevealBlock className="lg:col-span-4">
              <h2
                id="delivery-process-heading"
                className="text-balance text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.12] font-semibold tracking-[-0.035em] text-white"
              >
                How every build <span className="text-[var(--heat-100)]">ships</span>
              </h2>
              <p className="mt-3.5 max-w-[420px] text-[15px] leading-[1.6] text-[#9A9A9A]">
                Straightforward engineering handoff—from written specification and test cases to a
                live service running inside your own cloud.
              </p>
            </RevealBlock>

            <RevealBlock
              delay={0.06}
              className="relative overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)] lg:col-span-8"
            >
              <CurvyCorners />
              <div className="divide-y divide-[#1f1f1f]">
                {DELIVERY_PHASES.map((phase, idx) => (
                  <motion.div
                    key={phase.step}
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="group relative flex flex-col justify-between gap-3 px-6 py-5 transition-colors hover:bg-[var(--surface)] sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--heat-40)] bg-[var(--heat-8)] font-mono text-[11px] font-medium text-[var(--heat-100)] transition-all duration-200 group-hover:scale-105 group-hover:border-[var(--heat-100)] group-hover:bg-[var(--heat-16)]">
                        {phase.step}
                      </span>
                      <div>
                        <h3 className="text-[15px] font-semibold text-white">{phase.title}</h3>
                        <p className="mt-1 max-w-[520px] text-[13.5px] leading-[1.55] text-[#9A9A9A]">
                          {phase.summary}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[11.5px] text-[#A3A3A3] transition-colors group-hover:text-[var(--heat-100)] sm:ml-4">
                      {phase.output}
                    </span>
                  </motion.div>
                ))}
              </div>
            </RevealBlock>
          </div>
          </div>
        </div>
      </section>

      {/* QUESTIONS FOUNDERS ASK */}
      <section
        id="faq"
        className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
        aria-labelledby="faq-heading"
      >
        <div className={FULL_BLEED_FRAME}>
          <SectionBeamDivider delaySec={0.8} />
          <GridIntersectionConnectors position="bottom" />

          <div className="relative overflow-hidden border-b border-[var(--border-faint)] px-5 py-12 sm:px-8">
            <AsciiCanvasField mode="radial" className="opacity-55" />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(10,10,10,0.88) 0%, rgba(10,10,10,0.45) 55%, rgba(10,10,10,0.75) 100%)",
              }}
              aria-hidden="true"
            />
            <h2
              id="faq-heading"
              className="relative z-10 text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] font-semibold tracking-[-0.03em] text-white"
            >
              Questions founders ask
            </h2>
          </div>

          <div className="divide-y divide-[var(--border-faint)]">
            {CATEGORIZED_FAQS.map((group, groupIdx) => (
              <div key={group.category} className="grid grid-cols-1 lg:grid-cols-12">
                <div className="border-b border-[var(--border-faint)] px-5 py-6 sm:px-8 lg:col-span-4 lg:border-r lg:border-b-0 lg:py-8">
                  <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-white">
                    {group.category}
                  </h3>
                </div>

                <div className="divide-y divide-[var(--border-faint)] lg:col-span-8">
                  {group.items.map((item, itemIdx) => {
                    const key = `${groupIdx}-${itemIdx}`;
                    const isOpen = openKey === key;
                    return (
                      <div
                        key={item.question}
                        className={`relative transition-colors ${
                          isOpen ? "bg-[var(--background-lighter)]/65" : ""
                        }`}
                      >
                        {isOpen && (
                          <motion.span
                            layoutId="faq-active-line"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-[var(--heat-100)] via-[var(--heat-40)] to-transparent"
                            aria-hidden="true"
                          />
                        )}
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenKey(isOpen ? "" : key)}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[var(--background-lighter)] sm:px-8"
                        >
                          <span className="text-[15px] font-medium text-[#F5F5F4]">
                            {item.question}
                          </span>
                          <ChevronDown
                            size={16}
                            className={`shrink-0 text-[#737373] transition-transform duration-200 ${
                              isOpen ? "rotate-180 text-[var(--heat-100)]" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              key="faq-body"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 pb-6 sm:px-8">
                                <p className="max-w-[700px] text-[14.5px] leading-[1.65] text-[#9A9A9A]">
                                  {item.answer}
                                </p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
