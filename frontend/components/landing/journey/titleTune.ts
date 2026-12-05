// The numbers that shape the giant title's motion (owner, Dec 5: "slightly faster, slightly more in the centre, and a slider for where they
// start, where they end and the speed"). JourneyTitle.tsx reads these every frame. The dev-only panel (TitleTuner.tsx) changes them live; once
// the owner has chosen, put the chosen values here as the defaults and delete the panel.
export const TITLE_TUNE = {
  start: 5.5,   // where the lines start: how far the visible word sits off centre, in % of the screen width (line 1's HOW IT to the right, line 2's WORKS to the left, the same for both)
  end: 0,       // where they end, the same way: 0 is both words centred, a positive number leaves them apart, a negative one makes them cross
  speed: 1.4,   // how fast the slide runs against the scroll: 1 is the earlier pace (320% of a screen of scrolling), 2 is twice as fast
};
export const TITLE_BASE_PIN = 320; // % of a screen of pinned scrolling at speed 1
export const TITLE_TUNE_EVENT = "jn-title-tune";
export const setTune = (key: keyof typeof TITLE_TUNE, v: number) => { TITLE_TUNE[key] = v; };
