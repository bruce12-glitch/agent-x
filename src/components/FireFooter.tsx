import { ArrowRight, ArrowUpRight, Calendar, Layers, Mail } from "lucide-react";
import { motion } from "motion/react";
import { CAL_BOOKING_BASE_URL, CONTACT_EMAIL } from "../utils/workflowEngine";
import { DotMatrixWordmark } from "./DotMatrixWordmark";
import {
  CurvyCorners,
  FULL_BLEED_FRAME,
  GridIntersectionConnectors,
  SectionBeamDivider,
  SpotlightSurface,
} from "./FireGridChrome";
import { DeepInferenceEmblem } from "./FireHeader";

interface FireFooterProps {
  onBookScopeCall: () => void;
}

export function FireFooter({ onBookScopeCall }: FireFooterProps) {
  return (
    <footer className="bg-[var(--background-base)]">
      <div className={FULL_BLEED_FRAME}>
        <SectionBeamDivider delaySec={1.0} />
        {/* Closing Action + Direct Contact Grid */}
        <div className="relative grid grid-cols-1 border-b border-[var(--border-faint)] lg:grid-cols-12">
          <CurvyCorners />

          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-10 lg:col-span-6 lg:border-r lg:border-b-0">
            <div>
              <a
                href="#top"
                className="inline-flex items-center gap-2.5 text-[19px] font-semibold tracking-[-0.03em] text-white"
              >
                <DeepInferenceEmblem size={24} />
                <span>deepinference</span>
              </a>
              <h2 className="mt-5 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.15] font-semibold tracking-[-0.03em] text-white">
                Ready to scope a system?
              </h2>
              <p className="mt-2.5 max-w-[440px] text-[15px] leading-[1.6] text-[#A3A3A3]">
                Walk through one workflow on a 20-minute call. You leave with a concrete scope,
                architecture outline, and fixed delivery timeline.
              </p>
            </div>

            <div className="mt-7">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onBookScopeCall}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-[var(--heat-100)] px-5 text-[14px] font-medium text-white shadow-[0_6px_24px_rgba(250,93,25,0.22)] transition-colors hover:bg-[#FF6B2B]"
              >
                <span>Book a Scope Call</span>
                <ArrowRight size={15} aria-hidden="true" />
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:col-span-6">
            <SpotlightSurface className="border-b border-[var(--border-faint)] sm:border-r">
              <a
                href={CAL_BOOKING_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative z-10 flex h-full flex-col justify-between gap-4 p-6 transition-colors hover:bg-[var(--background-lighter)]/50 sm:p-8"
              >
                <div className="flex items-center justify-between text-[#8E8E8E]">
                  <Calendar size={16} aria-hidden="true" />
                  <ArrowUpRight
                    size={14}
                    className="text-[#666666] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--heat-100)]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-[14px] font-medium text-white">Cal.com</p>
                  <p className="mt-0.5 text-[12.5px] text-[#8E8E8E]">20-minute scope call</p>
                </div>
              </a>
            </SpotlightSurface>

            <SpotlightSurface className="border-b border-[var(--border-faint)]">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="group relative z-10 flex h-full flex-col justify-between gap-4 p-6 transition-colors hover:bg-[var(--background-lighter)]/50 sm:p-8"
              >
                <div className="flex items-center justify-between text-[#8E8E8E]">
                  <Mail size={16} aria-hidden="true" />
                  <ArrowUpRight
                    size={14}
                    className="text-[#666666] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--heat-100)]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-[14px] font-medium text-white">Direct Email</p>
                  <p className="mt-0.5 truncate text-[12.5px] text-[#8E8E8E]">{CONTACT_EMAIL}</p>
                </div>
              </a>
            </SpotlightSurface>

            <SpotlightSurface className="border-b border-[var(--border-faint)] sm:border-r sm:border-b-0">
              <a
                href="#pricing"
                className="group relative z-10 flex h-full flex-col justify-between gap-4 p-6 transition-colors hover:bg-[var(--background-lighter)]/50 sm:p-8"
              >
                <div className="flex items-center justify-between text-[#8E8E8E]">
                  <Layers size={16} aria-hidden="true" />
                  <ArrowRight
                    size={14}
                    className="text-[#666666] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[var(--heat-100)]"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-[14px] font-medium text-white">Fixed-Scope Tiers</p>
                  <p className="mt-0.5 text-[12.5px] text-[#8E8E8E]">Starting at $4,500 · 2–8 weeks</p>
                </div>
              </a>
            </SpotlightSurface>

            <SpotlightSurface intensity={0.14}>
              <button
                type="button"
                onClick={onBookScopeCall}
                className="group relative z-10 flex h-full w-full cursor-pointer flex-col justify-between gap-4 bg-[var(--heat-8)] p-6 text-left transition-colors hover:bg-[var(--heat-16)] sm:p-8"
              >
                <div className="flex w-full items-center justify-between text-[var(--heat-100)]">
                  <span className="font-mono text-[11px] tracking-[0.04em]">Start here</span>
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-[var(--heat-100)]">Book a Scope Call</p>
                  <p className="mt-0.5 text-[12.5px] text-[#D4D4D4]">Get a written build plan</p>
                </div>
              </button>
            </SpotlightSurface>
          </div>
        </div>

        {/* Refined 4-Column Navigation: Work · Stack · Pricing · Direct */}
        <nav
          className="grid grid-cols-2 border-b border-[var(--border-faint)] md:grid-cols-4"
          aria-label="Footer navigation"
        >
          <div className="border-r border-b border-[var(--border-faint)] p-6 sm:p-8 md:border-b-0">
            <h3 className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#F5F5F4]">
              Work
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#9A9A9A]">
              <li>
                <a href="#work" className="transition-colors hover:text-white">
                  Agentic RAG
                </a>
              </li>
              <li>
                <a href="#work" className="transition-colors hover:text-white">
                  Changelog Monitor
                </a>
              </li>
              <li>
                <a href="#work" className="transition-colors hover:text-white">
                  Approval Copilot
                </a>
              </li>
              <li>
                <a href="#code" className="transition-colors hover:text-white">
                  MCP Tool Servers
                </a>
              </li>
            </ul>
          </div>

          <div className="border-b border-[var(--border-faint)] p-6 sm:p-8 md:border-r md:border-b-0">
            <h3 className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#F5F5F4]">
              Stack
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#9A9A9A]">
              <li>
                <a href="#stack" className="transition-colors hover:text-white">
                  Orchestration
                </a>
              </li>
              <li>
                <a href="#stack" className="transition-colors hover:text-white">
                  Hybrid Retrieval
                </a>
              </li>
              <li>
                <a href="#stack" className="transition-colors hover:text-white">
                  Postgres Checkpoints
                </a>
              </li>
              <li>
                <a href="#stack" className="transition-colors hover:text-white">
                  Tool Contracts
                </a>
              </li>
            </ul>
          </div>

          <div className="border-r border-[var(--border-faint)] p-6 sm:p-8">
            <h3 className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#F5F5F4]">
              Pricing
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#9A9A9A]">
              <li>
                <a href="#pricing" className="transition-colors hover:text-white">
                  Agentic RAG Core
                </a>
              </li>
              <li>
                <a href="#pricing" className="transition-colors hover:text-white">
                  Copilot + Approvals
                </a>
              </li>
              <li>
                <a href="#pricing" className="transition-colors hover:text-white">
                  Multi-Agent System
                </a>
              </li>
              <li>
                <a href="#pricing" className="transition-colors hover:text-white">
                  Billing &amp; Scope
                </a>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8">
            <h3 className="font-mono text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#F5F5F4]">
              Direct
            </h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#9A9A9A]">
              <li>
                <button
                  type="button"
                  onClick={onBookScopeCall}
                  className="cursor-pointer text-left text-[var(--heat-100)] transition-colors hover:text-[#FF7A38]"
                >
                  Book a Scope Call
                </button>
              </li>
              <li>
                <a
                  href={CAL_BOOKING_BASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-white"
                >
                  Schedule on Cal.com
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-white">
                  Email Engineering
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-white">
                  Common Questions
                </a>
              </li>
            </ul>
          </div>
        </nav>

        {/* Copyright Row */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-faint)] px-6 py-5 font-mono text-[12px] text-[#666666] sm:px-8">
          <GridIntersectionConnectors position="bottom" />
          <span>© 2026 DeepInference</span>
          <a href="#top" className="text-[#8E8E8E] transition-colors hover:text-white">
            Back to top ↑
          </a>
        </div>

        {/* VERY BOTTOM FULL-SCREEN MICRO-DOT "deepinference" WORDMARK */}
        <div className="relative overflow-hidden px-3 py-5 sm:px-6 sm:py-7">
          <CurvyCorners />
          <DotMatrixWordmark />
        </div>
      </div>
    </footer>
  );
}
