<div align="center">
  <br>
  <h1>Reach AI</h1>
  <p><strong>Influencer marketing for founders without a marketing team.</strong><br>
  Find the influencers who will sell your product, know what to pay them, reach them and track what they bring, from one brief.</p>
  <p>
    <a href="#-what-you-can-do">Features</a> ·
    <a href="#-how-it-works">How it works</a> ·
    <a href="#-pricing-and-roi">Pricing</a> ·
    <a href="#-proof">Proof</a> ·
    <a href="#-use-it-from-your-agent">Agents</a> ·
    <a href="#-build-on-it">Build on it</a> ·
    <a href="https://reach-ai-influencer-marketing.vercel.app/docs">Docs</a> ·
    <a href="https://reach-ai-influencer-marketing.vercel.app/demo">Live demo</a>
  </p>
</div>

<table align="center">
  <tr>
    <td align="center" width="25%"><img src="docs/assets/icons/search.svg" width="28" alt=""><br><b>4 platforms at once</b><br><sub>YouTube, X, Instagram, LinkedIn</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/tag.svg" width="28" alt=""><br><b>Fair price</b><br><sub>for every influencer</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/message.svg" width="28" alt=""><br><b>$0 outreach</b><br><sub>from your own Gmail, on autopilot</sub></td>
    <td align="center" width="25%"><img src="docs/assets/icons/card.svg" width="28" alt=""><br><b>From $12/month</b><br><sub>vs $199–600 for databases</sub></td>
  </tr>
</table>

## ◈ The problem

- **Finding the right influencers takes days**, and follower counts don't tell you if *your* buyers watch them.
- **Nobody knows a fair price.** One sponsored post costs **$200–2,000**.
- **The tools are built for marketing teams**: **$199–600 a month**, often yearly, and you still write every email and chase every post.

**Reach AI** turns one brief into the influencers who fit, a fair price for each, the conversation with each, and the results.

## ◈ What you can do

```mermaid
flowchart LR
  B([Your brief]) --> D
  subgraph D [1 · Discover]
    d1[4 platforms in parallel<br/>ranked by fit]
  end
  subgraph P [2 · Price]
    p1[Fair price<br/>+ expected clicks]
  end
  subgraph R [3 · Reach]
    r1[Pitches, follow-ups, replies<br/>from your Gmail]
  end
  subgraph T [4 · Track]
    t1[Posts found daily<br/>views, clicks, signups]
  end
  subgraph Y [5 · Pay]
    y1[See who's due<br/>record each payment]
  end
  D --> P --> R --> T --> Y
```

| | You get | In numbers |
|---|---|---|
| <img src="docs/assets/icons/search.svg" width="18" alt=""> **Discover** | Influencers ranked by how well their content fits **your** product, not by followers. YouTube, X, Instagram and LinkedIn searched at the same time, one person matched across platforms | **~16 s** on YouTube · all four in **~80 s** |
| <img src="docs/assets/icons/tag.svg" width="18" alt=""> **Price** | A fair price range, typical views, engagement and expected clicks, with a breakdown of why each one scored as it did | Every influencer |
| <img src="docs/assets/icons/message.svg" width="18" alt=""> **Reach** | Emails found from free public sources, a personal first message each, follow-ups and replies sent from **your own Gmail** on autopilot. Agreeing a price always waits for you | **$0** to write · **40** new emails a day |
| <img src="docs/assets/icons/chart.svg" width="18" alt=""> **Track** | A tracking link and promo code per influencer, their posts found every day, views, clicks and signups against the forecast, and who to rebook | Automatic |
| <img src="docs/assets/icons/shield.svg" width="18" alt=""> **Pay** | Who is due and how much, then a record of each payment. Reach AI never moves money | One click |
| <img src="docs/assets/icons/bolt.svg" width="18" alt=""> **Agents** | Use Reach AI from Claude, ChatGPT, Cursor or Claude Code: find influencers, draft pitches, check your inbox | **19** tools · **1** command |

**Also in the app:** share a shortlist with a link (reviewers can 👍/👎 without an account) · compare up to 4 influencers · flags for competitor sponsors, unusual engagement and big claims · add an influencer by channel link · credits refunded if a search finds fewer than 10.

What's live today: **[roadmap](docs/ROADMAP.md)** · **[changelog](https://reach-ai-influencer-marketing.vercel.app/docs/changelog)**.

## ◈ How it works

**Finding influencers.** Every platform is searched in parallel. Cheap checks run first; AI only writes for the influencers on the shortlist.

```mermaid
flowchart TD
  A([Your brief]) --> S[Plan the search<br/>AI, once per brief]
  S --> Y[YouTube] & X[X] & L[LinkedIn] & I[Instagram]
  Y & X & L & I --> C{Right size<br/>and country?}
  C -- no --> Z[Skipped, costs nothing more]
  C -- yes --> M[Measure views,<br/>engagement, activity]
  M --> J[Judge fit and risk<br/>Jev]
  J --> F[Score and fair price<br/>in code]
  F --> P[One person,<br/>all their accounts]
  P --> W([Shortlist, with a checked reason for each])
```

**Reaching out.** The AI writes, code enforces the limits, Jev checks every message before it goes.

```mermaid
flowchart LR
  A([Start outreach]) --> G[Personal first message<br/>from their real posts]
  G --> V{Passes the<br/>checks?}
  V -- no --> H[Held for you]
  V -- yes --> S[Sent from your Gmail]
  S --> R{They reply?}
  R -- no --> F[Follow-up, written<br/>from their latest post]
  R -- yes --> Q[Reply agent answers<br/>price within hard limits]
  Q --> K{They accept?}
  K -- yes --> U([You click Agree])
  R -- opt-out --> X([Everything stops])
```

**After the deal.**

```mermaid
sequenceDiagram
  participant F as You
  participant R as Reach AI
  participant I as Influencer
  F->>R: Agree price, posts and dates
  R->>I: Confirmation with their link and code
  I->>I: Posts
  R->>R: Finds the post every day
  R->>F: Views, clicks and signups vs forecast
  R->>F: Due for payment
  F->>I: Pay
  F->>R: Mark paid
```

## ◈ Pricing and ROI

| Plan | Price | Searches / month | |
|---|---|---|---|
| Free | $0 | 3 | + 5 welcome credits |
| Solo | **$12** · ₹499 | 25 | Unused credits roll over a month |
| Pro | **$29** · ₹1,299 | 80 | Unused credits roll over a month |
| Packs | **$8** for 10 · **$20** for 30 | — | Never expire |

One credit is one YouTube search. X costs 3, Instagram 4, LinkedIn 8, because their data costs more. **Only searches use credits:** outreach, replies, tracking and agents are unlimited. A search that finds fewer than 10 influencers is refunded.

```mermaid
xychart-beta
  title "Monthly price (USD)"
  x-axis ["Creator databases (low)", "Creator databases (high)", "Reach AI Solo"]
  y-axis "USD" 0 --> 650
  bar [199, 600, 12]
```

**One deal pays for a year** (illustrative): an influencer quotes **$800**, Reach AI shows a fair range of **$450–600**, you pay about **$600**: **about $200 saved, more than a year of Solo.**

## ◈ Proof

Every number is measured. Method and raw data are linked.

| | Before | Now |
|---|---|---|
| AI cost per search (14 production searches) | ~$5.00 | **< $0.01** (median $0.0016) |
| Time to a shortlist | 4+ minutes | **~16 s** on YouTube · **~80 s** on all four platforms |
| AI cost per reply (9 models tested) | $0.0045 (top model) | **$0.0003**, 15× cheaper at near-equal quality, 0 inventions |
| Wrong emails sent by the reply agent (60 simulated conversations) | — | **0** |
| Influencers marked as a safety risk (72 re-judged; tutorials no longer count) | 13 | **5** |
| First page load after idle | 7.7 s | **0.6 s** |
| Campaign list with 10 users at once | 742 ms | **153 ms** |
| Size or country limits broken (3 briefs, blind-rated) | 5 | **0** |
| Automated tests (no live API calls) | 233 | **653** |

```mermaid
xychart-beta
  title "AI cost per reply (USD, lower is better)"
  x-axis ["Claude Sonnet 5.5", "GPT-5.4 mini", "GPT-5 mini", "Claude Haiku 5.5 (chosen)"]
  y-axis "USD" 0 --> 0.005
  bar [0.0045, 0.0008, 0.0005, 0.0003]
```

How: costs are logged on every paid call; every model and prompt was chosen in a live test where code checks the exact rules and Jev scores what needs judgment ([model benchmarks](docs/MODEL_BENCHMARKS.md), [scripts](backend/scripts/benchmarks/)); speed was found with `EXPLAIN ANALYZE` and connection counters, then re-measured with the same [benchmark](backend/scripts/bench/) ([raw results](docs/benchmarks/2026-11-04-read-endpoints/)); quality was rated blind. Pitch quality has a 28-case [eval suite](backend/OUTREACH_EVALUATION.md), and 92 hardening tests cover double sends, price fuzzing and outages.

## ◈ Use it from your agent

Reach AI runs an MCP server. Add it in one command and sign in with your Reach AI account:

```bash
claude mcp add --transport http reachai https://reach-ai-influencer-marketing.vercel.app/api/mcp
```

In Claude or ChatGPT: **Settings → Connectors → Add custom connector** and paste the same address. Your agent finds influencers, writes pitches in your voice (checked by Reach AI, at no AI cost to you), and reads your inbox and results. Sending a message, agreeing a price or recording a payment always waits for you in the app. [Docs](https://reach-ai-influencer-marketing.vercel.app/docs/mcp).

## ◈ Build on it

`Next.js` · `FastAPI` · `LangGraph` · `Inngest` · `PostgreSQL + pgvector` · `Jev` · `Claude Haiku via Vercel AI Gateway` · `Gmail API` · `MCP` · `Clerk` · `Dodo Payments` · `Vercel`

```bash
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt && cp .env.example .env   # add your keys
make dev                                                       # migrations, API, Inngest
pytest tests -q                                                # no live API calls

cd frontend && npm install && npm run dev
```

| Start here | |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Rules for changing the code |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Every feature, its status and files |
| [`docs/TECHNICAL_SPEC.md`](docs/TECHNICAL_SPEC.md) | The full design and decisions |
| [`docs/MODEL_BENCHMARKS.md`](docs/MODEL_BENCHMARKS.md) | How every model and prompt was chosen |
| [`docs/UI_GUIDE.md`](docs/UI_GUIDE.md) | One look across every page |

<br>
<div align="center"><sub>Built by <a href="https://github.com/Srijan76-code">Srijan Patel</a></sub></div>
