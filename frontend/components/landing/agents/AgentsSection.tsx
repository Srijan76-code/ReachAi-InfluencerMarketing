"use client";

// The "use it from your AI" section. While the owner chooses an animation, ?ax=1..4 opens one directly (the switcher on the page does the same).
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AgentsLab } from "./AgentsLab";

function Pick() {
  const v = Number(useSearchParams().get("ax"));
  return <AgentsLab initial={v >= 1 && v <= 4 ? v : 1} />;
}

export function AgentsSection() {
  return (
    <Suspense fallback={<AgentsLab />}>
      <Pick />
    </Suspense>
  );
}
