// The small product card of each step: what you would actually see in your AI. One real fragment, not a whole app (Apple's rule).
// Live: every piece carries a window [data-a, data-b] of the card's own progress (0 to 1); typed text is written by the clock (data-ty).
// The full text is rendered in the markup, so the phone stack shows the finished card and the live version overwrites it as it types.
import { MOMENT } from "./content";
import { Tick } from "./icons";

type W = readonly [number, number];
const w = (a: number, b: number): W => [a, b];
const at = (win: W) => ({ "data-a": win[0], "data-b": win[1] });

const Typed = ({ text, win, className }: { text: string; win: W; className: string }) => (
  <p className={className} {...at(win)} data-ty data-text={text}>{text}</p>
);

const Avatar = ({ src }: { src: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={src} alt="" width={24} height={24} />
);

export function Moment({ k }: { k: number }) {
  if (k === 0) {
    const m = MOMENT.connect;
    return (
      <div className="axm">
        <Typed className="you" text={m.you} win={w(0, 0.3)} />
        <Typed className="ai" text={m.ai} win={w(0.38, 0.66)} />
        <p className="done" {...at(w(0.74, 0.8))}><Tick />{m.done}</p>
      </div>
    );
  }
  if (k === 1) {
    const m = MOMENT.any;
    return (
      <div className="axm">
        <p className="head" {...at(w(0, 0.05))}>{m.head}</p>
        <ul className="names">
          {m.names.map((n, i) => <li key={n} {...at(w(0.1 + i * 0.1, 0.16 + i * 0.1))}><Tick />{n}</li>)}
        </ul>
      </div>
    );
  }
  if (k === 2) {
    const m = MOMENT.ask;
    return (
      <div className="axm">
        <Typed className="you" text={m.you} win={w(0, 0.28)} />
        <div className="row2">
          <Typed className="ai" text={m.ai} win={w(0.32, 0.44)} />
          <p className="yes" {...at(w(0.48, 0.52))}>{m.yes}</p>
        </div>
        <ul className="people">
          {m.creators.map((c, i) => (
            <li key={c.name} {...at(w(0.58 + i * 0.09, 0.64 + i * 0.09))}>
              <Avatar src={c.img} />
              <span className="nm">{c.name}</span>
              <span className="pr">${c.fair}</span>
            </li>
          ))}
        </ul>
        <p className="foot" {...at(w(0.88, 0.94))}>{m.foot}</p>
      </div>
    );
  }
  const m = MOMENT.approve;
  return (
    <div className="axm">
      <p className="head" {...at(w(0, 0.05))}>{m.head}</p>
      <ul className="people">
        {m.rows.map((r, i) => (
          <li key={r.name} {...at(w(0.12 + i * 0.18, 0.2 + i * 0.18))}>
            <Avatar src={r.img} />
            <span className="nm">{r.name}</span>
            <span className="pr">{r.what}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
