"use client";

// The "use it from your AI" section has two versions while the owner chooses: the layered slider (default) and sticky steps (/?ax=b).
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AgentsStory } from "./AgentsStory";
import { AgentsSteps } from "./AgentsSteps";

function Pick() {
  return useSearchParams().get("ax") === "b" ? <AgentsSteps /> : <AgentsStory />;
}

export function AgentsSection() {
  return (
    <Suspense fallback={<AgentsStory />}>
      <Pick />
    </Suspense>
  );
}
