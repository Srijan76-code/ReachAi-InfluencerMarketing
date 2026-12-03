// Landing page check: screenshots, an overlap audit and an optional video, from a real browser.
// Used for the frontend design audit in CLAUDE.md. Needs Playwright with Chromium (preinstalled in cloud sessions;
// on a Mac: `npm i -g playwright && npx playwright install chromium`).
//
//   cd frontend && npm run dev                       # in one terminal (port 3000)
//   NODE_PATH=$(npm root -g) node scripts/landing-check.cjs out/ [--video] [--query "?x=1"]
//
// What it does, at 1440×900 and 1280×720:
//   - opens the home page, hides local dev overlays (Next's indicator, Clerk's keyless notice)
//   - scrolls into the problem and fix scene with the mouse wheel, like a person (never jumps: the scene has no
//     snapping, but jumping skips the field's easing)
//   - every few steps: a screenshot, and the boxes of the title, the top-right marker, the dot field, the arc's
//     current number and name, printing "OVERLAP a×b" if any two touch
//   - with --video: also records the scene at 1280×800 to out/scene.webm (trim with ffmpeg if needed)
// WebGL (the hero's 3D ring) runs through SwiftShader in headless Chromium.
const { chromium } = require("playwright");

const out = process.argv[2] || "landing-check";
const video = process.argv.includes("--video");
const qi = process.argv.indexOf("--query");
const query = qi > 0 ? process.argv[qi + 1] : "";
const URL = `http://localhost:3000/${query}`;
require("fs").mkdirSync(out, { recursive: true });

const hideDevOverlays = async (p) => {
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await p.evaluate(() => {
    for (const el of document.querySelectorAll("body *")) {
      if (el.childElementCount < 40 && /Configure your application/.test(el.textContent || "") && getComputedStyle(el).position === "fixed") el.style.display = "none";
    }
  });
};
const toScene = (p) =>
  p.evaluate(() => {
    const s = document.querySelector("[data-scene]");
    const top = s.parentElement.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top + innerHeight * 1.2, behavior: "instant" });
  });

(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const errs = [];
  for (const [W, H] of [[1440, 900], [1280, 720]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(URL, { waitUntil: "networkidle" });
    await p.waitForTimeout(3500);
    await p.screenshot({ path: `${out}/${W}-hero.png` });
    await hideDevOverlays(p);
    await toScene(p);
    await p.waitForTimeout(1500);
    await p.mouse.move(200, 200);
    let n = 0;
    for (let i = 0; i < 64; i++) {
      await p.mouse.wheel(0, 70);
      await p.waitForTimeout(110);
      if (i % 8 !== 7) continue;
      await p.waitForTimeout(1300);
      const boxes = await p.evaluate(() => {
        const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); };
        const vis = (el) => +getComputedStyle(el).opacity > 0.05 && getComputedStyle(el).visibility !== "hidden";
        const heads = [...document.querySelectorAll("[data-scene] [data-head]")];
        return {
          title: r(heads[0]), topRight: r(heads[1]), field: r(document.querySelector("[data-field]")),
          name: r([...document.querySelectorAll("[data-name]")].find(vis)),
          num: r([...document.querySelectorAll("[data-num]")].find((e) => +getComputedStyle(e).opacity > 0.5)),
        };
      });
      const hit = (a, c) => a && c && a[0] < c[2] && c[0] < a[2] && a[1] < c[3] && c[1] < a[3];
      const keys = Object.keys(boxes);
      const bad = [];
      keys.forEach((a, i) => keys.slice(i + 1).forEach((c) => hit(boxes[a], boxes[c]) && bad.push(`${a}×${c}`)));
      console.log(`${W}x${H} #${n}`, bad.length ? `OVERLAP ${bad.join(", ")}` : "no overlap", JSON.stringify(boxes));
      await p.screenshot({ path: `${out}/${W}-${String(n++).padStart(2, "0")}.png` });
    }
    await p.close();
  }
  if (video) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: out, size: { width: 1280, height: 800 } } });
    const p = await ctx.newPage();
    await p.goto(URL, { waitUntil: "networkidle" });
    await p.waitForTimeout(4000);
    await hideDevOverlays(p);
    await toScene(p);
    await p.waitForTimeout(1500);
    await p.mouse.move(300, 300);
    for (let i = 0; i < 70; i++) { await p.mouse.wheel(0, 110); await p.waitForTimeout(260); }
    await p.waitForTimeout(1500);
    await ctx.close();
    console.log(`video saved in ${out}/ (starts with ~8 s of page load: trim with ffmpeg -ss)`);
  }
  console.log("page errors:", errs.length ? errs : "none");
  await b.close();
})();
