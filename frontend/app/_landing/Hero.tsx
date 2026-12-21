"use client";

/* The hero, cloned from the reference at its own pixel size.
   Everything sits on a 1132×762 design canvas that is scaled to fit the screen, so spacing is just the
   reference's numbers. Words live in content.ts. The ring and the portrait are one 3D scene (ring.ts).
   On phones the words stack in normal flow and the 3D scene is shown cropped to the ring and portrait. */

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { usePathname } from "next/navigation";
import { Show, SignUpButton } from "@clerk/nextjs";
import { COPY, PORTRAIT_URL } from "./content";
import { HandNote, LoopArrow } from "./Hand";
import { DW, DH, type RingCfg, type RingController } from "./ring";

// One entrance curve for everything (ease-out-quint): a single curve is what makes a sequence feel coordinated.
// See docs/DESIGN_PRINCIPLES.md §3.
const SOFT = [0.23, 1, 0.32, 1] as const;
/** Page width (owner's pick): the hero and every section below it sit inside this. */
export const PAGE_MAX_W = 1280;
const NARROW_RECT = { x: 296, y: 308, w: 540, h: 410 };   // phones: the crop of the scene; h grows to fill the screen below the buttons
const NARROW_MAX_H = 760;
const CX_RING = NARROW_RECT.x + NARROW_RECT.w / 2;             // the ring's centre line in design px
const EDGE = 72;                                                // one outer margin: logo, notes, corners, Start free all sit on it
const BAR = 56;                                                 // slim top bar (owner's pick)

/* One clock (docs/DESIGN_PRINCIPLES.md §3): seconds from the moment the title face is ready (it is self-hosted and
   preloaded, so this is almost at once; never later than FONT_WAIT_MS). The words no longer wait for the 3D scene
   (owner, Dec 21: the first screen must feel instant): the picture fades in on its own as soon as it is built.
   The words rise, the pen comes last. Every element hangs off these numbers; nothing has its own timer. */
const T = { nav: 0.05, h1: 0.12, h2: 0.2, cta: 0.4, noteL: 0.8, noteR: 0.92, arrow: 0.55, cornerL: 1.3, cornerR: 1.38 };
const FONT_WAIT_MS = 700;
/* Hero spacing, owner's pick "Portrait first" (8px scale, docs/DESIGN_PRINCIPLES.md): a tight text block and the
   portrait + ring high and dominant. Design px. title = top of the headline; sub / cta = gaps below it;
   scene = how far the portrait + ring move down. Notes sit level with the buttons, arrows hang into the ring. */
const L = { title: 104, cta: 32, scene: -16 };          // 48px of air under the bar, 32px title -> buttons; scene keeps her hair ~32px below the buttons
const TITLE = { size: 52, lead: 56 };                           // measured from the owner's reference: Satoshi Medium, cap ≈ 4.6% of the screen height, leading 1.08
const BTN_H = 40;
/* The portrait's flat cut at the bottom of the screen dissolves into the page instead (owner, Dec 2026: hero and statement should read
   as one canvas). A mask on the picture only, so the corner notes keep their full ink. Design px on desktop. */
const footFade = (narrow: boolean): React.CSSProperties => {
  // a smoothstep S-curve sampled in 8 steps, so the fade has no visible start or end edge (a straight ramp showed as a grey band)
  const len = narrow ? 70 : 170;   // shorter than the first try (320): the owner found the soft foot too hazy on a large screen
  const stops = Array.from({ length: 9 }, (_, i) => {
    const p = i / 8;
    return `rgba(0,0,0,${(1 - (3 * p * p - 2 * p ** 3)).toFixed(3)}) calc(100% - ${Math.round(len * (1 - p))}px)`;
  }).join(", ");
  const m = `linear-gradient(to bottom, ${stops})`;
  if (narrow) return { maskImage: m, WebkitMaskImage: m };
  // desktop: the scene stops at the page width (1280), so on wider screens its left and right edges sit on the page. Its painted
  // paper and corner light never match the page exactly there, which showed as a thin vertical line (owner, Dec 21), so both
  // sides dissolve into the page too. Only the outer paper is affected: she and the ring sit well inside.
  const side = "linear-gradient(to right, transparent 0, #000 160px, #000 calc(100% - 160px), transparent 100%)";
  return { maskImage: `${m}, ${side}`, WebkitMaskImage: `${m}, ${side}`, maskComposite: "intersect", WebkitMaskComposite: "source-in" } as React.CSSProperties;
};

// one shared request for the portrait: started here, picked up from the cache by the 3D scene
let portrait: Promise<void> | null = null;
const loadPortrait = () => (portrait ??= new Promise<void>((res) => {
  const i = new Image();
  i.onload = i.onerror = () => res();
  i.src = PORTRAIT_URL;
}));

/** The title: two lines of Satoshi Medium (owner's reference), plain ink. */
function titleLines(): [React.ReactNode, React.ReactNode] {
  const [l1, l2] = COPY.headline;
  return [<span key="a" className="t-line">{l1}</span>, <span key="b" className="t-line">{l2}</span>];
}


/* the links that used to sit in the bar, behind one small menu button (owner's pick) */
function NavMenu({ size = 32 }: { size?: number }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="lp-icon-btn" style={{ width: size, height: size }}>
        <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M2 4.5h9M2 8.5h9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.nav
            className="lp-menu"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: SOFT }}
          >
            {COPY.nav.map((n) => <Link key={n.label} href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>)}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}

function PrimaryButton({ children, small = false }: { children: React.ReactNode; small?: boolean }) {
  const cls = small ? "lp-btn lp-btn-sm" : "lp-btn";
  return (
    <>
      <Show when="signed-out"><SignUpButton><button className={cls}>{children}</button></SignUpButton></Show>
      <Show when="signed-in"><Link href="/campaign" className={cls}>{children}</Link></Show>
    </>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const glCanvas = useRef<HTMLCanvasElement>(null);
  const [stage, setStage] = useState({ u: 1, narrow: false, w: 1200, sx: 0, sy: 0 });

  useLayoutEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const measure = () => {
      const h = el.clientHeight;
      const w = Math.min(el.clientWidth, PAGE_MAX_W);   // the hero never grows wider than the page width
      const narrow = w < 900;
      if (narrow) { setStage({ narrow, w, u: Math.min(w / NARROW_RECT.w, 1), sx: 0, sy: 0 }); return; }   // tablets: don't blow her up, show more of the ring instead
      // Scale the design to fit, then spend any spare room instead of leaving bands of empty page:
      // spare width pushes the side pieces out toward the edges (sx), spare height goes on top (sy).
      const u = Math.min(w / DW, h / DH);
      const sx = Math.min(Math.max(0, (w / u - DW) / 2), 240);
      const sy = Math.min(Math.max(0, h / u - DH), 340);
      setStage({ narrow, w, u, sx, sy });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { u, narrow, sx, sy } = stage;
  const FW = DW + sx * 2, FH = DH + sy;
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const ctl = useRef<RingController | null>(null);
  // phones: the ring box takes all the height left under the buttons, and the crop grows to match, so there is
  // no empty band between the words and the picture on tall phones
  const ringBox = useRef<HTMLDivElement>(null);
  const [nh, setNh] = useState(NARROW_RECT.h);
  const nhRef = useRef(nh);
  nhRef.current = nh;
  useLayoutEffect(() => {
    const box = ringBox.current;
    if (!narrow || !box) return;
    const fit = () => setNh(Math.min(NARROW_MAX_H, Math.max(NARROW_RECT.h, box.clientHeight / stageRef.current.u)));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [narrow, u]);
  const [glReady, setGlReady] = useState(false);
  const [go, setGo] = useState(false);
  useEffect(() => {
    // start the words once the title face is in (so they never rise in a fallback face), or after FONT_WAIT_MS at most
    let done = false;
    const start = () => { if (!done) { done = true; setGo(true); } };
    const t = setTimeout(start, FONT_WAIT_MS);
    document.fonts.load('500 52px "Satoshi"').then(start, start);
    return () => { done = true; clearTimeout(t); };
  }, []);
  // small pieces fade and rise a few px; title lines rise out of a mask (docs/DESIGN_PRINCIPLES.md §3)
  const rise = (delay: number, y = 8, duration = 0.5) => ({ initial: { opacity: 0, y }, animate: go ? { opacity: 1, y: 0 } : { opacity: 0, y }, transition: { duration, delay, ease: SOFT } });
  const lineIn = (delay: number) => ({
    initial: { y: "135%" },                    // fully below the mask, ascenders included
    animate: go ? { y: "0%" } : { y: "135%" },
    transition: { duration: 0.7, delay, ease: SOFT },
  });
  const masked = (delay: number, node: React.ReactNode) => (
    <span className="lp-mask"><motion.span className="block" {...lineIn(delay)}>{node}</motion.span></span>
  );
  const [t1, t2] = titleLines();

  const cfg = useCallback((): RingCfg => {
    const root = sectionRef.current ?? document.body;    // the hero holds the type variables
    const cs = getComputedStyle(root);
    const s = stageRef.current;
    return {
      rect: s.narrow ? { x: CX_RING - s.w / s.u / 2, y: NARROW_RECT.y, w: s.w / s.u, h: nhRef.current } : { x: -s.sx, y: -s.sy - L.scene, w: DW + s.sx * 2, h: DH + s.sy },
      u: s.u, wide: !s.narrow, sx: s.narrow ? 0 : s.sx,
      bg: cs.getPropertyValue("--lp-bg").trim() || "#eae6de",
      dark: false,                                       // the hero is always light (no theme switch)
      font: cs.getPropertyValue("--lp-font-text").trim() || cs.fontFamily || "system-ui, sans-serif",
      mono: cs.getPropertyValue("--lp-font-card").trim() || "ui-monospace, monospace",
      tw: Number(cs.getPropertyValue("--lp-card-weight").trim()) || 400,
    };
  }, []);

  useEffect(() => {
    let dead = false;
    setGlReady(false);
    (async () => {
      try {
        if (!glCanvas.current) return;
        // the card faces are painted once into textures, so their faces must be loaded first; the 3D code and the
        // portrait load at the same time instead of one after the other
        const c0 = cfg();
        const [m] = await Promise.all([
          import("./ring"),
          loadPortrait(),
          Promise.all([document.fonts.load(`${c0.tw} 12px ${c0.font}`), document.fonts.load(`400 12px ${c0.mono}`)]).catch(() => {}),
        ]);
        if (dead || !glCanvas.current) return;
        const c = await m.createRing(glCanvas.current, cfg(), PORTRAIT_URL);
        if (dead) { c.dispose(); return; }
        ctl.current = c;
        setGlReady(true);
      } catch (e) {
        console.warn("3D ring unavailable", e);
      }
    })();
    return () => { dead = true; ctl.current?.dispose(); ctl.current = null; };
  }, [narrow, cfg]);

  useEffect(() => {
    // a frame later, so a theme or font change has reached the page before the scene repaints; card faces
    // are painted into textures, so their fonts must be loaded first
    let dead = false;
    const id = requestAnimationFrame(async () => {
      const c = cfg();
      await Promise.all([document.fonts.load(`${c.tw} 12px ${c.font}`), document.fonts.load(`400 12px ${c.mono}`)]).catch(() => {});
      if (!dead) ctl.current?.configure(cfg());
    });
    return () => { dead = true; cancelAnimationFrame(id); };
  }, [u, sx, sy, nh, glReady, cfg]);

  // grab the ring with the cursor (or a finger) and spin it; let go and it keeps going, then settles
  const drag = useRef<{ x: number; t: number; v: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const spin = {
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, t: performance.now(), v: 0 };
      ctl.current?.grab();
      setGrabbing(true);
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d) return;
      const now = performance.now();
      const dx = (e.clientX - d.x) / stageRef.current.u;
      ctl.current?.drag(dx);
      d.v = dx / Math.max(8, now - d.t);
      d.x = e.clientX;
      d.t = now;
    },
    onPointerUp: () => { ctl.current?.drop(drag.current?.v ?? 0); drag.current = null; setGrabbing(false); },
    onPointerCancel: () => { ctl.current?.drop(0); drag.current = null; setGrabbing(false); },
  };
  const grabStyle: React.CSSProperties = { cursor: grabbing ? "grabbing" : "grab", touchAction: "pan-y" };

  const canvasEl = (
    <motion.canvas
      key={narrow ? "n" : "w"}
      ref={glCanvas}
      aria-hidden="true"
      className="pointer-events-none"
      style={{ ...(narrow ? { position: "absolute", inset: 0, width: "100%", height: "100%" } : { left: 0, top: 0, width: FW, height: FH }), ...footFade(narrow) }}
      initial={{ opacity: 0, scale: 1.02 }}
      animate={glReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.9, ease: SOFT }}
    />
  );

  const buttons = (
    <>
      <PrimaryButton>{COPY.primary} <ArrowRight size={13} /></PrimaryButton>
      <Link href="/demo" className="lp-btn lp-btn-ghost">
        <span className="grid place-items-center rounded-full" style={{ width: 17, height: 17, background: "var(--lp-btn)", color: "var(--lp-btn-ink)" }}><Play size={7} fill="currentColor" /></span>
        {COPY.secondary}
      </Link>
    </>
  );

  /* ------------------------------ phones ------------------------------ */
  if (narrow) {
    return (
      <MotionConfig reducedMotion="user">
      <section ref={sectionRef} className="lp-hero" style={{ height: "auto", minHeight: "100svh", display: "flex", flexDirection: "column", "--lp-foot": "70px" } as React.CSSProperties}>
        <motion.header className="flex items-center justify-between" style={{ height: BAR, paddingInline: 20 }} {...rise(T.nav, 0)}>
          <span className="lp-logo">{COPY.brand}<sup>°</sup></span>
          <div className="flex items-center gap-2"><NavMenu size={40} /><PrimaryButton small>{COPY.navCta} <ArrowUpRight size={12} /></PrimaryButton></div>
        </motion.header>
        <div className="px-6 text-center" style={{ paddingTop: 24 }}>
          <h1 className="lp-serif" style={{ fontSize: "clamp(28px, 8.4vw, 38px)", lineHeight: 1.08, textWrap: "balance" }}>
            {masked(T.h1, t1)}
            {masked(T.h2, t2)}
          </h1>
          <motion.div className="flex justify-center gap-3" style={{ marginTop: 28 }} {...rise(T.cta, 6, 0.4)}>{buttons}</motion.div>
        </div>
        <div ref={ringBox} className="relative w-full" style={{ flex: 1, marginTop: 16, minHeight: NARROW_RECT.h * u }}>{canvasEl}<div aria-hidden="true" className="absolute inset-0" style={grabStyle} {...spin} /></div>
      </section>
      </MotionConfig>
    );
  }

  /* ------------------------------ desktop ------------------------------ */
  // C() centres a piece, B() keeps it in place above the bottom. Outer pieces sit on one EDGE margin.
  const C = (x: number) => x + sx;
  const B = (y: number) => y + sy;
  const lift = Math.min(sy * 0.45, 72);        // on tall screens the words move up a little toward the bar
  const arrowScale = Math.min(0.62, Math.max(0.5, (168 + sx) / 380)); // small and quiet (owner): they point at the ring, not reach it
  // vertical rhythm: title -> subtitle -> buttons, notes level with the buttons
  const yTitle = L.title;
  const yCta = yTitle + TITLE.lead * 2 + L.cta;
  const yNote = yCta + BTN_H / 2 - 24;         // two 24px lines, centred on the button row
  const yArrow = yNote + 48 + 12;
  const yCorner = DH - EDGE - 42;              // two 21px lines, the same 72px from the bottom as from the sides
  return (
    <MotionConfig reducedMotion="user">
    <section
      ref={sectionRef}
      className="lp-hero"
      style={{ "--lp-foot": `${170 * u}px` } as React.CSSProperties}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;            // parallax only for a real cursor
        const r = e.currentTarget.getBoundingClientRect();
        ctl.current?.pointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      }}
      onPointerLeave={() => ctl.current?.pointer(0, 0)}
    >
      <div className="lp-canvas" style={{ width: FW, height: FH, left: "50%", top: "100%", transform: `scale(${u}) translate(-50%, -100%)` }}>
        {canvasEl}

        {/* slim top bar: logo on the left edge, menu + Start free on the right edge */}
        <motion.div className="absolute flex items-center" style={{ left: EDGE, top: 0, height: BAR }} {...rise(T.nav, 0)}>
          <span className="lp-logo">{COPY.brand}<sup>°</sup></span>
        </motion.div>
        <motion.div className="absolute flex items-center gap-2" style={{ right: EDGE, top: 0, height: BAR }} {...rise(T.nav, 0)}>
          <NavMenu />
          <PrimaryButton small>{COPY.navCta} <ArrowUpRight size={11} /></PrimaryButton>
        </motion.div>

        {/* headline: two lines, each rising out of its own mask */}
        <h1 className="lp-serif absolute text-center" style={{ left: C(0), width: DW, top: B(yTitle) - lift, fontSize: TITLE.size, lineHeight: `${TITLE.lead}px` }}>
          {masked(T.h1, t1)}
          {masked(T.h2, t2)}
        </h1>
        <motion.div className="absolute flex items-center justify-center" style={{ left: C(0), width: DW, top: B(yCta) - lift, gap: 12 }} {...rise(T.cta, 6, 0.4)}>{buttons}</motion.div>

        {/* drag the ring */}
        <div aria-hidden="true" className="absolute" style={{ left: C(250), top: B(yCta + BTN_H + 24) - lift, width: 632, bottom: 0, ...grabStyle }} {...spin} />

        {/* the pen: mounted only once the sequence starts, so its delays count from the same moment */}
        {go && (
          <>
            {/* side notes, mirrored, level with the buttons; each with a looped pen arrow into the ring */}
            <div className="absolute pointer-events-none lp-tilt" style={{ left: EDGE, top: B(yNote) - lift }}><HandNote notes={COPY.leftNotes} delay={T.noteL} /></div>
            <div className="absolute pointer-events-none lp-tilt" style={{ right: EDGE, top: B(yNote) - lift }}><HandNote notes={COPY.rightNotes} delay={T.noteR} /></div>
            <LoopArrow x={EDGE + 20} y={B(yArrow) - lift} scale={arrowScale} delay={T.noteL + T.arrow} />
            <LoopArrow x={FW - EDGE - 20} y={B(yArrow) - lift} scale={arrowScale} flip delay={T.noteR + T.arrow} />

            {/* bottom corners: same pen, smaller, 72px from the bottom like from the sides */}
            <div className="absolute pointer-events-none lp-tilt" style={{ left: EDGE, top: B(yCorner) }}><HandNote notes={[COPY.proof]} delay={T.cornerL} small underline /></div>
            <div className="absolute pointer-events-none text-right lp-tilt" style={{ right: EDGE, top: B(yCorner) }}><HandNote notes={[COPY.tag]} delay={T.cornerR} small underline /></div>
          </>
        )}
      </div>
    </section>
    </MotionConfig>
  );
}
