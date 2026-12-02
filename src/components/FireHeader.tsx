import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { computeActiveSection, type ScrollSectionRect } from "../utils/fireEngine";
import { FULL_BLEED_FRAME, GridIntersectionConnectors } from "./FireGridChrome";

interface FireHeaderProps {
  onBookScopeCall: () => void;
}

const NAV_LINKS = [
  { id: "work", href: "#work", label: "Work" },
  { id: "stack", href: "#stack", label: "Stack" },
  { id: "pricing", href: "#pricing", label: "Pricing" },
  { id: "faq", href: "#faq", label: "FAQ" },
] as const;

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
  const [activeSection, setActiveSection] = useState<string>("");
  const rafRef = useRef<number | null>(null);

  const measureActiveSection = useCallback(() => {
    const rects: ScrollSectionRect[] = [];
    for (const link of NAV_LINKS) {
      const el = document.getElementById(link.id);
      if (el) {
        const box = el.getBoundingClientRect();
        rects.push({
          id: link.id,
          top: box.top + window.scrollY,
          height: box.height,
        });
      }
    }

    const nextActive = computeActiveSection(
      rects,
      window.scrollY,
      window.innerHeight,
      document.documentElement.scrollHeight,
      72,
    );
    setActiveSection((prev) => (prev === nextActive ? prev : nextActive));
  }, []);

  useEffect(() => {
    const scheduleMeasure = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        measureActiveSection();
      });
    };

    const onResize = () => {
      if (window.innerWidth > 900) {
        setMenuOpen(false);
      }
      scheduleMeasure();
    };

    measureActiveSection();
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => scheduleMeasure())
        : null;
    if (resizeObserver) {
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [measureActiveSection]);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-faint)] bg-[var(--background-base)]/92 backdrop-blur-md">
      <div className={`${FULL_BLEED_FRAME} flex h-16 items-center justify-between gap-8 px-5 sm:px-8`}>
        <GridIntersectionConnectors position="bottom" />

        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          onClick={() => setActiveSection("")}
          className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[19px] font-semibold tracking-[-0.03em] text-[#F5F5F4] transition-opacity hover:opacity-90"
          aria-label="DeepInference home"
        >
          <span className="transition-transform duration-200 group-hover:scale-105">
            <DeepInferenceEmblem size={24} />
          </span>
          <span>deepinference</span>
        </a>

        {/* Zone 2: Scroll-Spy Navigation Links */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveSection(link.id)}
                aria-current={isActive ? "location" : undefined}
                data-active={isActive ? "true" : "false"}
                className={`relative shrink-0 rounded-lg px-3.5 py-2 text-[14px] font-medium whitespace-nowrap transition-colors duration-200 ${
                  isActive ? "text-[#FFFFFF]" : "text-[#9A9A9A] hover:text-[#FFFFFF]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="header-scroll-spy-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="pointer-events-none absolute inset-0 rounded-lg border border-[var(--heat-40)] bg-[var(--heat-12)]"
                    aria-hidden="true"
                  />
                )}
                {isActive && (
                  <motion.span
                    layoutId="header-scroll-spy-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="pointer-events-none absolute right-3.5 bottom-[3px] left-3.5 h-[2px] rounded-full bg-[var(--heat-100)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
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
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => {
                      setActiveSection(link.id);
                      setMenuOpen(false);
                    }}
                    className={`flex min-h-[44px] items-center justify-between border-b border-[var(--border-faint)] text-[15px] font-medium transition-colors ${
                      isActive ? "text-[var(--heat-100)]" : "text-[#D4D4D4] hover:text-white"
                    }`}
                  >
                    <span>{link.label}</span>
                    <ArrowRight
                      size={14}
                      className={isActive ? "text-[var(--heat-100)]" : "text-[#525252]"}
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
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
  );
}
