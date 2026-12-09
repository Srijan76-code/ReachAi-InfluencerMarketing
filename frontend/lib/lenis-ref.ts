// The page's Lenis instance, for scenes that scroll the page on a click (the step rail in AgentsStory).
// Set by SmoothScroll; null when smooth scrolling is off (reduced motion) or on app pages.
import type Lenis from "lenis";

let current: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { current = l; };
export const getLenis = () => current;
