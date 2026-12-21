"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { setLenis } from "@/lib/lenis-ref";

// Smooth scrolling for marketing pages only (landing, pricing). Don't wrap app pages: tables,
// dialogs and side panels scroll on their own. If something inside must scroll natively, give it
// `data-lenis-prevent`. Lenis is driven by GSAP's ticker so ScrollTrigger and Lenis share one clock.
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Off for people who asked for less motion: native scrolling, nothing smoothed.
    const id = requestAnimationFrame(() => setEnabled(!prefersReducedMotion()));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const update = (time: number) => {
      const l = lenisRef.current?.lenis;
      setLenis(l ?? null);
      l?.raf(time * 1000);
    };
    gsap.ticker.add(update, false, true);     // first in the frame: Lenis moves the page, then every scene reads that scroll in the same tick
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(update); setLenis(null); };
  }, [enabled]);

  // The page sits at the same place in the tree whether smoothing is on or off. Wrapping it only once smoothing
  // turned on (as before) unmounted and rebuilt the whole page a frame after it loaded: the hero's 3D scene and every
  // scroll scene were built twice. A root Lenis needs no children (useLenis finds it through its root store).
  return (
    <>
      {enabled && (
        <ReactLenis root ref={lenisRef} options={{ autoRaf: false, lerp: 0.1, wheelMultiplier: 0.8, anchors: true }}>
          <ScrollTriggerSync />
        </ReactLenis>
      )}
      {children}
    </>
  );
}

// Tell ScrollTrigger every time Lenis moves, so pinned and scrubbed sections stay in step.
function ScrollTriggerSync() {
  useLenis(() => ScrollTrigger.update());
  return null;
}
