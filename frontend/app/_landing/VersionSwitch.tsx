"use client";

// Temporary (owner, Dec 21): flips the hero between version 1 (portrait with the ring of glass cards) and version 2
// (the portrait alone) by reloading with ?v=2. Delete this file, its use in app/page.tsx and the `ring` option once
// the owner picks one.
import { useEffect, useState } from "react";

export function VersionSwitch() {
  const [v, setV] = useState<"1" | "2" | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("v");
    // only for the owner's review: on localhost, or when the address already names a version; never on the live page
    if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) && q === null) return;
    setV(q === "2" ? "2" : "1");
  }, []);
  if (!v) return null;
  const go = (next: "1" | "2") => {
    const url = new URL(window.location.href);
    if (next === "2") url.searchParams.set("v", "2");
    else url.searchParams.delete("v");
    window.location.assign(url.toString());
  };
  return (
    <div className="lp-switch" role="group" aria-label="Hero version">
      {(["1", "2"] as const).map((k) => (
        <button key={k} type="button" aria-pressed={v === k} onClick={() => v !== k && go(k)}>
          {k === "1" ? "V1 · Ring" : "V2 · Portrait"}
        </button>
      ))}
    </div>
  );
}
