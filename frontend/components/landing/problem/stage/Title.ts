// The journey's title, uncovered by the opening disc (owner, Dec 4: the stone the ring opens into was blank; fill it with giant type, and
// do not animate the text). `holder` is a zero-height sticky layer after the scene; it holds the journey's own Header markup at the
// journey's own size and place (journey/JourneyHeader.tsx, the 1280 x 720 design space scaled to fit), so when the journey's stage
// sticks and shows its copy the two are the same pixels. Nothing fades: the words are dark, the page behind the disc is
// dark, so they cannot be seen until the disc is under them, and the disc itself is the whole reveal. The only motion is a slight sideways drift of the two lines on scroll (line 1 right, line 2 left).
import { HDR_TOP, driftTitle } from "../../journey/JourneyHeader";

const W = 1280, H = 720; // the journey's design space

export function createTitle(holder: HTMLElement, scene: HTMLElement) {
  const clip = holder.firstElementChild as HTMLElement;   // a full-screen box that is clipped to the disc
  const box = clip.firstElementChild as HTMLElement;
  const hdr = box.querySelector<HTMLElement>(".jn-hdr")!;
  hdr.style.top = `${HDR_TOP}px`;
  let shown = false;

  const measure = () => {
    const vw = scene.clientWidth, vh = scene.clientHeight;
    if (!vw || !vh) return;
    const sc = Math.min(vw / W, vh / H);
    box.style.transform = `translate(${((vw - W * sc) / 2).toFixed(2)}px, ${((vh - H * sc) / 2).toFixed(2)}px) scale(${sc})`;
  };
  const ro = new ResizeObserver(measure);
  ro.observe(scene);

  /** x: the exit clock (0 at the ring's first opening, 1 at full stone); disc: from createExit().geo(); on: whether the title should be on screen at all.
   *  The title is clipped to the disc (a hair inside its edge), so no dark letter ever shows over the dark page. */
  const update = (x: number, disc: { cx: number; cy: number; r: number; rmax: number }, on: boolean) => {
    const show = on && x > 0.02;
    if (show !== shown) { shown = show; clip.style.visibility = show ? "visible" : "hidden"; }
    if (!shown) return;
    driftTitle(hdr, 0.5 * x); // the first half of the title's drift rides the disc opening; the journey's own copy carries on from 0.5 (journey/timeline.ts)
    clip.style.clipPath = disc.r >= disc.rmax - 1 ? "none" : `circle(${Math.max(0, disc.r - 1).toFixed(1)}px at ${disc.cx.toFixed(1)}px ${disc.cy.toFixed(1)}px)`;
  };

  return { update, measure, dispose: () => ro.disconnect() };
}
