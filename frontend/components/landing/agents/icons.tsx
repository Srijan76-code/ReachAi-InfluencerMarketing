// The little tick that draws itself at the end of a finished row (pathLength 1, so a dash offset of 1 is hidden).
export const Tick = () => (
  <svg className="tk" viewBox="0 0 14 14" aria-hidden>
    <path data-tk pathLength={1} d="m2.5 7.4 3 3 6-6.4" style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
  </svg>
);
