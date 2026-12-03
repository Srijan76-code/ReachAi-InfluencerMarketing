// The product, drawn small: one mini interface per beat. Static markup only (the section moves the wrappers).
// All colours are landing tokens (--lp-*). All names and numbers are examples (see content.ts).
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { BRIEF, EMAIL, FIND, PAY, PRICE, THREAD, TRACK, VERDICT, type BeatKey } from "./content";

const Card = ({ children }: { children: ReactNode }) => (
  <div className="w-full max-w-[360px] rounded-[14px] border border-[var(--lp-line)] bg-[var(--lp-paper)] p-4 text-left text-[12.5px] leading-[1.35] text-[var(--lp-ink)] shadow-[var(--lp-shadow)]">
    {children}
  </div>
);

const Head = ({ title, right }: { title: string; right: ReactNode }) => (
  <div className="mb-3 flex items-center justify-between gap-3">
    <b className="text-[13px] font-medium">{title}</b>
    {right}
  </div>
);

const Meta = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <span className={`text-[11px] text-[var(--lp-ink-sub)] ${className}`}>{children}</span>
);

type Tone = "plain" | "good" | "warn" | "bad";
const TONE: Record<Tone, string> = {
  plain: "bg-[color-mix(in_srgb,var(--lp-ink)_6%,transparent)] text-[var(--lp-ink)]",
  good: "bg-[color-mix(in_srgb,var(--lp-good)_14%,transparent)] text-[var(--lp-good)]",
  warn: "bg-[color-mix(in_srgb,var(--lp-warn)_16%,transparent)] text-[var(--lp-warn)]",
  bad: "bg-[color-mix(in_srgb,var(--lp-bad)_14%,transparent)] text-[var(--lp-bad)]",
};
const Pill = ({ tone = "plain", check, children }: { tone?: Tone; check?: boolean; children: ReactNode }) => (
  <span className={`inline-flex h-[22px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-[9px] text-[11px] font-medium ${TONE[tone]}`}>
    {check && (
      <span className="grid size-4 place-items-center rounded-full bg-[var(--lp-good)]">
        <Check className="size-2.5 text-white" strokeWidth={3} aria-hidden />
      </span>
    )}
    {children}
  </span>
);

const Avatar = ({ children }: { children: string }) => (
  <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--lp-ink)_8%,transparent)] text-[11px] font-medium">{children}</span>
);

const Button = ({ ghost, children }: { ghost?: boolean; children: ReactNode }) => (
  <span
    className={`inline-flex h-[30px] items-center justify-center whitespace-nowrap rounded-full px-3.5 text-[12px] font-medium ${
      ghost ? "border border-[var(--lp-line-strong)] text-[var(--lp-ink)]" : "bg-[var(--lp-btn)] text-[var(--lp-btn-ink)]"
    }`}
  >
    {children}
  </span>
);

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex items-center gap-2.5 border-t border-[var(--lp-line)] py-2.5 first:border-t-0">{children}</div>
);

function BriefCard() {
  return (
    <Card>
      <Head title={BRIEF.title} right={<Pill tone="good" check>{BRIEF.read}</Pill>} />
      {BRIEF.fields.map((f) => (
        <div key={f.hint} className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-[var(--lp-line-strong)] px-[11px] py-[9px]">
          <span>{f.value}</span>
          <Meta>{f.hint}</Meta>
        </div>
      ))}
      <div className="mb-2 flex items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--lp-line-strong)] px-[11px] py-[9px] text-[var(--lp-ink-sub)]">
        <span>{BRIEF.needs.value}</span>
        <Pill tone="warn">{BRIEF.needs.chip}</Pill>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <Meta>{BRIEF.free}</Meta>
        <Button>{BRIEF.button}</Button>
      </div>
    </Card>
  );
}

function FindCard() {
  return (
    <Card>
      <Head title={FIND.title} right={<Meta>{FIND.meta}</Meta>} />
      {FIND.rows.map((r) => (
        <Row key={r.name}>
          <Avatar>{r.initials}</Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium">{r.name}</div>
            <div className="truncate text-[11px] text-[var(--lp-ink-sub)]">{r.why}</div>
          </div>
          <div className="text-right text-[15px] font-medium leading-none tabular-nums">
            {r.score}
            <small className="mt-[3px] block text-[10px] font-medium text-[var(--lp-good)]">{FIND.label}</small>
          </div>
        </Row>
      ))}
    </Card>
  );
}

function PriceCard() {
  return (
    <Card>
      <Head title={PRICE.name} right={<Meta>{PRICE.views}</Meta>} />
      <Meta>{PRICE.caption}</Meta>
      <div className="relative mb-2 mt-[26px] h-2 rounded-full bg-[color-mix(in_srgb,var(--lp-ink)_8%,transparent)]">
        <div className="absolute inset-y-0 rounded-full bg-[color-mix(in_srgb,var(--lp-good)_55%,transparent)]" style={{ left: "30%", width: "42%" }} />
        <div className="absolute -top-[7px] h-[22px] w-0.5 rounded-sm bg-[var(--lp-ink)]" style={{ left: "51%" }} />
        <span className="absolute -top-6 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium" style={{ left: "51%" }}>{PRICE.mid}</span>
      </div>
      <div className="flex justify-between"><Meta>{PRICE.low}</Meta><Meta>{PRICE.high}</Meta></div>
      <div className="mt-3.5 flex flex-wrap gap-1.5">{PRICE.chips.map((c) => <Pill key={c}>{c}</Pill>)}</div>
    </Card>
  );
}

function EmailCard() {
  const line = "flex gap-2 border-t border-[var(--lp-line)] py-[7px] text-[12px] first:border-t-0";
  return (
    <Card>
      <Head title={EMAIL.title} right={<Pill tone="good" check>{EMAIL.passed}</Pill>} />
      <div className={line}><span className="w-[46px] shrink-0 text-[var(--lp-ink-sub)]">To</span><span>{EMAIL.to}</span></div>
      <div className={line}><span className="w-[46px] shrink-0 text-[var(--lp-ink-sub)]">Subject</span><span>{EMAIL.subject}</span></div>
      <p className="mt-2.5 text-[12.5px] leading-[1.5]">{EMAIL.body}</p>
      <div className="mt-3 flex items-center justify-between"><Meta>{EMAIL.from}</Meta><Button ghost>{EMAIL.edit}</Button></div>
    </Card>
  );
}

function ThreadCard() {
  return (
    <Card>
      <Head title={THREAD.name} right={<Pill tone="warn">{THREAD.cap}</Pill>} />
      {THREAD.messages.map((m) => (
        <div
          key={m.text}
          className={`mb-2 max-w-[86%] rounded-xl px-3 py-[9px] leading-[1.4] ${
            m.who === "agent" ? "ml-auto bg-[var(--lp-btn)] text-[var(--lp-btn-ink)]" : "bg-[color-mix(in_srgb,var(--lp-ink)_6%,transparent)]"
          }`}
        >
          {m.text}
          <small className="mt-[5px] block text-[10.5px] opacity-70">{m.by}</small>
        </div>
      ))}
      <div className="mt-2.5 flex items-center justify-between"><Meta>{THREAD.note}</Meta><Button>{THREAD.button}</Button></div>
    </Card>
  );
}

function TrackCard() {
  return (
    <Card>
      <Head title={TRACK.channel} right={<Meta>{TRACK.live}</Meta>} />
      <div className="relative mb-2.5 h-[76px] rounded-[9px] bg-gradient-to-br from-[color-mix(in_srgb,var(--lp-ink)_14%,transparent)] to-[color-mix(in_srgb,var(--lp-ink)_5%,transparent)]">
        <span className="absolute left-1/2 top-1/2 grid size-[26px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--lp-paper)]">
          <span className="ml-0.5 block border-y-[6px] border-l-[9px] border-y-transparent border-l-[var(--lp-ink)]" />
        </span>
      </div>
      <div className="my-3 grid grid-cols-3 gap-2">
        {TRACK.stats.map((s) => (
          <div key={s.label} className="rounded-[10px] bg-[color-mix(in_srgb,var(--lp-ink)_5%,transparent)] p-2.5">
            <b className="block text-[19px] font-medium leading-[1.1] tracking-[-0.02em] tabular-nums">{s.value}</b>
            <span className="text-[10.5px] text-[var(--lp-ink-sub)]">{s.label}</span>
          </div>
        ))}
      </div>
      <svg className="block h-[46px] w-full" viewBox="0 0 320 46" preserveAspectRatio="none" aria-hidden>
        <path d="M0 40 C40 38 70 34 100 30 S160 20 200 14 S280 6 320 4" fill="none" stroke="var(--lp-ink)" strokeWidth="1.6" />
      </svg>
      <div className="mt-1.5 flex items-center justify-between"><Pill tone="warn">{TRACK.chip}</Pill><Meta>{TRACK.cost}</Meta></div>
    </Card>
  );
}

function PayCard() {
  return (
    <Card>
      <Head title={PAY.title} right={<Meta>{PAY.meta}</Meta>} />
      {PAY.rows.map((r) => (
        <Row key={r.name}>
          <Avatar>{r.initials}</Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium">{r.name}</div>
            <div className="truncate text-[11px] text-[var(--lp-ink-sub)]">{r.detail}</div>
          </div>
          {r.paid ? <Pill tone="good" check>{r.paid}</Pill> : <Button>{r.action}</Button>}
        </Row>
      ))}
    </Card>
  );
}

function VerdictCard() {
  return (
    <Card>
      <Head title={VERDICT.title} right={<Meta>{VERDICT.meta}</Meta>} />
      {VERDICT.rows.map((r) => (
        <Row key={r.name}>
          <Avatar>{r.initials}</Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium">{r.name}</div>
            <Meta>{r.sub}</Meta>
          </div>
          <span className="text-[11.5px] tabular-nums text-[var(--lp-ink-sub)]">{r.cost}</span>
          <Pill tone={r.good ? "good" : "bad"}>{r.verdict}</Pill>
        </Row>
      ))}
    </Card>
  );
}

const CARDS: Record<BeatKey, () => ReactNode> = {
  brief: BriefCard,
  find: FindCard,
  price: PriceCard,
  reach: EmailCard,
  agree: ThreadCard,
  track: TrackCard,
  pay: PayCard,
  rebook: VerdictCard,
};

export function BeatCard({ beat }: { beat: BeatKey }) {
  const C = CARDS[beat];
  return <C />;
}
