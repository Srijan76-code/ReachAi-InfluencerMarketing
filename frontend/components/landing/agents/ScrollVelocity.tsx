"use client";

// Rows of text that slide sideways while the page scrolls (faster when you scroll faster, the other way when you scroll back).
// Taken from the Websual site (kapish9741/agency_portfolio, components/ui/scroll-based-velocity.jsx) with the owner's permission;
// typed for TypeScript, otherwise unchanged.
import React, { useContext, useEffect, useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

export const wrap = (min: number, max: number, v: number) => {
  const rangeSize = max - min;
  return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
};

const ScrollVelocityContext = React.createContext<MotionValue<number> | null>(null);

function useVelocityFactor() {
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  return useTransform(smoothVelocity, (v) => {
    const sign = v < 0 ? -1 : 1;
    const magnitude = Math.min(5, (Math.abs(v) / 1000) * 5);
    return sign * magnitude;
  });
}

export function ScrollVelocityContainer({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const velocityFactor = useVelocityFactor();
  return (
    <ScrollVelocityContext.Provider value={velocityFactor}>
      <div className={cn("relative w-full", className)} {...props}>{children}</div>
    </ScrollVelocityContext.Provider>
  );
}

type RowProps = React.HTMLAttributes<HTMLDivElement> & {
  baseVelocity?: number;
  direction?: number;
  /** when true the row only moves while the page scrolls */
  scrollDependent?: boolean;
};

export function ScrollVelocityRow(props: RowProps) {
  const shared = useContext(ScrollVelocityContext);
  if (shared) return <ScrollVelocityRowImpl {...props} velocityFactor={shared} />;
  return <ScrollVelocityRowLocal {...props} />;
}

function ScrollVelocityRowLocal(props: RowProps) {
  const velocityFactor = useVelocityFactor();
  return <ScrollVelocityRowImpl {...props} velocityFactor={velocityFactor} />;
}

function ScrollVelocityRowImpl({
  children, baseVelocity = 5, scrollDependent = false, direction = 1, className, velocityFactor, ...props
}: RowProps & { velocityFactor: MotionValue<number> }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const [numCopies, setNumCopies] = useState(1);

  const baseX = useMotionValue(0);
  const baseDirectionRef = useRef(direction >= 0 ? 1 : -1);
  const currentDirectionRef = useRef(direction >= 0 ? 1 : -1);
  const unitWidth = useMotionValue(0);

  const isInViewRef = useRef(true);
  const isPageVisibleRef = useRef(true);
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const block = blockRef.current;
    if (!container || !block) return;

    const updateSizes = () => {
      const cw = container.offsetWidth || 0;
      const bw = block.scrollWidth || 0;
      unitWidth.set(bw);
      const nextCopies = bw > 0 ? Math.max(3, Math.ceil(cw / bw) + 2) : 1;
      setNumCopies((prev) => (prev === nextCopies ? prev : nextCopies));
    };
    updateSizes();

    const ro = new ResizeObserver(updateSizes);
    ro.observe(container);
    ro.observe(block);

    const io = new IntersectionObserver(([entry]) => { isInViewRef.current = entry.isIntersecting; });
    io.observe(container);

    const handleVisibility = () => { isPageVisibleRef.current = document.visibilityState === "visible"; };
    document.addEventListener("visibilitychange", handleVisibility, { passive: true });
    handleVisibility();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handlePRM = () => { prefersReducedMotionRef.current = mq.matches; };
    mq.addEventListener("change", handlePRM);
    handlePRM();

    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      mq.removeEventListener("change", handlePRM);
    };
  }, [children, unitWidth]);

  const x = useTransform([baseX, unitWidth], ([v, bw]) => `${-wrap(0, Number(bw) || 1, Number(v) || 0)}px`);

  useAnimationFrame((_, delta) => {
    if (!isInViewRef.current || !isPageVisibleRef.current) return;
    const dt = delta / 1000;
    const vf = velocityFactor.get();
    const absVf = Math.min(5, Math.abs(vf));
    // scrollDependent: the speed is only the scroll speed; otherwise a base speed plus a scroll boost
    const speedMultiplier = prefersReducedMotionRef.current ? (scrollDependent ? 0 : 1) : scrollDependent ? absVf : 1 + absVf;
    if (absVf > 0.1) currentDirectionRef.current = baseDirectionRef.current * (vf >= 0 ? 1 : -1);
    const bw = unitWidth.get() || 0;
    if (bw <= 0) return;
    const pixelsPerSecond = (bw * baseVelocity) / 100;
    baseX.set(baseX.get() + currentDirectionRef.current * pixelsPerSecond * speedMultiplier * dt);
  });

  return (
    <div ref={containerRef} className={cn("w-full overflow-hidden whitespace-nowrap", className)} {...props}>
      <motion.div className="inline-flex transform-gpu items-center will-change-transform select-none" style={{ x }}>
        {Array.from({ length: numCopies }).map((_, i) => (
          <div key={i} ref={i === 0 ? blockRef : null} aria-hidden={i !== 0} className="inline-flex shrink-0 items-center">
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
