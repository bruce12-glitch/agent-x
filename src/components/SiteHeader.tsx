import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "./Brand";

const NAV_ITEMS = [
  { label: "Work", href: "#work" },
  { label: "Pricing", href: "#pricing" },
  { label: "Stack", href: "#stack" },
];

interface SiteHeaderProps {
  onBookScopeCall: (tier?: string) => void;
}

export function SiteHeader({ onBookScopeCall }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const media = window.matchMedia("(min-width: 901px)");
    const onWide = () => {
      if (media.matches) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    media.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
      media.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  return (
    <header
      className={`site-header ${scrolled || menuOpen ? "site-header--scrolled" : ""}`}
      ref={headerRef}
    >
      <div className="shell header__inner">
        <a
          href="#top"
          className="header__brand"
          aria-label="DeepInference home"
        >
          <Brand />
        </a>

        <nav className="header__nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header__actions">
          <button
            type="button"
            className="button button--primary button--ripple-glow header__cta"
            onClick={() => onBookScopeCall()}
          >
            Book a Scope Call
            <ArrowRight size={14} aria-hidden="true" />
          </button>

          <button
            ref={toggleRef}
            type="button"
            className="header__menu-button icon-button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        className="mobile-nav"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        <div className="shell">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <span>{item.label}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ))}
          <button
            type="button"
            className="button button--primary mobile-nav__cta"
            onClick={() => {
              setMenuOpen(false);
              onBookScopeCall();
            }}
          >
            Book a Scope Call
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </header>
  );
}
