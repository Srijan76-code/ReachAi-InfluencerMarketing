"use client";

// The full-screen photo slider of the "use it from your AI" section: a pinned WebGL canvas that grows from a rounded card to the
// full screen, swaps its photos through a glass bubble that opens from the centre as you scroll, and shrinks back to a card at the end.
// Taken from the Websual site (kapish9741/agency_portfolio, components/ui/lumina-interactive-list.jsx, "GlassCarousel") with the
// owner's permission. Kept as it is: the shader, the scroll phases (15% grow, slides, 15% shrink), the pin length, the text and the
// timeline. Changed: TypeScript; our slides, fonts and colours; the glass cursor says START and opens sign-up; a timeline click
// scrolls to that slide inside this section (the original scrolled from the top of the page); listeners and the render loop are
// cleaned up when the section unmounts.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useAuth, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis-ref";
import GlassSurface from "./GlassSurface";
import { AX, SLIDES } from "./content";
import "./carousel.css";

const vertexShader = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const fragmentShader = `
  uniform sampler2D uTexture1, uTexture2;
  uniform float uProgress;
  uniform vec2 uResolution, uTexture1Size, uTexture2Size;
  uniform float uGlobalIntensity, uSpeedMultiplier, uDistortionStrength;
  uniform float uGlassRefractionStrength, uGlassChromaticAberration, uGlassBubbleClarity, uGlassEdgeGlow, uGlassLiquidFlow;
  varying vec2 vUv;

  vec2 getCoverUV(vec2 uv, vec2 textureSize) {
    vec2 s = uResolution / textureSize;
    float scale = max(s.x, s.y);
    vec2 scaledSize = textureSize * scale;
    vec2 offset = (uResolution - scaledSize) * 0.5;
    return (uv * uResolution - offset) / scaledSize;
  }

  vec4 glassEffect(vec2 uv, float progress) {
    float time = progress * 5.0 * uSpeedMultiplier;
    vec2 uv1 = getCoverUV(uv, uTexture1Size); vec2 uv2 = getCoverUV(uv, uTexture2Size);
    float maxR = length(uResolution) * 0.85; float br = progress * maxR;
    vec2 p = uv * uResolution; vec2 c = uResolution * 0.5;
    float d = length(p - c); float nd = d / max(br, 0.001);
    float param = smoothstep(br + 3.0, br - 3.0, d);
    vec4 img;
    if (param > 0.0) {
      float ro = 0.08 * uGlassRefractionStrength * uDistortionStrength * uGlobalIntensity * pow(smoothstep(0.3 * uGlassBubbleClarity, 1.0, nd), 1.5);
      vec2 dir = (d > 0.0) ? (p - c) / d : vec2(0.0);
      vec2 distUV = uv2 - dir * ro;
      distUV += vec2(sin(time + nd * 10.0), cos(time * 0.8 + nd * 8.0)) * 0.015 * uGlassLiquidFlow * uSpeedMultiplier * nd * param;
      float ca = 0.02 * uGlassChromaticAberration * uGlobalIntensity * pow(smoothstep(0.3, 1.0, nd), 1.2);
      img = vec4(texture2D(uTexture2, distUV + dir * ca * 1.2).r, texture2D(uTexture2, distUV + dir * ca * 0.2).g, texture2D(uTexture2, distUV - dir * ca * 0.8).b, 1.0);
      if (uGlassEdgeGlow > 0.0) {
        float rim = smoothstep(0.95, 1.0, nd) * (1.0 - smoothstep(1.0, 1.01, nd));
        float band = smoothstep(0.7, 1.0, nd) * (1.0 - smoothstep(0.99, 1.01, nd));
        img.rgb += rim * 0.08 * uGlassEdgeGlow * uGlobalIntensity + band * band * 0.05 * uGlassEdgeGlow * uGlobalIntensity;
      }
    } else { img = texture2D(uTexture2, uv2); }
    vec4 oldImg = texture2D(uTexture1, uv1);
    if (progress > 0.95) img = mix(img, texture2D(uTexture2, uv2), (progress - 0.95) / 0.05);
    return mix(oldImg, img, param);
  }

  void main() { gl_FragColor = glassEffect(vUv, uProgress); }
`;

/** The glass bubble between slides. The original runs every setting at 1.0 on bright, colourful photos; our renders are mostly
 *  black, where that refraction barely shows, so the rim, the colour fringe and the bend are turned up (owner, Dec 21: "build the
 *  lens more clearly"). */
const GLASS = { refraction: 1.6, chromatic: 1.8, bubbleClarity: 1.0, edgeGlow: 4.0, liquidFlow: 1.3 };

/** share of the pin spent growing the card to full screen, and again shrinking it at the end */
const TRANSITION_PHASE = 0.15;
const SLIDES_PHASE = 1 - TRANSITION_PHASE * 2;
const SWAP_SHARE = 0.4; // share of each slide's scroll spent on the glass swap; the rest holds the picture still
const totalDistance = () => window.innerHeight * (SLIDES.length + 2);

type Tex = THREE.Texture & { userData: { size: THREE.Vector2 } };

export function GlassCarousel() {
  const wrapperRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  const [activeSegment, setActiveSegment] = useState(0);
  const [segmentProgress, setSegmentProgress] = useState(0);

  const { isSignedIn } = useAuth();
  const clerk = useClerk();
  const router = useRouter();
  const handleCanvasClick = () => {
    if (isSignedIn) router.push("/campaign");
    else clerk.openSignUp();
  };

  useLayoutEffect(() => {
    let shaderMaterial: THREE.ShaderMaterial | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let raf = 0;
    const slideTextures: Tex[] = [];
    let currentSegment = -1;

    const onMove = (e: MouseEvent) => {
      if (cursorRef.current) gsap.to(cursorRef.current, { x: e.clientX, y: e.clientY, duration: 1.2, ease: "power3.out", overwrite: "auto" });
    };
    const ctx = gsap.context(() => {
      if (cursorRef.current) gsap.set(cursorRef.current, { xPercent: -50, yPercent: -50, x: window.innerWidth / 2, y: window.innerHeight / 2, scale: 0 });
      window.addEventListener("mousemove", onMove);
    }, wrapperRef);

    const loadImageTexture = (src: string) =>
      new Promise<Tex>((resolve, reject) => {
        new THREE.TextureLoader().load(src, (t) => {
          t.minFilter = t.magFilter = THREE.LinearFilter;
          const img = t.image as HTMLImageElement;
          t.userData = { size: new THREE.Vector2(img.width, img.height) };
          resolve(t as Tex);
        }, undefined, reject);
      });

    const initRenderer = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      shaderMaterial = new THREE.ShaderMaterial({
        uniforms: {
          uTexture1: { value: null }, uTexture2: { value: null }, uProgress: { value: 0 },
          uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
          uTexture1Size: { value: new THREE.Vector2(1, 1) }, uTexture2Size: { value: new THREE.Vector2(1, 1) },
          uGlobalIntensity: { value: 1.0 }, uSpeedMultiplier: { value: 1.0 }, uDistortionStrength: { value: 1.0 },
          uGlassRefractionStrength: { value: GLASS.refraction }, uGlassChromaticAberration: { value: GLASS.chromatic },
          uGlassBubbleClarity: { value: GLASS.bubbleClarity }, uGlassEdgeGlow: { value: GLASS.edgeGlow }, uGlassLiquidFlow: { value: GLASS.liquidFlow },
        },
        vertexShader, fragmentShader,
      });
      scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), shaderMaterial));

      for (const s of SLIDES) {
        try { slideTextures.push(await loadImageTexture(s.media)); } catch { console.warn("Failed texture", s.media); }
      }
      if (slideTextures.length >= 2) {
        const u = shaderMaterial.uniforms;
        u.uTexture1.value = slideTextures[0]; u.uTexture2.value = slideTextures[1];
        u.uTexture1Size.value = slideTextures[0].userData.size; u.uTexture2Size.value = slideTextures[1].userData.size;
        containerRef.current?.classList.add("loaded");
      }
      const render = () => { if (renderer) { renderer.render(scene, camera); raf = requestAnimationFrame(render); } };
      render();
    };

    const initScrollTrigger = () => {
      ctx.add(() => {
        ScrollTrigger.refresh();
        const updateLogic = (self: ScrollTrigger) => {
          if (!shaderMaterial || !containerRef.current) return;
          const p = self.progress;
          let webglProgress = 0, scale = 0.85, borderRadius = 40;
          if (p < TRANSITION_PHASE) {                       // grow from a card to the full screen
            const l = p / TRANSITION_PHASE;
            scale = 0.85 + 0.15 * l; borderRadius = 40 * (1 - l); webglProgress = 0;
          } else if (p > 1 - TRANSITION_PHASE) {            // shrink back to a card
            const l = (p - (1 - TRANSITION_PHASE)) / TRANSITION_PHASE;
            scale = 1 - 0.15 * l; borderRadius = 40 * l; webglProgress = 1;
          } else {                                          // the slides
            scale = 1; borderRadius = 0; webglProgress = (p - TRANSITION_PHASE) / SLIDES_PHASE;
          }
          containerRef.current.style.transform = `scale(${scale})`;
          containerRef.current.style.borderRadius = `${borderRadius}px`;

          const total = SLIDES.length;
          const raw = webglProgress * total;
          const segmentIndex = Math.min(total - 1, Math.floor(raw));
          let localProgress = raw - segmentIndex;
          if (webglProgress >= 1) localProgress = 1;
          if (webglProgress <= 0) localProgress = 0;

          if (currentSegment !== segmentIndex) {
            const t1 = segmentIndex === 0 ? slideTextures[0] : slideTextures[segmentIndex - 1];
            const t2 = slideTextures[segmentIndex];
            if (t1 && t2) {
              const u = shaderMaterial.uniforms;
              u.uTexture1.value = t1; u.uTexture2.value = t2;
              u.uTexture1Size.value = t1.userData.size; u.uTexture2Size.value = t2.userData.size;
            }
            currentSegment = segmentIndex;
          }
          // Uilora's rhythm: the glass passes quickly at the start of a slide, then the picture holds still to be looked at
          const swap = Math.min(1, localProgress / SWAP_SHARE);
          shaderMaterial.uniforms.uProgress.value = segmentIndex === 0 ? 0 : 1 - Math.pow(1 - swap, 3);
          setActiveSegment(segmentIndex);
          setSegmentProgress(localProgress);
        };

        const trigger = ScrollTrigger.create({
          trigger: wrapperRef.current,
          pin: true,
          start: "top top",
          end: () => `+=${totalDistance()}`,
          scrub: 0.1,
          invalidateOnRefresh: true,
          onUpdate: updateLogic,
        });
        triggerRef.current = trigger;
        updateLogic(trigger);
      });
    };

    let dead = false;
    initRenderer().then(() => { if (!dead) initScrollTrigger(); });

    const onResize = () => {
      if (!renderer || !shaderMaterial) return;
      renderer.setSize(window.innerWidth, window.innerHeight);
      shaderMaterial.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      renderer?.dispose(); renderer = null;
      slideTextures.forEach((t) => t.dispose());
      triggerRef.current = null;
      ctx.revert();
    };
  }, []);

  // Scrolls to the point where slide `index` has finished its swap and holds still.
  const handleTimelineClick = (index: number) => {
    const t = triggerRef.current;
    if (!t) return;
    const at = index === 0 ? 0.02 : Math.min(0.98, (index + SWAP_SHARE + 0.05) / SLIDES.length);
    const target = t.start + (TRANSITION_PHASE + at * SLIDES_PHASE) * (t.end - t.start);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { duration: 1.2 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };

  // Keys, as on Uilora, while the slider is pinned: Space or → for the next picture, ← for the previous one. At either end the
  // key does its normal job, so the page scrolls on.
  const activeRef = useRef(0);
  activeRef.current = activeSegment;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = triggerRef.current;
      if (!t?.isActive || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      const next = e.key === "ArrowRight" || (e.key === " " && !e.shiftKey);
      const prev = e.key === "ArrowLeft" || (e.key === " " && e.shiftKey);
      const to = activeRef.current + (next ? 1 : prev ? -1 : 0);
      if (to === activeRef.current || to < 0 || to >= SLIDES.length) return;
      e.preventDefault();
      handleTimelineClick(to);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const cursorScale = (s: number) => { if (cursorRef.current) gsap.to(cursorRef.current, { scale: s, duration: 0.3, ease: "power2.out" }); };

  return (
    <section className="gc-wrapper" ref={wrapperRef} aria-label={AX.label}>
      <div className="gc-container" ref={containerRef} onMouseEnter={() => cursorScale(1)} onMouseLeave={() => cursorScale(0)}>
        <canvas ref={canvasRef} className="gc-canvas" onClick={handleCanvasClick} aria-hidden />

        {/* Layout of the Uilora slider (owner, Dec 21): no title over the picture, the images tell the story. A small line top
            left, the slide number and the total at the two sides, and along the bottom one bar per slide with its line under it. */}
        <div className="gc-overlay">
          <p className="gc-hint">{AX.hint}</p>
          <p className="gc-num l">{String(activeSegment + 1).padStart(2, "0")}</p>
          <p className="gc-num r">{String(SLIDES.length).padStart(2, "0")}</p>
          <p className="sr-only" aria-live="polite">{`${SLIDES[activeSegment].title} ${SLIDES[activeSegment].text}`}</p>

          <div className="gc-timeline">
            {SLIDES.map((slide, i) => (
              <button key={slide.step} type="button" className={`gc-seg ${i === activeSegment ? "active-seg" : ""}`} onClick={() => handleTimelineClick(i)} aria-label={`${i + 1}. ${slide.title}`}>
                <span className="gc-track"><span className="gc-fill" style={{ width: i < activeSegment ? "100%" : i === activeSegment ? `${segmentProgress * 100}%` : "0%" }} /></span>
                <span className="gc-label">{slide.title.replace(/\.$/, "")}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={cursorRef} className="gc-cursor" aria-hidden>
        <GlassSurface width={180} height={180} borderRadius={100} displace={0.5} distortionScale={-260} redOffset={0} greenOffset={10}
          blueOffset={20} brightness={50} opacity={0.93} mixBlendMode="screen" className="gc-cursor-glass">
          <span className="gc-cursor-text">{AX.cursor}</span>
        </GlassSurface>
      </div>
    </section>
  );
}
