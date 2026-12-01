import { useState } from "react";
import { ArrowUpRight, ChevronDown, Github } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { CATEGORIZED_FAQS, REPO_MODULES } from "../data/fireContent";
import {
  CurvyCorners,
  GridIntersectionConnectors,
  RevealBlock,
  SectionIndexRail,
} from "./FireGridChrome";

export function OpenSourceAndFaqSection() {
  const [openKey, setOpenKey] = useState<string>("0-0");

  return (
    <>
      {/* BUILT IN THE OPEN — GITHUB SHOWCASE BAND */}
      <section
        className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
        aria-labelledby="open-source-heading"
      >
        <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)] px-5 py-16 sm:px-8 sm:py-20">
          <GridIntersectionConnectors position="bottom" />

          <RevealBlock className="mx-auto max-w-[680px] text-center">
            <p className="font-mono text-[11.5px] text-[#737373]">Inspect every line</p>
            <h2
              id="open-source-heading"
              className="mt-2 text-balance text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
            >
              Built in the <span className="text-[var(--heat-100)]">open</span>
            </h2>
            <p className="mt-3.5 text-[15px] leading-[1.6] text-[#9A9A9A]">
              Read our reference architectures, LangGraph checkpoint patterns, and evaluation
              harnesses directly on GitHub before we ever write a line for your team.
            </p>

            <div className="mt-6 flex justify-center">
              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href="https://github.com/bruce12-glitch/DeepInference.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--heat-100)] px-4 text-[13.5px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#FF6B2B]"
              >
                <Github size={15} aria-hidden="true" />
                <span>View on GitHub</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </motion.a>
            </div>
          </RevealBlock>

          {/* Clean Repository Modules Preview Card */}
          <RevealBlock
            delay={0.08}
            className="relative mx-auto mt-10 max-w-[760px] overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)]"
          >
            <CurvyCorners />
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-faint)] px-5 py-3.5">
              <div className="flex items-center gap-2.5 font-mono text-[12.5px]">
                <Github size={15} className="text-[#A3A3A3]" aria-hidden="true" />
                <span className="font-medium text-white">bruce12-glitch / DeepInference.ai</span>
              </div>
              <span className="font-mono text-[11.5px] text-[#737373]">Public repository</span>
            </div>

            <div className="divide-y divide-[#1f1f1f]">
              {REPO_MODULES.map((mod) => (
                <a
                  key={mod.name}
                  href="https://github.com/bruce12-glitch/DeepInference.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between gap-2 px-5 py-4 transition-colors hover:bg-[var(--surface)] sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-mono text-[13.5px] font-medium text-white group-hover:text-[var(--heat-100)] transition-colors">
                      {mod.name}
                    </p>
                    <p className="mt-1 text-[13px] text-[#8E8E8E]">{mod.summary}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11.5px] text-[var(--heat-100)]">
                    {mod.tag}
                  </span>
                </a>
              ))}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* CATEGORIZED 2-COLUMN FAQ WITH SMOOTH ACCORDION MOTION */}
      <section
        id="faq"
        className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
        aria-labelledby="faq-heading"
      >
        <SectionIndexRail index="07" label="Common questions" />

        <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)]">
          <GridIntersectionConnectors position="bottom" />

          <div className="border-b border-[var(--border-faint)] px-5 py-12 sm:px-8">
            <h2
              id="faq-heading"
              className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] font-semibold tracking-[-0.03em] text-white"
            >
              Frequently asked questions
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
                      <div key={item.question}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenKey(isOpen ? "" : key)}
                          className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[var(--background-lighter)] sm:px-7"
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
                              <div className="px-5 pb-6 sm:px-7">
                                <p className="max-w-[640px] text-[14.5px] leading-[1.65] text-[#9A9A9A]">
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
