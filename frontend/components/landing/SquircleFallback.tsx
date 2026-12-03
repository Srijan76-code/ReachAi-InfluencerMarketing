"use client";
// The big cards in browsers that do not have CSS `corner-shape` yet (Safari, Firefox in 2026): the Apple-style outline is
// computed with figma-squircle (same 60% smoothing as the timeline's corners) and applied as a clip-path; the hairline
// border is redrawn along that outline as an SVG background, because a clip-path would cut the CSS border at the corners.
// Browsers that do have corner-shape never run this. To test it in Chrome, open the page with ?sq=fallback.
import { useEffect } from "react";
import { getSvgPath } from "figma-squircle";
import { SMOOTHING } from "./squircle";
import "./squircle.css";

const TARGETS = ".jn-card";
const px = (v: string) => parseFloat(v) || 0;
// CSS radii are the corner's footprint; figma's radius is footprint / (1 + smoothing)
const fig = (footprint: number) => footprint / (1 + SMOOTHING);

function draw(el: HTMLElement) {
  const cs = getComputedStyle(el);
  el.dataset.sqBorder ??= cs.borderTopColor;
  const w = el.offsetWidth, h = el.offsetHeight;
  if (!w || !h) return;
  const bw = px(cs.borderTopWidth);
  const r = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"].map((k) => px(cs[k as "borderTopLeftRadius"]));
  const outline = (inset: number) => getSvgPath({
    width: w - 2 * inset, height: h - 2 * inset,
    topLeftCornerRadius: fig(Math.max(0, r[0] - inset)), topRightCornerRadius: fig(Math.max(0, r[1] - inset)),
    bottomRightCornerRadius: fig(Math.max(0, r[2] - inset)), bottomLeftCornerRadius: fig(Math.max(0, r[3] - inset)),
    cornerSmoothing: SMOOTHING, preserveSmoothing: true,
  });
  el.style.clipPath = `path('${outline(0)}')`;
  if (bw > 0) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path transform="translate(${bw / 2} ${bw / 2})" d="${outline(bw / 2)}" fill="none" stroke="${el.dataset.sqBorder}" stroke-width="${bw}"/></svg>`;
    el.style.setProperty("--sq-ring", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    el.style.setProperty("--sq-bw", `${bw}px`);
    el.classList.add("sq-on");
  }
}

export function SquircleFallback() {
  useEffect(() => {
    const forced = new URLSearchParams(location.search).get("sq") === "fallback";
    if (!forced && CSS.supports("corner-shape", "squircle")) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
    const ro = new ResizeObserver((entries) => entries.forEach((e) => draw(e.target as HTMLElement)));
    els.forEach((el) => ro.observe(el));
    return () => {
      ro.disconnect();
      els.forEach((el) => { el.style.clipPath = ""; el.classList.remove("sq-on"); });
    };
  }, []);
  return null;
}
