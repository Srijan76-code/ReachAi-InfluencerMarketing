"use client";

// One place to set up GSAP. Import gsap, ScrollTrigger and useGSAP from here, never from "gsap"
// directly, so the plugins are always registered before use. Guide: docs/ANIMATION_GUIDE.md
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

// Shared timing for landing-page motion. Enter = ease-out, exit = ease-in.
export const EASE = {
  out: "power3.out",
  in: "power3.in",
  inOut: "power2.inOut",
  // For scrubbed (scroll-linked) tweens: the scroll position is the clock, so no easing.
  scrub: "none",
} as const;

export const DURATION = {
  fast: 0.15,
  base: 0.3,
  // Only for big, one-time reveals on the landing page (headlines, section entrances).
  reveal: 0.8,
} as const;

// gsap.matchMedia conditions. Use them so every animation has a reduced-motion path.
export const MEDIA = {
  motionOk: "(prefers-reduced-motion: no-preference)",
  reduceMotion: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 768px)",
  mobile: "(max-width: 767px)",
} as const;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MEDIA.reduceMotion).matches;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
