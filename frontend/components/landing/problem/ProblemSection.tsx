"use client";

// The problem and solution section, in three directions to compare on the real page:
//   1 · Pen story   2 · Stacked cards   3 · Statement + wheel (default)
// Pick one with ?v=1 / ?v=2 / ?v=3, or the floating switcher (shown on localhost only).
// Once the owner picks, delete the other two files and this switcher.
import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { PenStory } from "./PenStory";
import { StackedCards } from "./StackedCards";
import { StatementWheel } from "./StatementWheel";

const VARIANTS = [
  { id: "1", name: "Pen story", View: PenStory },
  { id: "2", name: "Stacked cards", View: StackedCards },
  { id: "3", name: "Statement + wheel", View: StatementWheel },
] as const;

export function ProblemSection() {
  const [v, setV] = useState("3");
  const [local, setLocal] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("v");
    if (q && VARIANTS.some((x) => x.id === q)) setV(q);
    setLocal(["localhost", "127.0.0.1"].includes(window.location.hostname));
  }, []);

  // Positions change when the section is swapped; let every scroll effect measure again.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [v]);

  const pick = (id: string) => {
    setV(id);
    const url = new URL(window.location.href);
    url.searchParams.set("v", id);
    window.history.replaceState(null, "", url);
  };

  const { View } = VARIANTS.find((x) => x.id === v) ?? VARIANTS[2];

  return (
    <>
      <View key={v} />
      {local && (
        <div
          role="group"
          aria-label="Problem section direction"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--lp-line-strong)] bg-[var(--lp-paper)] p-1 text-[13px] font-medium shadow-[var(--lp-shadow)]"
        >
          {VARIANTS.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => pick(x.id)}
              aria-pressed={v === x.id}
              className="rounded-full px-3 py-1.5 text-[var(--lp-ink-sub)] transition-colors aria-pressed:bg-[var(--lp-btn)] aria-pressed:text-[var(--lp-btn-ink)]"
            >
              {x.id} · {x.name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
