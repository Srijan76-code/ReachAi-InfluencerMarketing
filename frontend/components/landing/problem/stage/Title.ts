// The journey's title, lit inside the opening disc (owner, Dec 4: the stone the ring opens into was blank; the title belongs there).
// `holder` is a zero-height sticky layer after the scene; it holds the journey's own Header markup at the journey's own size and place
// (journey/JourneyHeader.tsx, the 1280 x 720 design space scaled to fit), so when the journey's stage sticks and shows its copy the
// two are the same pixels. Every word comes up in its turn, in reading order, and moves up a little (no half-lit ghost: a word is
// either not there yet or in). The words start when the disc first touches the title (geometry, from the disc's own centre and
// radius) and the last is in shortly after the disc fills the screen, while the scene is still scrolling away. A pure function of its inputs: x (the
// exit clock, 0 at the ring's first opening, 1 at full stone, and on past 1), and whether it should be on screen at all.
import { HDR_TOP } from "../../journey/JourneyHeader";
import { clamp01, smooth } from "../scene";

const W = 1280, H = 720;       // the journey's design space
const RISE = 16;               // design px a word travels up while it lights
const LEN = 0.4;               // each word's share of the reveal

type Box = { l: number; t: number; r: number; b: number };

export function createTitle(holder: HTMLElement, scene: HTMLElement) {
  const box = holder.firstElementChild as HTMLElement;
  const hdr = box.querySelector<HTMLElement>(".jn-hdr")!;
  hdr.style.top = `${HDR_TOP}px`;
  const parts = Array.from(box.querySelectorAll<HTMLElement>("[data-tp]"));
  let boxes: Box[] = [];
  let shown = false;

  const measure = () => {
    const vw = scene.clientWidth, vh = scene.clientHeight;
    if (!vw || !vh) return;
    const sc = Math.min(vw / W, vh / H);
    const ox = (vw - W * sc) / 2, oy = (vh - H * sc) / 2;
    box.style.transform = `translate(${ox.toFixed(2)}px, ${oy.toFixed(2)}px) scale(${sc})`;
    // where each part sits in the scene's pixels, measured with the words at rest
    const was = parts.map((p) => p.style.transform);
    parts.forEach((p) => { p.style.transform = "none"; });
    const br = box.getBoundingClientRect();
    boxes = parts.map((p) => {
      const r = p.getBoundingClientRect();
      return { l: ox + r.left - br.left, t: oy + r.top - br.top, r: ox + r.right - br.left, b: oy + r.bottom - br.top };
    });
    parts.forEach((p, i) => { p.style.transform = was[i]; });
  };
  const ro = new ResizeObserver(measure);
  ro.observe(scene);

  /** how far the title's nearest point is from the disc's centre: the disc touches the title when its radius gets here */
  const touch = (cx: number, cy: number) => {
    const l = Math.min(...boxes.map((q) => q.l)), r = Math.max(...boxes.map((q) => q.r));
    const t = Math.min(...boxes.map((q) => q.t)), b = Math.max(...boxes.map((q) => q.b));
    return Math.hypot(Math.max(l - cx, 0, cx - r), Math.max(t - cy, 0, cy - b));
  };

  /** x: the exit clock (unclamped); xEnd: where on it the last word is in; disc: from createExit().geo(); on: whether the title should show */
  const update = (x: number, xEnd: number, disc: { cx: number; cy: number; rmax: number }, on: boolean) => {
    const show = on && x > 0.02 && boxes.length > 0;
    if (show !== shown) { shown = show; box.style.visibility = show ? "visible" : "hidden"; }
    if (!shown) return;
    // the clock at which the disc first touches the title (the exit's ease is e = ((x - 0.06) / 0.94) ^ 1.65). The words are dark on
    // the dark page, so they cannot be seen before the disc is under them: the disc itself uncovers them.
    const e = Math.min(1, touch(disc.cx, disc.cy) / Math.max(1, disc.rmax));
    const x0 = 0.06 + 0.94 * Math.pow(e, 1 / 1.65);
    const q = clamp01((x - x0) / Math.max(0.05, xEnd - x0));
    const step = (1 - LEN) / (parts.length - 1);
    parts.forEach((p, i) => {
      const k = smooth(i * step, i * step + LEN, q);
      p.style.opacity = k.toFixed(3);
      p.style.transform = k >= 1 ? "none" : `translate3d(0, ${(RISE * (1 - k)).toFixed(2)}px, 0)`;
    });
  };

  return { update, measure, dispose: () => ro.disconnect() };
}
