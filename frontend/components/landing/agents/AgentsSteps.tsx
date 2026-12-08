"use client";

// "Use ReachAI from the AI you already use", version B (open it with /?ax=b): sticky steps, after the owner's reference video.
// One sticky frame holds a tall oval photo in the middle of the screen. The steps scroll past it natively, one screen each: on the left
// the number, a plain heading and one sentence; on the right the step's product moment (Moments.tsx), typed as the row crosses the middle.
// Rows away from the middle dim. The photo in the oval crossfades with the step, through the slider's easing (cubic-bezier .625 .05 0 1).
//
// The wire from the road above is drawn into the frame while the section scrolls in and plugs into the top of the oval; the first photo
// comes up when it touches. ONE scroll clock s (screens since the frame pinned) drives everything, read in the GSAP ticker after Lenis.
// Phones, tablets under 1180px and reduced motion get the plain stack (parts.tsx), which screen readers read on desktop too.
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { clamp, seg, vis } from "../journey/anim";
import { JOURNEY_DESKTOP } from "../journey/JourneyHeader";
import { AX, PHOTOS, STEP_COPY, pad } from "./content";
import { Moment } from "./Moments";
import { AgentsStack, StartButton, collectBlocks, osmo, playBlocks, sm } from "./parts";
import "./agents.css";

const PLUG_AT = 0.42;                             // the oval's top is this far down the screen when the wire touches it
const DIMMED = 0.22;                              // a row a whole screen away from the middle

export function AgentsSteps() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(JOURNEY_DESKTOP, () => {
        const el = root.current!;
        const track = el.querySelector<HTMLElement>("[data-track]")!;
        const frame = el.querySelector<HTMLElement>("[data-frame]")!;
        const oval = frame.querySelector<HTMLElement>("[data-oval]")!;
        const wire = frame.querySelector<SVGPathElement>("[data-wire]")!;
        const photos = Array.from(frame.querySelectorAll<HTMLElement>("[data-ph]"));
        const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-row]"));
        const moments = rows.map((r) => r.querySelector<HTMLElement>("[data-moment]"));
        const blocks = moments.map((m) => (m ? collectBlocks(m) : []));

        let vh = 0, ovalTop = 0, slope = 1, sC = -0.4;
        const vhNow = () => Math.max(1, window.innerHeight);
        const measure = () => {
          vh = vhNow();
          const fw = frame.clientWidth, fh = frame.clientHeight;
          ovalTop = oval.offsetTop;
          wire.parentElement!.setAttribute("viewBox", `0 0 ${fw} ${fh}`);
          wire.setAttribute("d", `M${fw / 2} 0V${ovalTop}`);
          const rC = (1 - PLUG_AT) * vh + ovalTop;             // px the frame has scrolled in when the wire's head reaches the oval
          slope = ovalTop / rC;
          sC = rC / vh - 1;
        };

        const render = (s: number) => {
          const r = vh * (1 + Math.min(s, 0));
          const drawn = clamp(r * slope, 0, ovalTop);
          wire.style.strokeDasharray = `${drawn.toFixed(2)} ${(ovalTop + 20).toFixed(2)}`;
          oval.style.setProperty("--ring", sm(seg(s, sC - 0.05, sC + 0.05)).toFixed(3));

          // row i (0 is the heading) is centred on the screen at s = i. Photo k belongs to row k + 1 and takes over halfway between rows.
          const al = photos.map((_, k) => (k === 0 ? sm(seg(s, sC, sC + 0.4)) : osmo(seg(s, k + 0.5 - 0.3, k + 0.5 + 0.3))));
          photos.forEach((p, k) => {
            const covered = al.slice(k + 1).some((x) => x >= 0.999);
            const on = al[k] > 0.001 && !covered;
            p.style.opacity = on ? al[k].toFixed(3) : "0";
            p.style.transform = `scale(${(1.08 - 0.08 * al[k]).toFixed(4)})`;
            vis(p, on);
          });

          rows.forEach((row, i) => {
            const d = Math.abs(s - i);
            row.style.setProperty("--o", (1 - (1 - DIMMED) * sm(clamp(d / 0.8))).toFixed(3));
            if (moments[i]) {
              const on = d < 1.2;
              vis(moments[i]!, on);
              if (on) playBlocks(blocks[i], clamp((s - (i - 0.45)) / 0.75));
            }
          });
        };

        let last = NaN;
        const tick = () => {
          const s = clamp(-track.getBoundingClientRect().top / vhNow(), -1.1, rows.length + 0.5);
          if (!Number.isFinite(s) || s === last) return;
          last = s;
          render(s);
        };
        const refresh = () => { measure(); last = NaN; tick(); };
        const ro = new ResizeObserver(refresh);
        ro.observe(frame);
        let dead = false;
        void document.fonts?.ready.then(() => { if (!dead) refresh(); });
        refresh();
        gsap.ticker.add(tick);
        return () => { dead = true; gsap.ticker.remove(tick); ro.disconnect(); };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="ax-title" className="ax axb lp-dark">
      <AgentsStack />

      <div className="axb-live">
        <div className="axb-track" data-track>
          <div className="axb-frame" data-frame aria-hidden>
            <svg className="axb-wire" preserveAspectRatio="none"><path data-wire d="M0 0V0" style={{ strokeDasharray: "0 9999" }} /></svg>
            <div className="axb-oval" data-oval>
              {PHOTOS.map((src) => <div key={src} className="ph" data-ph style={{ backgroundImage: `url(${src})` }} />)}
            </div>
          </div>

          <div className="axb-rows">
            <div className="axb-row head" data-row aria-hidden>
              <div className="l"><p className="ttl">{AX.title.join(" ")}</p></div>
              <div className="r"><p className="txt">{AX.sub}</p></div>
            </div>
            {STEP_COPY.map((c, i) => (
              <div key={c.title} className="axb-row" data-row>
                <div className="l">
                  <p className="no" aria-hidden>{pad(i + 1)}</p>
                  <p className="ttl" aria-hidden>{c.title}</p>
                  <p className="txt" aria-hidden>{c.text}</p>
                  {i === STEP_COPY.length - 1 && <div className="go"><StartButton /></div>}
                </div>
                <div className="r" aria-hidden><div className="axb-moment" data-moment><Moment k={i} /></div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
