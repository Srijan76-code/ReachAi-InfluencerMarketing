"use client";
// TEMPORARY, dev server only (owner, Dec 5: "a slider where I can adjust the speed, where they start and where they end"). Changes the numbers in
// titleTune.ts live. Delete this file and its one line in JourneyTitle.tsx once the values are chosen, and put them in titleTune.ts as defaults.
import { useState } from "react";
import { TITLE_TUNE, TITLE_TUNE_EVENT, setTune } from "./titleTune";

const ROWS = [
  { key: "start", label: "Start", min: 0, max: 20, step: 0.5, fmt: (v: number) => `${v.toFixed(1)}% off centre` },
  { key: "end", label: "End", min: -30, max: 10, step: 0.5, fmt: (v: number) => (v === 0 ? "centred" : `${v.toFixed(1)}% off centre`) },
  { key: "speed", label: "Speed", min: 0.5, max: 3, step: 0.1, fmt: (v: number) => `${v.toFixed(1)}x` },
] as const;

export function TitleTuner() {
  const [vals, setVals] = useState({ ...TITLE_TUNE });
  if (process.env.NODE_ENV !== "development") return null;
  const set = (key: keyof typeof TITLE_TUNE, v: number) => {
    setTune(key, v);
    setVals({ ...TITLE_TUNE });
    window.dispatchEvent(new Event(TITLE_TUNE_EVENT));
  };
  return (
    <div
      style={{ position: "fixed", right: 24, bottom: 24, zIndex: 60, width: 280, padding: "12px 16px", borderRadius: 16, background: "rgba(255,255,255,0.9)", backdropFilter: "blur(12px)", boxShadow: "0 0 0 1px rgba(20,20,19,0.12), 0 8px 24px rgba(20,20,19,0.12)", font: "500 12px/16px Satoshi, system-ui, sans-serif", color: "#141413" }}
    >
      <div style={{ marginBottom: 8 }}>How it works: motion</div>
      {ROWS.map((r) => (
        <label key={r.key} style={{ display: "block", marginBottom: 8 }}>
          <span style={{ display: "flex", justifyContent: "space-between" }}><span>{r.label}</span><span style={{ color: "#6b6a64" }}>{r.fmt(vals[r.key])}</span></span>
          <input type="range" min={r.min} max={r.max} step={r.step} value={vals[r.key]} onChange={(e) => set(r.key, Number(e.target.value))} style={{ width: "100%" }} aria-label={r.label} />
        </label>
      ))}
    </div>
  );
}
