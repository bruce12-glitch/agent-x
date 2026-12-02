import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Cpu,
  Database,
  FileSearch,
  GitBranch,
  Lock,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { FULL_BLEED_FRAME, GridIntersectionConnectors } from "./FireGridChrome";

const CAPABILITY_TILES = [
  { label: "LangGraph", detail: "Stateful graphs", href: "#stack", icon: GitBranch },
  { label: "Pydantic AI", detail: "Typed schemas", href: "#code", icon: ShieldCheck },
  { label: "Hybrid RAG", detail: "BM25 + pgvector", href: "#work", icon: FileSearch },
  { label: "MCP Servers", detail: "Tool contracts", href: "#code", icon: Terminal },
  { label: "Postgres State", detail: "Durable pauses", href: "#stack", icon: Database },
  { label: "Human Gates", detail: "Safe writes", href: "#work", icon: Lock },
  { label: "CI Evals", detail: "50-case suites", href: "#pricing", icon: Cpu },
  { label: "Private VPC", detail: "100% ownership", href: "#pricing", icon: Server },
];

export function ArchitectureTicker() {
  const repeated = [...CAPABILITY_TILES, ...CAPABILITY_TILES];
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setIsVisible(entries[0]?.isIntersecting ?? false),
      { threshold: 0.01, rootMargin: "80px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Core production engineering stack"
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
    >
      <div className={FULL_BLEED_FRAME}>
        <GridIntersectionConnectors position="bottom" />

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Static Anchor Cell (Firecrawl Rail Pattern, Real DeepInference Proof) */}
          <div className="flex flex-col justify-center border-b border-[var(--border-faint)] bg-[var(--background-lighter)] px-6 py-5 lg:col-span-3 lg:border-r lg:border-b-0">
            <p className="text-[13.5px] leading-[1.45] font-medium text-[#D4D4D4]">
              Engineered on{" "}
              <span className="text-[var(--heat-100)]">open, auditable primitives</span> inside your
              own cloud
            </p>
          </div>

          {/* Right Smooth Architectural Marquee Strip */}
          <div className="group relative overflow-hidden lg:col-span-9">
            <div
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[var(--background-base)] to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[var(--background-base)] to-transparent"
              aria-hidden="true"
            />

            <div
              className={`flex w-max animate-arch-marquee group-hover:[animation-play-state:paused] ${
                isVisible ? "" : "[animation-play-state:paused]"
              }`}
            >
              {repeated.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <a
                    key={`${item.label}-${idx}`}
                    href={item.href}
                    className="group/tile relative flex w-[188px] shrink-0 flex-col justify-between gap-2 border-r border-[var(--border-faint)] px-5 py-5 transition-colors duration-200 hover:bg-[var(--background-lighter)]"
                  >
                    <div className="flex items-center justify-between">
                      <Icon
                        size={15}
                        className="text-[#737373] transition-colors duration-200 group-hover/tile:text-[var(--heat-100)]"
                        aria-hidden="true"
                      />
                      <ArrowUpRight
                        size={13}
                        className="text-[#404040] transition-all duration-200 group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5 group-hover/tile:text-[var(--heat-100)]"
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <p className="text-[13.5px] font-semibold whitespace-nowrap text-[#F5F5F4]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] whitespace-nowrap text-[#737373]">
                        {item.detail}
                      </p>
                    </div>
                    <span
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[var(--heat-100)] transition-transform duration-200 group-hover/tile:scale-x-100"
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
