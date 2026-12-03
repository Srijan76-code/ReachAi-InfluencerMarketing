// Small pieces of the statement and problem and fix section. All colours are landing tokens (--lp-*).
import { HEADLINE } from "./content";

export function Label({ children = "Problem & solution" }: { children?: string }) {
  return (
    <p className="text-[12px] font-medium uppercase leading-[1.3] tracking-[0.08em] text-[var(--lp-ink-sub)]">{children}</p>
  );
}

export function Title({ id, className = "" }: { id?: string; className?: string }) {
  return (
    <h2
      id={id}
      className={`text-[clamp(34px,4.4vw,56px)] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--lp-ink)] ${className}`}
    >
      {HEADLINE[0]}
      <br />
      {HEADLINE[1]}
    </h2>
  );
}
