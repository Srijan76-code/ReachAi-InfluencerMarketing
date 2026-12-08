// The small product moment of each step, the same in both versions: what you would actually see in your AI.
// Live: every piece carries a window [data-a, data-b] of its step's progress (0 to 1); typed text is written by the clock (data-ty).
// The layered version shows them inside the light card; the sticky version shows them in the right column, on black.
import { MOMENT } from "./content";
import { Tick } from "./icons";

type W = readonly [number, number];
const w = (a: number, b: number): W => [a, b];
const at = (win: W) => ({ "data-a": win[0], "data-b": win[1] });

const Typed = ({ text, win, className }: { text: string; win: W; className: string }) => (
  <p className={className} {...at(win)} data-ty data-text={text} />
);

export function Moment({ k }: { k: number }) {
  if (k === 0) {
    const m = MOMENT.connect;
    return (
      <div className="axm">
        <Typed className="you" text={m.you} win={w(0, 0.3)} />
        <Typed className="ai" text={m.ai} win={w(0.4, 0.66)} />
        <p className="done" {...at(w(0.76, 0.84))}><Tick />{m.done}</p>
      </div>
    );
  }
  if (k === 1) {
    const m = MOMENT.any;
    return (
      <div className="axm">
        <p className="head" {...at(w(0, 0.04))}>{m.head}</p>
        <ul className="names">
          {m.names.map((n, i) => <li key={n} {...at(w(0.08 + i * 0.13, 0.14 + i * 0.13))}>{n}</li>)}
        </ul>
      </div>
    );
  }
  if (k === 2) {
    const m = MOMENT.ask;
    return (
      <div className="axm">
        <Typed className="you" text={m.you} win={w(0, 0.3)} />
        <Typed className="ai" text={m.ai} win={w(0.34, 0.46)} />
        <p className="yes" {...at(w(0.5, 0.54))}>{m.yes}</p>
        <ul className="people">
          {m.creators.map((c, i) => (
            <li key={c.name} {...at(w(0.6 + i * 0.1, 0.66 + i * 0.1))}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.img} alt="" width={28} height={28} />
              <span className="nm">{c.name}</span>
              <span className="pr">${c.fair}</span>
            </li>
          ))}
        </ul>
        <p className="foot" {...at(w(0.92, 0.98))}>{m.foot}</p>
      </div>
    );
  }
  const m = MOMENT.approve;
  return (
    <div className="axm">
      <p className="head" {...at(w(0, 0.04))}>{m.head}</p>
      <ul className="people">
        {m.rows.map((r, i) => (
          <li key={r.name} {...at(w(0.1 + i * 0.2, 0.18 + i * 0.2))}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.img} alt="" width={28} height={28} />
            <span className="nm">{r.name}</span>
            <span className="wh">{r.what}</span>
          </li>
        ))}
      </ul>
      <p className="cta" {...at(w(0.78, 0.86))}><span>{m.button}</span></p>
    </div>
  );
}
