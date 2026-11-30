<h1>Reach AI</h1>

**Influencer marketing for founders without a marketing team.**<br>
One brief in. The right influencers, a fair price, the outreach and the results out.

[Website](https://reach-ai-influencer-marketing.vercel.app) · [Live demo](https://reach-ai-influencer-marketing.vercel.app/demo) · [Docs](https://reach-ai-influencer-marketing.vercel.app/docs) · [How it works](#-how-it-works) · [Architecture](#-architecture) · [Proof](#-proof)

<table>
  <tr>
    <td width="25%"><img src="docs/assets/icons/search.svg" width="24" alt=""><br><b>4 platforms in parallel</b><br><sub>YouTube, X, Instagram, LinkedIn</sub></td>
    <td width="25%"><img src="docs/assets/icons/card.svg" width="24" alt=""><br><b>&lt; $0.01 AI per search</b><br><sub>cheap checks first, AI last</sub></td>
    <td width="25%"><img src="docs/assets/icons/shield.svg" width="24" alt=""><br><b>0 wrong emails</b><br><sub>self-checking reply agent</sub></td>
    <td width="25%"><img src="docs/assets/icons/bolt.svg" width="24" alt=""><br><b>19 agent tools</b><br><sub>Claude, ChatGPT, Cursor</sub></td>
  </tr>
</table>

## ◈ What you can do

| | You get | In numbers |
|---|---|---|
| <img src="docs/assets/icons/search.svg" width="18" alt=""> **Discover** | Influencers ranked by fit with **your** product | ~16 s on YouTube · ~80 s on all four |
| <img src="docs/assets/icons/tag.svg" width="18" alt=""> **Price** | A fair price and expected clicks for each | Every influencer |
| <img src="docs/assets/icons/message.svg" width="18" alt=""> **Reach** | Pitches, follow-ups and replies from your Gmail | **$0** · 40 emails a day |
| <img src="docs/assets/icons/chart.svg" width="18" alt=""> **Track** | Posts, views, clicks and signups, found daily | Automatic |
| <img src="docs/assets/icons/card.svg" width="18" alt=""> **Pay** | Who's due, how much, one-click record | Every deal |

**Also built in**

| | |
|---|---|
| <img src="docs/assets/icons/shield.svg" width="18" alt=""> **Reply agent** | Answers creators. Your price limits always hold |
| <img src="docs/assets/icons/clock.svg" width="18" alt=""> **Autopilot** | Sends and follows up. Agreeing waits for you |
| <img src="docs/assets/icons/message.svg" width="18" alt=""> **Share and compare** | Shortlist by link, 👍/👎 per influencer, no account |
| <img src="docs/assets/icons/bolt.svg" width="18" alt=""> **Agent access** | Use it from Claude, ChatGPT or Cursor. [See below](#-use-it-from-your-agent) |

## ◈ How it works

**1 · Finding influencers.** All platforms at once. AI only on the shortlist.

```mermaid
flowchart LR
  A([Your brief]) --> S[Plan the search]
  S --> Y[YouTube] & X[X] & I[Instagram] & L[LinkedIn]
  Y & X & I & L --> C{Right size<br/>and country?}
  C -- no --> Z[Skipped]
  C -- yes --> J[Measure, then judge<br/>fit and risk]
  J --> F[Score and fair price]
  F --> W([Ranked shortlist])
```

**2 · Reaching out.** The AI writes, code enforces limits, Jev checks every message.

```mermaid
flowchart LR
  A([Start outreach]) --> G[Personal first message]
  G --> V{Passes<br/>checks?}
  V -- no --> H[Held for you]
  V -- yes --> S[Sent from your Gmail]
  S --> R{Reply?}
  R -- no --> F[Follow-up]
  R -- yes --> Q[Reply agent answers]
  R -- opt-out --> X([Stops])
  Q --> K([You click Agree])
```

**3 · After the deal.**

```mermaid
flowchart LR
  A([Price agreed]) --> C[Confirmation sent<br/>link + promo code]
  C --> P[They post]
  P --> T[Tracked daily]
  T --> D[Payment due]
  D --> Y[You pay them]
  Y --> M([Mark paid])
```

**4 · Tracking runs by itself, every day.**

```mermaid
flowchart LR
  A([Deal agreed<br/>link + code]) --> P[Post found<br/>link or code in description]
  P --> V[Views saved daily]
  V --> C[Comments read<br/>3 days after live]
  V --> S[Signups counted<br/>site snippet, store CSV or by hand]
  C & S --> R([Results vs forecast<br/>Rebook / OK / Skip])
  A -. no post by the date .-> L[Late-post reminder]
```

## ◈ Architecture

```mermaid
flowchart LR
  subgraph In [Who uses it]
    W[Web app<br/>Next.js + Clerk]
    G[Your agent<br/>MCP]
  end
  subgraph Core [Backend · FastAPI]
    I[Inngest<br/>durable runs + daily jobs]
    L[LangGraph<br/>search, outreach, reply agent]
  end
  subgraph Out [Services]
    P[YouTube · X · Instagram · LinkedIn]
    J[Jev<br/>judgments]
    M[AI gateway<br/>Claude Haiku + backups]
    E[Gmail API]
  end
  DB[(Postgres + pgvector)]
  W & G --> Core
  I --> L
  L --> P & J & M & E
  Core <--> DB
```

| Rule | Why |
|---|---|
| **Cheap first, AI last** | Code and stats filter; AI sees only the shortlist |
| **Numbers in code** | Scores, prices and dates never come from an AI |
| **AI writes, Jev checks, code limits** | Nothing wrong gets sent |

## ◈ Pricing

| Plan | Price | Searches / month |
|---|---|---|
| Free | $0 | 3 + 5 welcome |
| Solo | **$12** · ₹499 | 25 |
| Pro | **$29** · ₹1,299 | 80 |
| Packs | **$8** / 10 · **$20** / 30 | Never expire |

Only searches use credits. Outreach, tracking and agents are unlimited. [Full pricing](https://reach-ai-influencer-marketing.vercel.app/pricing).

## ◈ Use it from your agent

```bash
claude mcp add --transport http reachai https://reach-ai-influencer-marketing.vercel.app/api/mcp
```

Claude or ChatGPT: **Settings → Connectors → Add custom connector**, same address. Sending, agreeing and paying always wait for you. [Docs](https://reach-ai-influencer-marketing.vercel.app/docs/mcp).

## ◈ Build on it

`Next.js` · `FastAPI` · `LangGraph` · `Inngest` · `Postgres + pgvector` · `Jev` · `Claude via Vercel AI Gateway` · `Gmail API` · `MCP` · `Clerk` · `Dodo Payments`

```bash
cd backend && pip install -r requirements-dev.txt && cp .env.example .env
make dev            # migrations, API, Inngest
pytest tests -q     # no live API calls

cd frontend && npm install && npm run dev
```

## ◈ Proof

Measured, not estimated. Methods and raw data are linked.

| | Before | Now |
|---|---|---|
| Time to a shortlist | 4+ min | **~16 s** YouTube · **~80 s** all four |
| AI cost per search | ~$5.00 | **< $0.01** |
| AI cost per reply (9 models tested) | $0.0045 | **$0.0003** |
| Wrong emails sent (60 test conversations) | — | **0** |
| First page load after idle | 7.7 s | **0.6 s** |
| Automated tests | 233 | **653** |

```mermaid
xychart-beta
  title "AI cost per reply (USD) · Claude Haiku 5.5 chosen"
  x-axis ["Claude Sonnet 5.5", "GPT-5.4 mini", "GPT-5 mini", "Claude Haiku 5.5"]
  y-axis "USD" 0 --> 0.005
  bar [0.0045, 0.0008, 0.0005, 0.0003]
```

**See more:** [model benchmarks](docs/MODEL_BENCHMARKS.md) · [speed benchmark](backend/scripts/bench/) · [pitch evals](backend/OUTREACH_EVALUATION.md) · [roadmap](docs/ROADMAP.md) · [design](docs/TECHNICAL_SPEC.md) · [changelog](https://reach-ai-influencer-marketing.vercel.app/docs/changelog)

<sub>Built by <a href="https://github.com/Srijan76-code">Srijan Patel</a></sub>
