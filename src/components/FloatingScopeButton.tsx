import { useEffect, useRef, useState } from "react";
import { ArrowRight, GripVertical } from "lucide-react";
import { motion } from "motion/react";
import { computeFloatingDragBounds, shouldTriggerFabClick } from "../utils/fireEngine";
import { DeepInferenceEmblem } from "./FireHeader";

interface FloatingScopeButtonProps {
  onBookScopeCall: () => void;
}

/**
 * Draggable floating action button for the primary "Book a Scope Call" trigger.
 * Powered by Framer Motion (motion/react) with dynamic viewport-clamped drag constraints
 * and drag-vs-click disambiguation so dragging across the screen never misfires the dialog.
 */
export function FloatingScopeButton({ onBookScopeCall }: FloatingScopeButtonProps) {
  const fabRef = useRef<HTMLDivElement>(null);
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const suppressNextClick = useRef(false);
  const [isDragging, setIsDragging] = useState(false);
  const [constraints, setConstraints] = useState(() =>
    computeFloatingDragBounds(
      typeof window !== "undefined" ? window.innerWidth : 1440,
      typeof window !== "undefined" ? window.innerHeight : 900,
      224,
      50,
      20,
      78,
    ),
  );

  useEffect(() => {
    const updateBounds = () => {
      const rect = fabRef.current?.getBoundingClientRect();
      setConstraints(
        computeFloatingDragBounds(
          window.innerWidth,
          window.innerHeight,
          rect?.width ?? 224,
          rect?.height ?? 50,
          20,
          78,
        ),
      );
    };

    updateBounds();
    window.addEventListener("resize", updateBounds, { passive: true });
    return () => window.removeEventListener("resize", updateBounds);
  }, []);

  return (
    <motion.div
      ref={fabRef}
      drag
      dragConstraints={constraints}
      dragElastic={0.08}
      dragMomentum={false}
      whileHover={{ scale: 1.03 }}
      whileDrag={{ scale: 1.06 }}
      onDragStart={() => {
        setIsDragging(true);
        suppressNextClick.current = true;
      }}
      onDragEnd={() => {
        setIsDragging(false);
        window.setTimeout(() => {
          suppressNextClick.current = false;
        }, 60);
      }}
      onPointerDown={(e) => {
        pointerDownPos.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (!pointerDownPos.current) return;
        const dx = e.clientX - pointerDownPos.current.x;
        const dy = e.clientY - pointerDownPos.current.y;
        if (!shouldTriggerFabClick(dx, dy)) {
          suppressNextClick.current = true;
        }
        pointerDownPos.current = null;
      }}
      data-testid="floating-scope-fab"
      className={`fixed right-5 bottom-5 z-40 touch-none select-none rounded-full border bg-[#111111]/95 p-1.5 backdrop-blur-md transition-shadow duration-200 ${
        isDragging
          ? "cursor-grabbing border-[var(--heat-100)] shadow-[0_18px_48px_rgba(0,0,0,0.85),0_0_32px_rgba(250,93,25,0.45)]"
          : "cursor-grab border-[var(--heat-40)] shadow-[0_14px_38px_rgba(0,0,0,0.75),0_0_24px_rgba(250,93,25,0.22)] hover:border-[var(--heat-100)]"
      }`}
    >
      <div className="flex items-center gap-1.5 pr-1">
        <span
          className="inline-flex h-8 w-6 items-center justify-center text-[#666666] transition-colors hover:text-[#B3B3B3]"
          aria-hidden="true"
          title="Drag anywhere on screen"
        >
          <GripVertical size={14} />
        </span>

        <button
          type="button"
          onClick={() => {
            if (suppressNextClick.current) return;
            onBookScopeCall();
          }}
          aria-label="Book a Scope Call (drag button to reposition)"
          className="group inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-full bg-[var(--heat-100)] pr-3.5 pl-2 text-[13px] font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-[#FF6B2B]"
        >
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#0A0A0A]/20">
            <motion.span
              animate={{ scale: [1, 1.38, 1], opacity: [0.55, 0, 0.55] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 rounded-full border border-white/60"
              aria-hidden="true"
            />
            <DeepInferenceEmblem size={18} />
          </span>
          <span>Book a Scope Call</span>
          <ArrowRight
            size={14}
            className="transition-transform duration-150 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </motion.div>
  );
}
