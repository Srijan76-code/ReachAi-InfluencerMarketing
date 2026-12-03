"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

// Smooth scrolling for marketing pages only (landing, pricing). Don't wrap app pages: tables,
// dialogs and side panels scroll on their own. If something inside must scroll natively, give it
// `data-lenis-prevent`. Lenis is driven by GSAP's ticker so ScrollTrigger and Lenis share one clock.
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Off for people who asked for less motion: native scrolling, nothing smoothed.
    setEnabled(!prefersReducedMotion());
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, [enabled]);

  if (!enabled) return <>{children}</>;

  return (
    <ReactLenis root ref={lenisRef} options={{ autoRaf: false, lerp: 0.1, anchors: true }}>
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}

// Tell ScrollTrigger every time Lenis moves, so pinned and scrubbed sections stay in step.
function ScrollTriggerSync() {
  useLenis(() => ScrollTrigger.update());
  return null;
}
