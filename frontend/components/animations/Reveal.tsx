"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, EASE, DURATION, MEDIA } from "@/lib/gsap";

type RevealProps = {
  children: ReactNode;
  className?: string;
  // Animate direct children one after another instead of the block as a whole.
  stagger?: number;
  // How far content rises, in px. Keep it small; the fade does most of the work.
  y?: number;
  delay?: number;
};

// Fades content up once when it scrolls into view. With reduced motion it is simply shown.
export function Reveal({ children, className, stagger, y = 24, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const targets = stagger ? Array.from(el.children) : el;
      const mm = gsap.matchMedia();
      mm.add(MEDIA.motionOk, () => {
        gsap.from(targets, {
          y,
          autoAlpha: 0,
          duration: DURATION.reveal,
          ease: EASE.out,
          delay,
          stagger: stagger ?? 0,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
