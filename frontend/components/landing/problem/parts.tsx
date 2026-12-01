// Small pieces shared by the three problem and solution directions. All colours are landing tokens (--lp-*).
import type { Pair } from "./content";
import { HEADLINE } from "./content";

export function Label({ children = "Problem & solution" }: { children?: string }) {
  return (
    <p className="text-[11px] font-medium uppercase leading-[1.3] tracking-[0.08em] text-[var(--lp-ink-sub)]">{children}</p>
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

// A small example of the app doing the fix.
export function Proof({ pair, className = "" }: { pair: Pair; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-[var(--lp-line)] bg-[var(--lp-paper)] p-4 shadow-[var(--lp-shadow)] ${className}`}
    >
      <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--lp-ink-sub)]">Example</p>
      <p className="text-[15px] font-medium text-[var(--lp-ink)]">{pair.proof.title}</p>
      {pair.proof.lines.map((l) => (
        <p key={l} className="mt-1 text-[13px] leading-[1.45] tracking-[0.01em] text-[var(--lp-ink-sub)]">
          {l}
        </p>
      ))}
    </div>
  );
}
