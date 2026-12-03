"use client";

// Dev bench: /journey-lab?card=0..3&m=0..1 shows one journey card (0 Find, 1 Reach out, 2 Agree, 3 Track) at play position m,
// the same way the scroll scene drives it, at its real size. Add &w=1 for a 1px outline of the card box, &bg=0 for the page colour only.
import { useEffect, useRef, useState } from "react";
import { refs, wipe } from "@/components/landing/journey/anim";
import { PARTS } from "@/components/landing/journey/beats";
import { BeatBlock } from "@/components/landing/journey/JourneyWorld";
import "@/components/landing/journey/journey.css";

export function JourneyLab() {
  const sp = typeof window === "undefined" ? new URLSearchParams() : new URLSearchParams(window.location.search);
  const [card, setCard] = useState(Number(sp.get("card") ?? 0));
  const [m, setM] = useState(Number(sp.get("m") ?? 1));
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sec = box.current?.querySelector<HTMLElement>(".jn-beat");
    if (!sec) return;
    const apply = () => {
      const q = refs(sec);
      PARTS[card].scene(sec, m, 0);
      wipe(q.one("nm"), 1);
      q.all("ap").forEach((a) => { a.style.strokeDashoffset = "0"; });
      q.one("cur").style.opacity = m > 0.001 && m < 0.999 ? "1" : "0";
    };
    apply();
    document.fonts?.ready.then(apply);
  }, [card, m]);
  return (
    <div className="jn" style={{ padding: "96px 32px 32px", minHeight: "100vh" }}>
      <style>{`.jn .jn-lab{position:relative;left:auto;top:auto;width:auto;height:auto}.jn .jn-lab .jn-cardwrap{position:relative;translate:none;visibility:visible!important;opacity:1;transform:none}.jn .jn-lab .jn-copy{display:none}`}</style>
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 24, fontSize: 13 }}>
        {[0, 1, 2, 3].map((i) => (
          <button key={i} onClick={() => setCard(i)} style={{ fontWeight: i === card ? 700 : 400 }}>{["Find", "Reach out", "Agree", "Track"][i]}</button>
        ))}
        <input type="range" min={0} max={1} step={0.01} value={m} onChange={(e) => setM(Number(e.target.value))} style={{ width: 320 }} />
        <span>m = {m.toFixed(2)}</span>
      </div>
      <div ref={box} className="jn-world jn-lab" style={{ width: PARTS[card].width + 40 }}>
        <div className="jn-beat jn-labbeat" style={{ position: "relative" }}>
          <BeatBlock key={card} i={card} bv={PARTS[card]} />
        </div>
      </div>
    </div>
  );
}
