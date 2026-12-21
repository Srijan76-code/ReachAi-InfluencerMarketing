"use client";

// What sits inside the ring: for each pair, the words and a small picture of the product that goes from the problem to
// the fix as the visitor scrolls. Each picture is a small product window built from plain boxes, the owner's AI-generated
// portraits and the four platform marks, drawn in a 320×200 box and scaled to fit; only transform and opacity move.
//
// Every picture runs on one clock, `P` (0 → 1): the turn from problem to fix, then the fix itself, ending exactly when
// the dial around the ring has gone once round (owner, Dec 2026). So the fix is not one jump: it is a short sequence
// (a number fills, a line is drawn, a row moves, a switch flips) and the last step lands as the dial completes.
// Quiet micro animations run on the real clock (caret, shimmer, travelling dots) and react to the pointer (rows
// brighten, a price scrubber, logos rise, a send button presses). No tilt, no glow that follows the pointer, no pulsing.
//
// One spacing system for every picture, so they read as a family:
//   header 30px; content column x 16 → 304 (16px sides); 12px under the header; 12px at the bottom;
//   rows 38–40px tall with 8–10px between; flat dark surfaces, no gradients or glare; no card inside a card.
import { Check, Eye, Heart, Mail, MousePointerClick, Radar, Search, Tag, Trash2, UserPlus, Users, ChartNoAxesColumn } from "lucide-react";
import { PLATFORM_MARKS } from "@/lib/platformMarks";
import { PAIRS } from "../content";
import { clamp01, lerp, pairState, smooth } from "../scene";

const W = 320, H = 200;
const CX = 16, CW = 288;                    // the content column: x 16 → 304
const LABEL = "text-[11px] font-medium uppercase tracking-[0.08em]";
const TINY = "text-[9px] font-medium uppercase tracking-[0.08em]";
const ROW = "bg-white/[0.035] ring-1 ring-white/[0.06]";

function Frame({ title, icon, right, children }: { title: React.ReactNode; icon: React.ReactNode; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[26px] sq bg-[#0b0b0b] ring-1 ring-white/[0.09]">
      <div className="absolute inset-x-0 top-0 flex h-[30px] items-center justify-between border-b border-white/[0.06] px-4">
        <span className={`flex items-center gap-1.5 ${TINY} !tracking-[0.1em] text-[var(--lp-ink-sub)]`}>{icon}{title}</span>
        {right ?? <span className="size-1.5 rounded-full bg-[var(--lp-ink-3)]" />}
      </div>
      {children}
    </div>
  );
}

// The owner's AI-generated portraits, cropped to the head (public/landing/avatars). Nobody real.
const PEOPLE = [
  { name: "Noah Kim", handle: "@noahkim", src: "/landing/avatars/a1.png", subs: "952k", likes: "48k", fit: 18 },
  { name: "Leo Martin", handle: "@leomartin", src: "/landing/avatars/a2.png", subs: "820k", likes: "41k", fit: 31 },
  { name: "Maya Chen", handle: "@mayachen", src: "/landing/avatars/a4.png", subs: "340k", likes: "22k", fit: 92 },
];
const Face = ({ src, size, className = "" }: { src: string; size: number; className?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" loading="lazy" decoding="async" width={size} height={size} draggable={false} className={`rounded-full bg-[#2a2926] object-cover ring-1 ring-white/10 ${className}`} style={{ width: size, height: size, objectPosition: "50% 30%" }} />
);

// The post the emails and the trail are about: a still from the creator's reel. `cold-plunge.jpg` is the owner's
// AI image (prompt in docs/plans/portrait-prompts.md); until it exists the drawn placeholder shows through.
const POST_BG = "url(/landing/posts/cold-plunge.jpg), url(/landing/posts/cold-plunge.svg)";
function Thumb({ className = "", play = 1 }: { className?: string; play?: number }) {
  return (
    <span className={`relative grid place-items-center overflow-hidden bg-[#26343c] bg-cover ${className}`} style={{ backgroundImage: POST_BG, backgroundPosition: "50% 38%" }}>
      <span className="absolute inset-0 bg-black/10" />
      <span className="relative grid place-items-center rounded-full bg-black/35 backdrop-blur-[2px]" style={{ width: 16 * play, height: 16 * play }}>
        <span className="size-0 translate-x-px border-y-[3.5px] border-l-[6px] border-y-transparent border-l-white/95" />
      </span>
    </span>
  );
}

// ---------- 1 · Discover: three creators, re-ranked from vanity numbers to fit ----------

const FIT_C = 50.3;   // circumference of the fit ring (r = 8)
const SUBS_X = 150, FIT_X = 226;   // the two stat columns, from the row's left edge
const ROW_Y = (pos: number) => 52 + pos * 48;

function Creators() {
  return (
    <Frame
      title="Discover"
      icon={<Search className="size-3" strokeWidth={1.75} aria-hidden />}
      right={
        <span className={`relative inline-grid ${TINY} !text-[8.5px] text-[var(--lp-ink-sub)]`}>
          <span data-sort-a className="col-start-1 row-start-1 text-right">Sorted by subscribers ▾</span>
          <span data-sort-b className="col-start-1 row-start-1 text-right text-[var(--lp-ink)] opacity-0">Sorted by fit ▾</span>
        </span>
      }
    >
      {PEOPLE.map((p) => (
        <div key={p.name} data-r className={`absolute top-0 h-[40px] rounded-[16px] sq ${ROW}`} style={{ left: CX, width: CW }}>
          <span data-r-hl className="absolute inset-0 rounded-[16px] sq bg-white opacity-0" />
          <span data-r-top className="absolute inset-0 rounded-[16px] sq opacity-0 ring-1 ring-[var(--lp-ink)]" />
          <Face src={p.src} size={30} className="absolute left-[8px] top-[5px]" />
          <span data-r-check className="absolute left-[28px] top-[26px] grid size-[14px] place-items-center rounded-full bg-[var(--lp-ink)] text-[var(--lp-bg)] opacity-0 ring-2 ring-[#0b0b0b]">
            <Check className="size-[9px]" strokeWidth={3.5} aria-hidden />
          </span>
          <span className="absolute left-[48px] top-[8px] text-[12px] font-medium leading-[14px] text-[var(--lp-ink)]">{p.name}</span>
          <span className="absolute left-[48px] top-[24px] text-[9.5px] leading-[10px] text-[var(--lp-ink-3)]">{p.handle}</span>
          <span data-r-subs className="absolute top-[13px] flex items-center gap-1.5 text-[12px] tabular-nums leading-[14px] text-[var(--lp-ink)]" style={{ left: SUBS_X }}>
            <Users className="size-3 text-[var(--lp-ink-sub)]" strokeWidth={1.75} aria-hidden />{p.subs}
          </span>
          <span data-r-likes className="absolute top-[13px] flex items-center gap-1.5 text-[12px] tabular-nums leading-[14px] text-[var(--lp-ink-sub)]" style={{ left: FIT_X }}>
            <Heart className="size-3" strokeWidth={1.75} aria-hidden />{p.likes}
          </span>
          <span data-r-fit className="absolute top-[10px] flex items-center gap-1.5 opacity-0" style={{ left: FIT_X }}>
            <svg viewBox="0 0 20 20" className="size-5 -rotate-90" fill="none" aria-hidden>
              <circle cx="10" cy="10" r="8" stroke="var(--lp-line-strong)" strokeWidth="2" />
              <circle data-r-arc cx="10" cy="10" r="8" stroke="var(--lp-ink)" strokeWidth="2" strokeLinecap="round" strokeDasharray={FIT_C} strokeDashoffset={FIT_C} />
            </svg>
            <span data-r-num className="w-[22px] text-[12px] font-medium tabular-nums leading-[14px] text-[var(--lp-ink)]" />
          </span>
        </div>
      ))}
    </Frame>
  );
}

// ---------- 2 · Price: seven prices for one post become one fair price ----------

const RAIL = 158;
function Price() {
  return (
    <Frame title="Price" icon={<Tag className="size-3" strokeWidth={1.75} aria-hidden />}>
      <span data-a className="absolute top-[46px] text-[28px] font-medium leading-none tracking-[-0.03em] text-[var(--lp-ink-sub)]" style={{ left: CX }}>$50 – $500</span>
      <span data-b className="absolute top-[46px] text-[28px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[var(--lp-ink)]" style={{ left: CX }}>$140</span>
      <span data-cap-a className={`absolute top-[82px] ${TINY} text-[var(--lp-ink-3)]`} style={{ left: CX }}>Market range</span>
      <span data-cap-b className={`absolute top-[82px] ${TINY} text-[var(--lp-ink-sub)]`} style={{ left: CX }}>Fair price</span>
      {/* how prices are spread: wide while it is a guess, one narrow peak once it is fair */}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden>
        <path data-bell-fill fill="rgba(255,255,255,0.045)" />
        <path data-bell-line stroke="var(--lp-ink-3)" strokeWidth="1" />
      </svg>
      <span className="absolute h-px bg-white/[0.14]" style={{ left: CX, width: CW, top: RAIL }} />
      {[["$50", 0], ["$500", 1]].map(([t, u]) => (
        <span key={t as string} className={`absolute ${TINY} !text-[8.5px] text-[var(--lp-ink-3)]`} style={{ left: CX + (u as number) * CW, top: RAIL + 10, transform: `translateX(${-(u as number) * 100}%)` }}>{t}</span>
      ))}
      <span data-limit className="absolute w-px bg-[var(--lp-ink-sub)]" style={{ left: CX + 0.62 * CW, top: RAIL - 46, height: 50 }} />
      <span data-limit className={`absolute ${TINY} !text-[8.5px] text-[var(--lp-ink-sub)]`} style={{ left: CX + 0.62 * CW + 6, top: RAIL - 48 }}>Your limit</span>
      <span data-ring className="absolute size-[18px] rounded-full ring-1 ring-white/30" style={{ left: CX + 0.2 * CW - 9, top: RAIL - 9 }} />
      {Array.from({ length: 7 }, (_, i) => <span key={i} data-d className="absolute left-0 top-0 size-2 rounded-full bg-[var(--lp-ink)]" />)}
      <span data-scrub className="absolute left-0 w-px bg-[var(--lp-ink)] opacity-0" style={{ top: RAIL - 58, height: 62 }} />
      <span data-tip className="absolute left-0 grid h-[18px] w-[44px] place-items-center rounded-full bg-[var(--lp-ink)] text-[10px] font-medium tabular-nums text-[var(--lp-bg)] opacity-0" style={{ top: RAIL - 80 }} />
    </Frame>
  );
}

// ---------- 3 · Search: four platforms, searched at once (logos only) ----------

const PLATFORMS = [
  { name: "YouTube", mark: PLATFORM_MARKS.youtube },
  { name: "Instagram", mark: PLATFORM_MARKS.instagram },
  { name: "LinkedIn", mark: PLATFORM_MARKS.linkedin },
  { name: "X", mark: PLATFORM_MARKS.x },
];
const LOGO = 38, LOGO_Y = 138, BAR_Y = 52, BAR_H = 30;
const LOGO_CX = PLATFORMS.map((_, k) => CX + (CW / 8) * (2 * k + 1));   // four evenly spaced centres: 52, 124, 196, 268

function Platforms() {
  return (
    <Frame title="Search" icon={<Radar className="size-3" strokeWidth={1.75} aria-hidden />}>
      <div className={`absolute overflow-hidden rounded-full ${ROW}`} style={{ left: CX, top: BAR_Y, width: CW, height: BAR_H }}>
        <Search className="absolute left-4 top-[9px] size-3 text-[var(--lp-ink-sub)]" strokeWidth={1.75} aria-hidden />
        <span className="absolute left-10 top-[13px] h-1 w-[104px] overflow-hidden rounded-full bg-[var(--lp-ink-3)] opacity-70">
          <span data-shim className="absolute inset-y-0 left-0 w-8" style={{ background: "linear-gradient(to right, transparent, var(--lp-ink), transparent)" }} />
        </span>
        <span data-caret className="absolute left-[152px] top-[8px] h-[14px] w-px bg-[var(--lp-ink)]" />
        <span data-count className={`absolute right-4 top-[10px] ${TINY} !text-[8.5px] tabular-nums text-[var(--lp-ink-sub)]`}>2 platforms</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden>
        {LOGO_CX.map((cx, k) => (
          <g key={k}>
            <path data-l d={`M160 ${BAR_Y + BAR_H} C160 ${BAR_Y + BAR_H + 26} ${cx} ${LOGO_Y - 26} ${cx} ${LOGO_Y}`} stroke="var(--lp-ink-2)" strokeWidth="1" />
            <circle data-t r="2.2" fill="var(--lp-ink)" />
          </g>
        ))}
      </svg>
      {PLATFORMS.map((p, k) => (
        <div
          key={p.name}
          data-c
          role="img"
          aria-label={p.name}
          className="absolute grid place-items-center rounded-full border border-white/20 text-[var(--lp-ink)]"
          style={{ left: LOGO_CX[k] - LOGO / 2, top: LOGO_Y, width: LOGO, height: LOGO }}
        >
          <svg viewBox="0 0 24 24" className="size-[15px]" fill="currentColor" aria-hidden><path d={p.mark} /></svg>
        </div>
      ))}
    </Frame>
  );
}

// ---------- 4 · Reach: three mass emails (all landing in spam) become one personal email you approve ----------

const MAIL_H = 40, MAIL_Y = (i: number) => 46 + i * 50;
// The three agencies whose mass pitches land in spam. Each has a logo (public/landing/brands/, transparent, drawn straight on the
// card's own black: no coloured tiles behind them). The times are made up.
const SENDERS = [
  { name: "Nova Studio", logo: "/landing/brands/nova.png", time: "9:41 AM" },
  { name: "Pulse Labs", logo: "/landing/brands/pulse.png", time: "Yesterday" },
  { name: "Orbit Co", logo: "/landing/brands/orbit.png", time: "Mon" },
];

function Emails() {
  return (
    <Frame
      title={
        <span className="relative inline-grid">
          <span data-title-a className="col-start-1 row-start-1">Spam</span>
          <span data-title-b className="col-start-1 row-start-1 opacity-0">Reach</span>
        </span>
      }
      icon={<Mail className="size-3" strokeWidth={1.75} aria-hidden />}
      right={<span data-title-count className="rounded-full px-1.5 py-px text-[9px] font-medium leading-[12px] text-[var(--lp-ink-sub)] ring-1 ring-white/[0.14]">3</span>}
    >
      {SENDERS.map((s, i) => (
        <div key={s.name} data-m className="absolute top-0" style={{ left: CX, width: CW, height: MAIL_H }}>
          {/* the tile behind an inbox row; it melts away when the row becomes the email, so there is no card inside the card */}
          <span data-m-bg className={`absolute inset-0 rounded-[16px] sq ${ROW}`} />
          {/* the inbox look, like a real mail list: logo, sender, time, subject and a snippet, and each one already marked as spam */}
          <span data-m-line className="absolute inset-0">
            <span aria-hidden className="absolute left-[9px] top-[6px] size-7 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${s.logo})`, backgroundSize: "78%" }} />
            <span className="absolute left-[46px] top-[7px] text-[11.5px] font-medium leading-[13px] text-[var(--lp-ink)]">{s.name}</span>
            <span className="absolute right-[12px] top-[8px] text-[9px] leading-[11px] text-[var(--lp-ink-3)]">{s.time}</span>
            <span className="absolute left-[46px] top-[23px] w-[160px] truncate text-[9.5px] leading-[10px] text-[var(--lp-ink-3)]"><span className="font-medium text-[var(--lp-ink-sub)]">Quick collab?</span> Reaching out about a…</span>
            <span className="absolute right-[12px] top-[22px] flex items-center gap-[3px] rounded-[5px] px-1.5 py-px text-[8.5px] font-medium leading-[11px] text-[var(--lp-bad)] ring-1 ring-[var(--lp-bad)]/40">
              <Trash2 className="size-2" strokeWidth={2} aria-hidden /> Spam
            </span>
          </span>
          {i > 0 && <span data-strike className="absolute top-[29px] h-px origin-left bg-[var(--lp-ink)]" style={{ left: 46, width: 160 }} />}
          {i === 0 && (
            <>
              {/* the personal email, written straight onto the card: each part arrives in turn */}
              <span data-m-a className="absolute left-[2px] top-[6px] flex items-center gap-2.5 opacity-0">
                <Face src={PEOPLE[2].src} size={26} />
                <span className="text-[12px] font-medium leading-[14px] text-[var(--lp-ink)]">Maya Chen</span>
              </span>
              <span data-m-ok className="absolute right-[2px] top-[10px] grid size-4 place-items-center rounded-full bg-[var(--lp-ink)] text-[var(--lp-bg)] opacity-0">
                <Check className="size-2.5" strokeWidth={3} aria-hidden />
              </span>
              <span data-m-b className="absolute left-[2px] top-[42px] text-[12px] font-medium leading-[14px] tracking-[-0.01em] text-[var(--lp-ink)] opacity-0">Loved your cold-plunge reel</span>
              <span data-m-c className="absolute left-[2px] top-[60px] text-[10px] leading-[12px] text-[var(--lp-ink-sub)] opacity-0">Day 30 stuck with me. Want to work together?</span>
              <span data-m-d className="absolute inset-x-[2px] top-[82px] flex items-center gap-2.5 opacity-0">
                <Thumb className="h-[32px] w-[48px] rounded-[7px]" play={0.9} />
                <span className="flex flex-col gap-[3px]">
                  <span className="text-[10.5px] font-medium leading-[12px] text-[var(--lp-ink)]">Cold plunge</span>
                  <span className="text-[9px] leading-[10px] text-[var(--lp-ink-3)]">Reel · 1.2M views</span>
                </span>
              </span>
              <span data-m-send className="absolute inset-x-[2px] top-[124px] flex h-[24px] items-center justify-center gap-1.5 rounded-full bg-[var(--lp-btn)] text-[11px] font-medium text-[var(--lp-btn-ink)] opacity-0">
                Send <svg data-m-arrow viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" /></svg>
              </span>
            </>
          )}
        </div>
      ))}
    </Frame>
  );
}

// ---------- 5 · Track: one post's trail to a signup ----------

const STEPS = [
  { label: "Views", icon: Eye },
  { label: "Clicks", icon: MousePointerClick },
  { label: "Signups", icon: UserPlus },
];
const STEP_Y = (k: number) => 52 + k * 48;     // three rows, 40px tall, 8px apart
const TRAIL_X = 132;

function Results() {
  return (
    <Frame title="Track" icon={<ChartNoAxesColumn className="size-3" strokeWidth={1.75} aria-hidden />}>
      {/* the post */}
      <span className={`absolute overflow-hidden rounded-[16px] sq ${ROW}`} style={{ left: CX, top: 46, width: 92, height: 142 }}>
        <Thumb className="absolute inset-x-0 top-0 h-[92px]" play={1.2} />
        <Face src={PEOPLE[2].src} size={18} className="absolute left-[8px] top-[100px]" />
        <span className="absolute left-[32px] top-[103px] text-[10px] font-medium leading-[12px] text-[var(--lp-ink)]">Maya</span>
        <span className="absolute left-[8px] top-[122px] w-[76px] truncate text-[10.5px] font-medium leading-[12px] text-[var(--lp-ink)]">Cold plunge</span>
      </span>
      {/* the trail from the post to a signup: the dotted line is what you could not see; the solid line is drawn as each step is found */}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" fill="none" aria-hidden>
        <path d={`M${CX + 92} 117 C${CX + 110} 117 ${TRAIL_X - 22} ${STEP_Y(0) + 20} ${TRAIL_X} ${STEP_Y(0) + 20}`} stroke="var(--lp-ink-2)" strokeWidth="1" opacity="0.6" />
        <path d={`M${TRAIL_X} ${STEP_Y(0) + 20} L${TRAIL_X} ${STEP_Y(2) + 20}`} stroke="var(--lp-ink-3)" strokeWidth="1" strokeDasharray="3 4" opacity="0.5" />
        <path data-t-s1 pathLength={1} d={`M${TRAIL_X} ${STEP_Y(0) + 20} L${TRAIL_X} ${STEP_Y(1) + 20}`} stroke="var(--lp-ink)" strokeWidth="1.2" strokeDasharray="1" strokeDashoffset="1" />
        <path data-t-s2 pathLength={1} d={`M${TRAIL_X} ${STEP_Y(1) + 20} L${TRAIL_X} ${STEP_Y(2) + 20}`} stroke="var(--lp-ink)" strokeWidth="1.2" strokeDasharray="1" strokeDashoffset="1" />
        <circle data-t-dot r="2.2" fill="var(--lp-ink)" />
      </svg>
      {STEPS.map((s, k) => {
        const Icon = s.icon;
        return (
          <div key={s.label} data-step className={`absolute flex items-center rounded-[16px] sq ${ROW}`} style={{ left: TRAIL_X + 14, top: STEP_Y(k), width: CX + CW - TRAIL_X - 14, height: 40 }}>
            <span data-step-hl className="absolute inset-0 rounded-[16px] sq bg-white opacity-0" />
            <span data-step-ring className="absolute inset-0 rounded-[16px] sq opacity-0 ring-1 ring-[var(--lp-ink)]" />
            <Icon className="ml-3 size-3.5 text-[var(--lp-ink-sub)]" strokeWidth={1.75} aria-hidden />
            <span className="ml-2 text-[11px] font-medium text-[var(--lp-ink)]">{s.label}</span>
            <span data-step-val className="ml-auto mr-3 text-[13px] font-medium tabular-nums text-[var(--lp-ink)]" />
            {k > 0 && <span data-step-unk className="absolute right-3 top-[10px] text-[15px] font-medium leading-[20px] text-[var(--lp-ink-sub)]">?</span>}
          </div>
        );
      })}
      {STEPS.map((_, k) => <span key={k} data-node className="absolute size-[7px] rounded-full bg-[var(--lp-ink)]" style={{ left: TRAIL_X - 3.5, top: STEP_Y(k) + 16.5 }} />)}
    </Frame>
  );
}

const PICTURES = [Creators, Price, Platforms, Emails, Results];

// ---------- the markup the ring wraps ----------

export function Content() {
  const body = { fontSize: "max(12px, calc(var(--d) * 0.0215))" } as const;
  const title = { fontSize: "calc(var(--d) * 0.04)" } as const;
  return (
    <>
      {PAIRS.map((p, i) => {
        const Picture = PICTURES[i];
        return (
          <div key={p.name} data-pair className="pointer-events-none absolute inset-0">
            {/* one centred group, narrow enough that its corners stay inside the scatter of dots */}
            <div className="absolute left-[calc((100%_-_var(--gw,47%))_/_2)] top-1/2 flex w-[var(--gw,47%)] -translate-y-1/2 flex-col" style={{ gap: "calc(var(--d) * 0.032)" }}>
              {/* the problem's words and the fix's words share one cell, so the picture never shifts between them */}
              <div className="grid">
                <div data-tp className="col-start-1 row-start-1">
                  <p className={`mb-1.5 ${LABEL} text-[var(--lp-ink-sub)]`}>The problem</p>
                  <h3 className="mb-1 font-medium leading-[1.1] tracking-[-0.03em] text-[var(--lp-ink)]" style={title}>{p.name}</h3>
                  <p className="leading-[1.38] text-[var(--lp-ink-sub)]" style={body}>{p.short}</p>
                </div>
                <div data-tf className="col-start-1 row-start-1">
                  <p className={`mb-1.5 inline-flex items-center gap-1.5 ${LABEL} text-[var(--lp-ink)]`}><Check className="size-3" strokeWidth={2.5} aria-hidden /> The fix</p>
                  <h4 className="mb-1 font-medium leading-[1.1] tracking-[-0.03em] text-[var(--lp-ink)]" style={title}>{p.fixTitle}</h4>
                  <p className="leading-[1.38] text-[var(--lp-ink-sub)]" style={body}>{p.fixLine}</p>
                </div>
              </div>
              <div data-vis className="pointer-events-auto relative w-full" style={{ aspectRatio: `${W} / ${H}` }}>
                <div data-vis-in className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: H }}>
                  <Picture />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

// ---------- the five pictures: motion ----------

type Hover = { x: number; y: number; a: number }; // the pointer in picture coordinates, and how much it is over the picture
type Ctx = { P: number; time: number; h: Hover };
type Q = (sel: string) => HTMLElement[];
type Update = (q: Q, c: Ctx) => void;

const px = (el: HTMLElement | undefined, x: number, y: number, s = 1) => { if (el) el.style.transform = `translate(${x}px, ${y}px) scale(${s})`; };
const op = (el: HTMLElement | undefined, v: number) => { if (el) el.style.opacity = String(v); };
const near = (d: number, r: number) => 1 - clamp01(Math.abs(d) / r);
const chase = (cur: number, target: number, k = 0.16) => cur + (target - cur) * k;
// a step of the fix: 0 before `a`, 1 after `b`, eased in between
const step = (P: number, a: number, b: number) => smooth(a, b, P);
const rise = (el: HTMLElement | undefined, v: number, y = 6) => { if (el) { el.style.opacity = String(v); el.style.transform = `translateY(${(1 - v) * y}px)`; } };

function mkCreators(): Update {
  const FIX_POS = [2, 1, 0];                    // the list is re-sorted: by subscribers at first, by fit after
  const hot = [0, 0, 0];
  return (q, { P, h }) => {
    // the fix, in order: Noah's fit, Leo's, Maya's; the list re-sorts; the best fit is marked and the rest step back
    const sorted = step(P, 0.5, 0.6);
    op(q("[data-sort-a]")[0], 1 - sorted); op(q("[data-sort-b]")[0], sorted);
    const move = step(P, 0.48, 0.76);
    q("[data-r]").forEach((row, i) => {
      const fit = step(P, 0.14 * i, 0.16 + 0.14 * i);
      const y = ROW_Y(lerp(i, FIX_POS[i], move));
      hot[i] = chase(hot[i], h.a * near(h.y - (y + 20), 22));
      px(row, 0, y);
      const f = (s: string) => row.querySelector<HTMLElement>(s)!;
      op(f("[data-r-hl]"), hot[i] * 0.05);
      op(f("[data-r-subs]"), lerp(1, 0.42, step(P, 0.4, 0.55)));
      op(f("[data-r-likes]"), 1 - step(P, 0.14 * i, 0.1 + 0.14 * i));
      op(f("[data-r-fit]"), fit);
      const arc = row.querySelector<SVGElement>("[data-r-arc]")!;
      arc.style.strokeDashoffset = String(FIT_C * (1 - (PEOPLE[i].fit / 100) * fit));
      f("[data-r-num]").textContent = String(Math.round(PEOPLE[i].fit * fit));
      const best = i === 2, c = best ? step(P, 0.8, 1) : 0;
      op(f("[data-r-top]"), c);
      const ck = f("[data-r-check]");
      op(ck, c); ck.style.transform = `scale(${lerp(0.4, 1, c)})`;
      row.style.filter = best ? "none" : `brightness(${lerp(1, 0.78, step(P, 0.8, 1))})`;
    });
  };
}

function mkPrice(): Update {
  const XS = [0.04, 0.17, 0.31, 0.48, 0.63, 0.8, 0.96];   // the same post, seven prices
  const MAIN = 1;                                          // the price that stays
  const FAIR = CX + 0.2 * CW;
  let sx = 160;
  return (q, { P, time, h }) => {
    const swap = step(P, 0, 0.2);
    const a = q("[data-a]")[0], b = q("[data-b]")[0];
    rise(a, 1 - swap, -8); rise(b, swap, 8);
    b.textContent = `$${Math.round(lerp(300, 140, step(P, 0.16, 0.8)))}`;      // the price counts down to the fair one as the dots gather
    op(q("[data-cap-a]")[0], 1 - swap); op(q("[data-cap-b]")[0], step(P, 0.2, 0.4));
    q("[data-limit]").forEach((el) => op(el, step(P, 0.74, 0.88)));
    op(q("[data-ring]")[0], step(P, 0.86, 1));              // the last step: a still ring settles around the one price
    // the spread of prices: wide and low while it is a guess, one narrow peak at the fair price once it is not
    const tb = step(P, 0.06, 0.76);
    const mu = lerp(0.5, 0.2, tb), sg = lerp(0.3, 0.07, tb), amp = lerp(22, 48, tb);
    const pts: string[] = [];
    for (let k = 0; k <= 48; k++) {
      const u = k / 48, y = RAIL - amp * Math.exp(-0.5 * ((u - mu) / sg) ** 2);
      pts.push(`${(CX + u * CW).toFixed(1)} ${y.toFixed(1)}`);
    }
    const line = `M${pts.join(" L")}`;
    (q("[data-bell-line]")[0] as unknown as SVGPathElement).setAttribute("d", line);
    (q("[data-bell-fill]")[0] as unknown as SVGPathElement).setAttribute("d", `${line} L${CX + CW} ${RAIL} L${CX} ${RAIL} Z`);
    // the scrubber: a hairline that follows the pointer and reads out the price under it
    sx = chase(sx, Math.min(CX + CW, Math.max(CX, h.x)), 0.25);
    const on = h.a * (h.y > 56 ? 1 : 0.4);
    px(q("[data-scrub]")[0], sx, 0); op(q("[data-scrub]")[0], on * 0.8);
    const tip = q("[data-tip]")[0];
    px(tip, Math.min(CX + CW - 44, Math.max(CX, sx - 22)), 0); op(tip, on);
    tip.textContent = `$${Math.round(50 + (450 * (sx - CX)) / CW)}`;
    q("[data-d]").forEach((d, i) => {
      // the prices furthest from the fair one gather last
      const far = clamp01(Math.abs(XS[i] - 0.2) / 0.76);
      const t = step(P, 0.06 + far * 0.4, 0.28 + far * 0.46), wob = 1 - t;
      const bx = lerp(CX + XS[i] * CW, FAIR, t);
      const push = h.a * near(bx - sx, 34) * (1 - t);      // dots lean away from the scrubber a little
      const x = bx + Math.sin(time * 0.9 + i * 1.7) * 3 * wob - 4;
      const y = lerp(RAIL - 12 - (i % 3) * 12, RAIL, t) + Math.sin(time * 1.3 + i * 2.1) * 2.5 * wob - 4 - push * 9;
      px(d, x, y, 1);
      op(d, i === MAIN ? 1 : 1 - smooth(0.7, 1, t));
    });
  };
}

function mkPlatforms(): Update {
  const hot = [0, 0, 0, 0];
  return (q, { P, time, h }) => {
    q("[data-caret]")[0].style.opacity = Math.sin(time * 5) > 0 ? "1" : "0.15";
    px(q("[data-shim]")[0], ((time * 0.6) % 1.6) * 80 - 32, 0);
    const paths = q("[data-l]") as unknown as SVGPathElement[];
    const dots = q("[data-t]") as unknown as SVGCircleElement[];
    const lights = [1, 1, step(P, 0, 0.5), step(P, 0.5, 1)];   // YouTube and Instagram are searched already; LinkedIn, then X, are added in turn
    q("[data-count]")[0].textContent = `${2 + (lights[2] > 0.5 ? 1 : 0) + (lights[3] > 0.5 ? 1 : 0)} platforms`;
    q("[data-c]").forEach((c, k) => {
      const lit = lights[k];
      hot[k] = chase(hot[k], h.a * near(h.x - LOGO_CX[k], 40) * (h.y > LOGO_Y - 20 ? 1 : 0.35));
      c.style.opacity = String(lerp(0.32, 1, lit));
      c.style.transform = `translateY(${-3 * hot[k]}px)`;
      c.style.borderStyle = lit > 0.5 ? "solid" : "dashed";
      c.style.borderColor = `rgba(255,255,255,${lerp(0.14, 0.24, lit) + hot[k] * 0.2})`;
      c.style.background = `rgba(255,255,255,${hot[k] * 0.06 + lit * 0.025})`;
      const path = paths[k], len = path.getTotalLength();
      path.style.strokeDasharray = `${len}`; path.style.strokeDashoffset = String(len * (1 - lit));
      path.style.opacity = String(lerp(0.12, 0.7, lit) + hot[k] * 0.3);
      const u = (time * 0.32 + k * 0.23) % 1;
      const pt = path.getPointAtLength(u * len * lit);
      dots[k].setAttribute("cx", String(pt.x)); dots[k].setAttribute("cy", String(pt.y));
      dots[k].style.opacity = String(lit * Math.sin(u * Math.PI) * 0.95);
    });
  };
}

function mkEmails(): Update {
  let press = 0;
  return (q, { P, h }) => {
    const grow = step(P, 0.2, 0.4);
    op(q("[data-title-a]")[0], 1 - step(P, 0.22, 0.36)); op(q("[data-title-count]")[0], 1 - step(P, 0.22, 0.36)); op(q("[data-title-b]")[0], step(P, 0.28, 0.42));
    q("[data-m]").forEach((row, i) => {
      const f = (s: string) => row.querySelector<HTMLElement>(s);
      if (i === 0) {
        row.style.height = `${lerp(MAIL_H, 148, grow)}px`;
        px(row, 0, lerp(MAIL_Y(0), 40, grow));
        op(f("[data-m-bg]")!, 1 - grow);                       // the row's tile melts away: the email sits straight on the card
        op(f("[data-m-line]")!, 1 - step(P, 0.18, 0.3));
        // the email is written in turn: who, subject, line, the post, then Send
        const parts: Array<[string, number, number]> = [["[data-m-a]", 0.38, 0.5], ["[data-m-b]", 0.48, 0.6], ["[data-m-c]", 0.58, 0.7], ["[data-m-d]", 0.68, 0.8], ["[data-m-send]", 0.78, 0.9]];
        parts.forEach(([sel, a, b]) => rise(f(sel)!, step(P, a, b)));
        const ok = f("[data-m-ok]")!, c = step(P, 0.9, 1);        // the last step: it is ready
        op(ok, c); ok.style.transform = `scale(${lerp(0.4, 1, c)})`;
        press = chase(press, h.a * (h.x > 40 && h.y > 150 ? 1 : 0));
        f("[data-m-send]")!.style.transform = `translateY(${(1 - step(P, 0.78, 0.9)) * 6}px) scale(${1 - 0.015 * press})`;
        f("[data-m-arrow]")!.style.transform = `translateX(${press * 3}px)`;
      } else {
        // the pile is struck out and cleared away, the last one first
        const k = 2 - i;
        const t = step(P, k * 0.1, 0.16 + k * 0.1);
        const gone = smooth(0.5, 1, t);
        px(row, gone * 80, MAIL_Y(i));
        op(row, 1 - smooth(0.6, 0.98, t));
        f("[data-strike]")!.style.transform = `scaleX(${smooth(0.05, 0.45, t)})`;
      }
    });
  };
}

function mkResults(): Update {
  const hot = [0, 0, 0];
  return (q, { P, h }) => {
    const steps = q("[data-step]");
    const nodes = q("[data-node]");
    // views are known from the start; clicks are found first, then signups: the trail is drawn as each one is, and a dot leads the way
    const known = [1, step(P, 0, 0.46), step(P, 0.5, 0.94)];
    (q("[data-t-s1]")[0] as unknown as SVGPathElement).style.strokeDashoffset = String(1 - known[1]);
    (q("[data-t-s2]")[0] as unknown as SVGPathElement).style.strokeDashoffset = String(1 - known[2]);
    const dotEl = q("[data-t-dot]")[0] as unknown as SVGCircleElement;
    const reach = (known[1] + known[2]) / 2;                   // 0 at Views, 1 at Signups
    dotEl.setAttribute("cx", String(TRAIL_X)); dotEl.setAttribute("cy", String(STEP_Y(0) + 20 + reach * (STEP_Y(2) - STEP_Y(0))));
    dotEl.style.opacity = String(smooth(0, 0.08, reach));
    const done = step(P, 0.9, 1);                              // the last step: the signups are marked
    steps.forEach((el, k) => {
      hot[k] = chase(hot[k], h.a * near(h.y - (STEP_Y(k) + 20), 24));
      const f = (s: string) => el.querySelector<HTMLElement>(s);
      op(f("[data-step-hl]")!, hot[k] * 0.05);
      const val = f("[data-step-val]")!, unk = f("[data-step-unk]");
      const v = known[k];
      val.textContent = k === 0 ? "1.2M" : k === 1 ? `${(4.8 * v).toFixed(1)}k` : `+${Math.round(38 * v)}`;   // the numbers count up as they are found
      op(val, k === 0 ? 1 : smooth(0.1, 0.4, v));
      if (unk) op(unk, 1 - smooth(0.05, 0.3, v));
      op(f("[data-step-ring]")!, k === 2 ? done : 0);
      el.style.opacity = String(lerp(0.55, 1, v));
      el.style.transform = `translateX(${hot[k] * 3}px)`;
      op(nodes[k], lerp(0.3, 1, v));
    });
  };
}

const MAKERS = [mkCreators, mkPrice, mkPlatforms, mkEmails, mkResults];

// ---------- the driver ----------

export function createContent(root: HTMLElement, n: number) {
  const pairs = Array.from(root.querySelectorAll<HTMLElement>("[data-pair]")).map((el, j) => {
    const find = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));
    const vis = find("[data-vis]")[0];
    const h: Hover & { tx: number; ty: number; ta: number } = { x: W / 2, y: H / 2, a: 0, tx: W / 2, ty: H / 2, ta: 0 };
    const move = (e: PointerEvent) => {
      const r = vis.getBoundingClientRect();
      h.tx = ((e.clientX - r.left) / r.width) * W; h.ty = ((e.clientY - r.top) / r.height) * H; h.ta = 1;
    };
    const leave = () => { h.ta = 0; };
    let vw = 0;                                   // the picture's width, kept by an observer (reading clientWidth every frame forces a layout)
    const ro = new ResizeObserver(([e]) => { vw = e.contentRect.width; });
    ro.observe(vis);
    vis.addEventListener("pointermove", move);
    vis.addEventListener("pointerleave", leave);
    return { el, h, q: find, tp: find("[data-tp]")[0], tf: find("[data-tf]")[0], vis, inner: find("[data-vis-in]")[0], width: () => vw, update: MAKERS[j](), off: () => { ro.disconnect(); vis.removeEventListener("pointermove", move); vis.removeEventListener("pointerleave", leave); } };
  });
  // a word or a picture arrives from a little below and leaves upward, growing and shrinking a touch: one gesture
  const hide = (el: HTMLElement, a: number, y = 0, sc = 1) => {
    el.style.opacity = String(a);
    el.style.visibility = a < 0.01 ? "hidden" : "visible";
    el.style.transform = `translateY(${y}px) scale(${sc})`;
  };

  const update = (prog: number, time: number, dt: number) => {
    pairs.forEach((pr, j) => {
      const s = pairState(j, prog, n);
      const f = s.f, last = j === n - 1;
      const inP = smooth(0.0, 0.1, f), outP = smooth(0.26, 0.38, f);
      const inF = smooth(0.4, 0.5, f), outF = last ? 0 : smooth(0.86, 0.94, f);
      hide(pr.tp, s.problem, (1 - inP) * 18 - outP * 14, lerp(0.985, 1, inP) * lerp(1, 0.99, outP));
      hide(pr.tf, s.fix, (1 - inF) * 18 - outF * 14, lerp(0.985, 1, inF) * lerp(1, 0.99, outF));
      hide(pr.vis, s.vis, (1 - inP) * 22 - outF * 18, lerp(0.97, 1, inP) * lerp(1, 0.985, outF));
      if (s.vis < 0.01) return;
      const h = pr.h;
      h.x += (h.tx - h.x) * (1 - Math.exp(-dt * 16)); h.y += (h.ty - h.y) * (1 - Math.exp(-dt * 16));
      h.a += (h.ta - h.a) * (1 - Math.exp(-dt * 7));
      const Wd = pr.width();
      if (Wd) pr.inner.style.scale = String(Wd / W);
      pr.update(pr.q, { P: s.P, time, h });
    });
  };
  return { update, dispose: () => pairs.forEach((p) => p.off()) };
}
