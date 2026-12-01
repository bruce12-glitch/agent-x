import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { GridIntersectionConnectors } from "./FireGridChrome";

interface FireHeaderProps {
  onBookScopeCall: () => void;
}

const NAV_LINKS = [
  { href: "#use-cases", label: "Use Cases" },
  { href: "#sdk", label: "SDK" },
  { href: "#benchmarks", label: "Benchmarks" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export function DeepInferenceEmblem({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="14" cy="14" r="12" fill="var(--heat-100)" />
      <rect x="7.5" y="6" width="2.2" height="16" rx="1.1" fill="#0a0a0a" />
      <rect x="11.6" y="4.5" width="2.2" height="19" rx="1.1" fill="#0a0a0a" />
      <rect x="15.7" y="6.5" width="2.2" height="15" rx="1.1" fill="#0a0a0a" />
      <rect x="19.8" y="9.5" width="2.2" height="9" rx="1.1" fill="#0a0a0a" />
    </svg>
  );
}

export function FireHeader({ onBookScopeCall }: FireHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 900) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <>
      {/* Non-sticky Firecrawl-style Framed Flame-Orange Announcement Bar */}
      <div className="border-b border-[var(--border-faint)] bg-[var(--background-base)]">
        <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)] px-3 py-2 sm:px-5">
          <GridIntersectionConnectors position="bottom" />
          <button
            type="button"
            onClick={onBookScopeCall}
            className="group relative flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-[10px] bg-[var(--heat-100)] px-4 py-2 text-center text-[12.5px] font-medium text-white transition-opacity hover:opacity-95 sm:text-[13px]"
          >
            <span
              className="pointer-events-none absolute inset-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-shimmer-line"
              aria-hidden="true"
            />
            <span className="relative z-10 truncate">
              Q1 fixed-scope engineering slots are open — deploy cited agents inside your VPC.
            </span>
            <span className="relative z-10 hidden shrink-0 items-center gap-1 underline underline-offset-4 sm:inline-flex">
              Book a Scope Call
              <ArrowRight
                size={13}
                className="transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </button>
        </div>
      </div>

      {/* Sticky 3-Zone Obsidian Architectural Header */}
      <header className="sticky top-0 z-50 border-b border-[var(--border-faint)] bg-[var(--background-base)]/92 backdrop-blur-md">
        <div className="relative mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-8 border-x border-[var(--border-faint)] px-5 sm:px-7">
          <GridIntersectionConnectors position="bottom" />

          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[19px] font-semibold tracking-[-0.03em] text-[#F5F5F4] transition-opacity hover:opacity-90"
            aria-label="DeepInference home"
          >
            <span className="transition-transform duration-200 group-hover:scale-105">
              <DeepInferenceEmblem size={24} />
            </span>
            <span>deepinference</span>
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="hidden items-center gap-7 md:flex"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="shrink-0 whitespace-nowrap text-[14px] font-medium text-[#A3A3A3] transition-colors duration-150 hover:text-[#FFFFFF]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={onBookScopeCall}
              className="hidden h-9 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--heat-100)] px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#FF6B2B] md:inline-flex"
            >
              <span>Book a Scope Call</span>
              <ArrowRight size={14} aria-hidden="true" />
            </motion.button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-faint)] text-[#E5E5E5] transition-colors hover:border-[var(--border-loud)] hover:text-white md:hidden"
            >
              {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[var(--border-faint)] bg-[var(--background-lighter)] px-5 py-4 md:hidden"
            >
              <nav className="flex flex-col" aria-label="Mobile navigation">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-[44px] items-center justify-between border-b border-[var(--border-faint)] text-[15px] font-medium text-[#D4D4D4] hover:text-white"
                  >
                    <span>{link.label}</span>
                    <ArrowRight size={14} className="text-[#525252]" aria-hidden="true" />
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onBookScopeCall();
                  }}
                  className="mt-4 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--heat-100)] px-4 text-[14px] font-medium text-white hover:bg-[#FF6B2B]"
                >
                  <span>Book a Scope Call</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
