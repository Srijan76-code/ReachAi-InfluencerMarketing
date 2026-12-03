"use client";

// TEMPORARY: a floating panel on localhost to compare the variants of each beat (owner asked, Dec 3 2026).
// Not rendered in production. Delete it, variants.ts and the losing variants after the owner picks.
import { OPTIONS, type Variants } from "./variants";

const LABEL = { reach: "Reach out", agree: "Agree", track: "Track", cards: "Cards" } as const;

export function Switcher({ v, onChange }: { v: Variants; onChange: (next: Variants) => void }) {
  if (process.env.NODE_ENV === "production") return null;
  return (
    <div className="jn-switch" role="group" aria-label="Compare variants (temporary)">
      {(Object.keys(OPTIONS) as (keyof Variants)[]).map((k) => (
        <div className="row" key={k}>
          <span>{LABEL[k]}</span>
          {OPTIONS[k].map(([val, name]) => (
            <button key={val} type="button" className={v[k] === val ? "on" : ""} onClick={() => onChange({ ...v, [k]: val })}>{name}</button>
          ))}
        </div>
      ))}
    </div>
  );
}
