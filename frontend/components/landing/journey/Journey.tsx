"use client";

// The founder's journey: the whole campaign, brief to rebook, told as one route. Owner picked "A · Route" (Dec 2026)
// from four prototypes. A pen draws one line through eight stops; the camera follows it. Light section (the
// problem and fix scene before it is dark). Words and example data: ./content.ts; the mini interfaces: ./cards.tsx.
//
// How it moves (docs/ANIMATION_GUIDE.md): a tall track with a position:sticky stage (not a GSAP pin, which fights
// Lenis), and ONE ScrollTrigger on the track. Every frame is a pure function of the scroll progress, so a resize,
// a late font or a re-measure can never leave anything half-moved. Only transform and opacity change per frame
// (plus the pen's stroke-dashoffset). Lenis already smooths the scroll, so there is no extra scrub lag.
// Phones, tablets under 768px and reduced motion: no pin, the same story as a plain stacked list. On desktop that
// list is what screen readers read; the animated route is aria-hidden.
import { useRef } from "react";
import Link from "next/link";
import { Show, SignUpButton } from "@clerk/nextjs";
import { ArrowRight, Play } from "lucide-react";
import { gsap, useGSAP, MEDIA, ScrollTrigger } from "@/lib/gsap";
import { Reveal } from "@/components/animations/Reveal";
import { BeatCard } from "./cards";
import { BEATS, JOURNEY } from "./content";

const N = BEATS.length;                 // 8 stops, plus the closing stop
const SCREENS = 7;                      // how much scrolling the route takes (screen heights); technique research: 7, never over 10
const HOLD = 0.6;                       // share of each stop spent holding still to be read; the rest is the pen moving on
const CARD_W = 360;
const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 5);               // ease-out-quint, the one entrance curve
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Where the pen is, as a position between stops (0 … N): holds at each stop, then eases on to the next. */
function stopPos(p: number, stops: number) {
  const s = clamp(p, 0, 0.9999) * stops;
  const i = Math.floor(s);
  return i >= stops - 1 ? stops - 1 : i + easeInOut(seg(s - i, HOLD, 1));
}

function StartButton({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Show when="signed-out"><SignUpButton><button className="lp-btn">{children}</button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className="lp-btn">{children}</Link></Show>
    </>
  );
}

function Ctas() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <StartButton>{JOURNEY.primary} <ArrowRight size={13} /></StartButton>
      <Link href="/demo" className="lp-btn lp-btn-ghost">
        <span className="grid size-[17px] place-items-center rounded-full bg-[var(--lp-btn)] text-[var(--lp-btn-ink)]"><Play size={7} fill="currentColor" /></span>
        {JOURNEY.secondary}
      </Link>
    </div>
  );
}

const Label = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <p className={`text-[11px] font-medium uppercase leading-[1.3] tracking-[0.08em] text-[var(--lp-ink-sub)] ${className}`}>{children}</p>
);

/** "No more: ~~writing a brief from scratch~~", in the hero's handwriting */
const NoMore = ({ text, className = "" }: { text: string; className?: string }) => (
  <p className={`lp-hand lp-hand-sm ${className}`}>
    {JOURNEY.noMore} <s className="decoration-[1.5px]">{text}</s>
  </p>
);

export function Journey() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MEDIA.motionOk} and ${MEDIA.desktop}`, () => {
        const el = root.current!;
        const track = el.querySelector<HTMLElement>("[data-track]")!;
        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const world = el.querySelector<HTMLElement>("[data-world]")!;
        const svg = el.querySelector<SVGSVGElement>("[data-route]")!;
        const ghost = svg.querySelector<SVGPathElement>("[data-ghost]")!;
        const segGroup = svg.querySelector<SVGGElement>("[data-segs]")!;
        const nodeGroup = svg.querySelector<SVGGElement>("[data-nodes]")!;
        const pen = svg.querySelector<SVGCircleElement>("[data-pen]")!;
        const intro = el.querySelector<HTMLElement>("[data-intro]")!;
        const counter = Array.from(el.querySelectorAll<HTMLElement>("[data-jstep]"));
        const stops = Array.from(el.querySelectorAll<HTMLElement>("[data-stop]"));
        const cards = stops.map((s) => s.querySelector<HTMLElement>("[data-card]"));
        const texts = stops.map((s) => s.querySelector<HTMLElement>("[data-text]")!);
        const NS = "http://www.w3.org/2000/svg";

        let W = 0, H = 0, k = 1, camMax = 0;
        let pts: Array<[number, number]> = [];
        let segs: SVGPathElement[] = [];
        let lens: number[] = [];
        let progress = 0;

        // Place every stop for the current screen size. Called on mount and after every ScrollTrigger refresh (resize, fonts).
        const layout = () => {
          W = stage.clientWidth;
          H = stage.clientHeight;
          const left = Math.max(0, (W - 1280) / 2) + 72;              // the page's left edge (.lp-container)
          const x0 = Math.max(W * 0.42, left + 432);                  // where the pen sits on screen; clears the intro note
          const sp = Math.max(560, W * 0.44);                         // distance between stops
          const y0 = H * 0.62;                                        // the route's height
          k = clamp((H - 160) / 700, 0.62, 1);                        // smaller cards on short screens
          pts = Array.from({ length: N + 1 }, (_, i) => [x0 + i * sp, y0 + (i % 2 ? 22 : -22)] as [number, number]);
          const worldW = pts[N][0] + W * 0.6;
          camMax = worldW - W;
          svg.setAttribute("width", String(worldW));
          svg.setAttribute("height", String(H));

          segGroup.replaceChildren();
          nodeGroup.replaceChildren();
          segs = [];
          lens = [];
          let full = "";
          for (let i = 0; i < N; i++) {
            const [x, y] = pts[i];
            const [x2, y2] = pts[i + 1];
            const d = `M${x} ${y} C${x + sp / 2} ${y} ${x2 - sp / 2} ${y2} ${x2} ${y2}`;
            full += (i ? " " : "") + d;
            const path = document.createElementNS(NS, "path");
            path.setAttribute("d", d);
            path.setAttribute("fill", "none");
            path.setAttribute("stroke", "var(--lp-ink)");
            path.setAttribute("stroke-width", "1.7");
            path.setAttribute("stroke-linecap", "round");
            segGroup.appendChild(path);
            segs.push(path);
            lens.push(path.getTotalLength());
          }
          ghost.setAttribute("d", full);
          pts.forEach(([x, y]) => {
            const c = document.createElementNS(NS, "circle");
            c.setAttribute("cx", String(x));
            c.setAttribute("cy", String(y));
            c.setAttribute("r", "5");
            c.setAttribute("fill", "var(--lp-ink)");
            c.style.transformBox = "fill-box";
            c.style.transformOrigin = "center";
            nodeGroup.appendChild(c);
          });

          stops.forEach((s, i) => {
            const [x, y] = pts[i];
            s.style.left = `${x}px`;
            s.style.top = `${y}px`;
          });
          intro.style.left = `${left}px`;
          intro.style.top = `${y0 - 110}px`;
          draw(progress);
        };

        // Every frame is a pure function of the scroll progress p (0 … 1).
        const draw = (p: number) => {
          progress = p;
          const q = stopPos(p, N + 1);
          const j = Math.min(N - 1, Math.floor(q));
          const t = clamp(q - j);

          segs.forEach((path, i) => {
            const L = lens[i];
            path.style.strokeDasharray = String(L);
            path.style.strokeDashoffset = String(L * (1 - clamp(q - i)));
          });
          const at = segs[j].getPointAtLength(lens[j] * t);
          pen.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`;
          nodeGroup.childNodes.forEach((c, i) => ((c as SVGElement).style.transform = `scale(${easeOut(seg(q, i - 0.12, i))})`));

          const cam = clamp(at.x - pts[0][0], 0, camMax);
          world.style.transform = `translate3d(${-cam}px, 0, 0)`;

          stops.forEach((_, i) => {
            const a = easeOut(seg(q, i - 0.75, i - 0.1));
            const card = cards[i];
            if (card) card.style.transform = `translate3d(0, ${(1 - a) * 30}px, 0) scale(${k})`;
            if (card) card.style.opacity = String(a);
            const b = easeOut(seg(q, i - 0.6, i - 0.05));
            texts[i].style.transform = `translate3d(0, ${(1 - b) * 16}px, 0)`;
            texts[i].style.opacity = String(b);
          });
          intro.style.opacity = String(1 - easeOut(seg(q, 0.15, 0.7)));

          const idx = Math.min(N - 1, Math.round(q));
          counter.forEach((c, i) => (c.style.opacity = i === idx ? "1" : "0"));
        };

        layout();
        const st = ScrollTrigger.create({
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          invalidateOnRefresh: true,
          onUpdate: (self) => draw(self.progress),
        });
        const onRefresh = () => layout();
        ScrollTrigger.addEventListener("refresh", onRefresh);
        document.fonts?.ready.then(() => ScrollTrigger.refresh());

        return () => {
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          st.kill();
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="journey-title" className="relative bg-[var(--lp-bg)] text-[var(--lp-ink)]">
      {/* the section title: read first, then the route starts */}
      <Reveal className="lp-container pb-16 pt-28 md:pb-24 md:pt-40">
        <Label className="mb-4">{JOURNEY.label}</Label>
        <h2 id="journey-title" className="max-w-[18ch] text-[clamp(34px,4.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em]">
          {JOURNEY.title}
        </h2>
      </Reveal>

      {/* Desktop route. Hidden from screen readers (the list below is what they read) and from reduced motion. */}
      <div data-track aria-hidden className="relative hidden md:block md:motion-reduce:hidden" style={{ height: `${SCREENS * 100}svh` }}>
        <div data-stage className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden">
          {/* top right: which stop, and the note that the campaign is an example */}
          <div className="lp-container absolute inset-x-0 top-0 z-10 flex flex-col items-end gap-2 pt-10 text-right">
            <div className="relative h-4 w-44 text-[11px] font-medium uppercase leading-4 tracking-[0.08em] tabular-nums text-[var(--lp-ink-sub)]">
              {BEATS.map((b, i) => (
                <span key={b.key} data-jstep className="absolute inset-0 whitespace-nowrap text-right" style={{ opacity: i === 0 ? 1 : 0 }}>
                  {pad(i + 1)} / {pad(N)}  {b.name}
                </span>
              ))}
            </div>
            <p className="lp-hand lp-hand-sm">{JOURNEY.note[0]}<br />{JOURNEY.note[1]}</p>
          </div>

          <div data-world className="absolute inset-0 will-change-transform">
            <svg data-route className="pointer-events-none absolute left-0 top-0 overflow-visible" aria-hidden>
              <path data-ghost fill="none" stroke="var(--lp-line-strong)" strokeWidth={1.5} strokeDasharray="2 7" strokeLinecap="round" />
              <g data-segs />
              <g data-nodes />
              <circle data-pen r={6} fill="var(--lp-ink)" />
            </svg>

            <p data-intro className="lp-hand absolute w-[220px] text-[22px] leading-[30px]">
              {JOURNEY.intro[0]}<br />{JOURNEY.intro[1]}<br />
              <span className="text-[18px] leading-[24px]">{JOURNEY.introSub}</span>
            </p>

            {BEATS.map((b, i) => (
              <div key={b.key} data-stop className="absolute" style={{ width: CARD_W, marginLeft: -CARD_W / 2 }}>
                {/* the card stands on the route, scaled from its bottom edge */}
                <div data-card className="absolute inset-x-0 flex justify-center will-change-transform" style={{ bottom: 44, transformOrigin: "50% 100%" }}>
                  <BeatCard beat={b.key} />
                </div>
                <div data-text className="absolute inset-x-0 top-[30px] text-center will-change-transform">
                  <Label className="mb-1.5">{pad(i + 1)} / {pad(N)}  {b.name}</Label>
                  <h3 className="text-[22px] font-medium leading-[1.15] tracking-[-0.025em]">{b.headline}</h3>
                  <p className="mx-auto mt-2 max-w-[300px] text-[14px] leading-[1.45] text-[var(--lp-ink-sub)]">{b.text}</p>
                  <NoMore text={b.no} className="mt-2.5" />
                </div>
              </div>
            ))}

            {/* the route ends on the closing line */}
            <div data-stop className="absolute" style={{ width: 440, marginLeft: -220 }}>
              <div data-text className="absolute inset-x-0 bottom-[44px] text-center will-change-transform">
                <p className="text-[clamp(30px,3vw,40px)] font-medium leading-[1.06] tracking-[-0.035em]">
                  {JOURNEY.end[0]}<br />{JOURNEY.end[1]}
                </p>
                <div className="mt-6"><Ctas /></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Phones and reduced motion: the same story as a plain list. On desktop this is what screen readers read. */}
      <div className="md:sr-only md:motion-reduce:not-sr-only">
        <p className="lp-container lp-hand lp-hand-sm pb-10">{JOURNEY.note[0]} {JOURNEY.note[1]}</p>
        <ol className="lp-container flex flex-col gap-16 md:gap-24">
          {BEATS.map((b, i) => (
            <li key={b.key} className="flex flex-col gap-6 md:grid md:grid-cols-[minmax(0,1fr)_360px] md:items-center md:gap-16">
              <div>
                <Label className="mb-2">{pad(i + 1)} / {pad(N)}  {b.name}</Label>
                <h3 className="text-[clamp(24px,3vw,32px)] font-medium leading-[1.1] tracking-[-0.03em]">{b.headline}</h3>
                <p className="mt-3 max-w-[40ch] text-[16px] leading-[1.5] text-[var(--lp-ink-sub)]">{b.text}</p>
                <NoMore text={b.no} className="mt-3" />
              </div>
              <BeatCard beat={b.key} />
            </li>
          ))}
        </ol>
        <div className="lp-container flex flex-col items-center gap-6 py-24 text-center md:py-32">
          <p className="text-[clamp(30px,6vw,40px)] font-medium leading-[1.06] tracking-[-0.035em]">
            {JOURNEY.end[0]}<br />{JOURNEY.end[1]}
          </p>
          <Ctas />
        </div>
      </div>
    </section>
  );
}
