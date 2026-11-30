<h1>Reach AI</h1>

**Influencer marketing for founders who don't have a marketing team.**

Tell Reach AI what you sell and who buys it. It finds the influencers your buyers actually watch, tells you what each one should cost, writes to them from your Gmail, and shows you what every post brought in.

[Website](https://reach-ai-influencer-marketing.vercel.app) · [Live demo](https://reach-ai-influencer-marketing.vercel.app/demo) · [Docs](https://reach-ai-influencer-marketing.vercel.app/docs) · [How it works](#-how-it-works) · [Architecture](#-architecture) · [Proof](#-proof)

<table>
  <tr>
    <td width="25%"><img src="docs/assets/icons/search.svg" width="24" alt=""><br><b>4 platforms at once</b><br><sub>YouTube, X, Instagram and LinkedIn, searched in parallel</sub></td>
    <td width="25%"><img src="docs/assets/icons/card.svg" width="24" alt=""><br><b>Under 1¢ of AI per search</b><br><sub>Cheap checks run first, AI only at the end</sub></td>
    <td width="25%"><img src="docs/assets/icons/shield.svg" width="24" alt=""><br><b>0 wrong emails</b><br><sub>The reply agent checks itself before sending</sub></td>
    <td width="25%"><img src="docs/assets/icons/bolt.svg" width="24" alt=""><br><b>Works from your AI</b><br><sub>Claude, ChatGPT or Cursor, in one command</sub></td>
  </tr>
</table>

## ◈ What you can do

| | What it does for you |
|---|---|
| <img src="docs/assets/icons/search.svg" width="18" alt=""> **Find** | Ranks influencers by how well their content fits your product, not by follower count. |
| <img src="docs/assets/icons/tag.svg" width="18" alt=""> **Price** | Shows a fair price for each one, so you know when a quote is too high. |
| <img src="docs/assets/icons/message.svg" width="18" alt=""> **Reach out** | Writes a personal first email and sends it from your Gmail, then handles follow-ups and replies. |
| <img src="docs/assets/icons/chart.svg" width="18" alt=""> **Track** | Finds each post on its own and counts the views, clicks and signups it brought. |
| <img src="docs/assets/icons/card.svg" width="18" alt=""> **Pay** | Shows who you owe and how much. You pay them, then record it in one click. |

**Also built in**

| | |
|---|---|
| <img src="docs/assets/icons/shield.svg" width="18" alt=""> **Reply agent** | Answers influencers for you and negotiates within your budget. It never offers more than your limit. |
| <img src="docs/assets/icons/clock.svg" width="18" alt=""> **Autopilot** | Sends emails and follow-ups on its own. Agreeing a price is always your call. |
| <img src="docs/assets/icons/message.svg" width="18" alt=""> **Share a shortlist** | Send a link to a co-founder. They can give each influencer a 👍 or 👎 without signing up. |
| <img src="docs/assets/icons/bolt.svg" width="18" alt=""> **Use it from your AI** | Ask Claude, ChatGPT or Cursor to find influencers or draft emails for you. [How to connect](#-use-it-from-your-ai) |

## ◈ How it works

**1. Finding influencers.** Every platform is searched at the same time. Most people are ruled out by cheap checks, so AI is only used on the few who make the shortlist.

```mermaid
flowchart LR
  A([Your brief]) --> S[Plan what to search]
  S --> Y[YouTube] & X[X] & I[Instagram] & L[LinkedIn]
  Y & X & I & L --> C{Right size and<br/>right country?}
  C -- no --> Z[Left out]
  C -- yes --> J[Check their numbers<br/>and if they fit]
  J --> F[Give a score<br/>and a fair price]
  F --> W([Your shortlist])
```

**2. Reaching out.** AI writes every message. Code makes sure the price stays within your limit, and a second AI check catches anything made up. If something looks wrong, it waits for you instead of going out.

```mermaid
flowchart LR
  A([Start outreach]) --> G[Write a personal<br/>first email]
  G --> V{Does it pass<br/>the checks?}
  V -- no --> H[Waits for you]
  V -- yes --> S[Sent from your Gmail]
  S --> R{Did they reply?}
  R -- no --> F[Send a follow-up]
  R -- yes --> Q[Reply agent answers<br/>and negotiates]
  R -- unsubscribe --> X([Stop writing to them])
  Q --> K([You agree the price])
```

**3. After you agree a deal.**

```mermaid
flowchart LR
  A([You agree a price]) --> C[They get your terms,<br/>a tracking link and a promo code]
  C --> P[They post]
  P --> T[Reach AI tracks<br/>the post every day]
  T --> D[Shows the payment<br/>as due]
  D --> Y[You pay them]
  Y --> M([You mark it paid])
```

**4. Tracking runs by itself every day.** You don't paste links or check posts by hand.

```mermaid
flowchart LR
  A([Deal agreed:<br/>link + promo code]) --> P[Finds their post<br/>by your link or code]
  P --> V[Saves the views<br/>every day]
  V --> C[Reads the comments<br/>3 days after it goes live]
  V --> S[Counts signups from<br/>your site, store or by hand]
  C & S --> R([Results vs forecast:<br/>rebook, keep or skip])
  A -. nothing posted by the due date .-> L[Sends them a reminder]
```

## ◈ Architecture

```mermaid
flowchart LR
  subgraph In [Where you use it]
    W[Web app<br/>Next.js + Clerk]
    G[Your AI assistant<br/>through MCP]
  end
  subgraph Core [Backend · FastAPI]
    I[Inngest<br/>runs jobs that survive crashes,<br/>plus the daily tracking]
    L[LangGraph<br/>search, outreach<br/>and the reply agent]
  end
  subgraph Out [Outside services]
    P[YouTube, X,<br/>Instagram, LinkedIn]
    J[Jev<br/>yes/no judgments]
    M[AI gateway<br/>Claude Haiku, with backups]
    E[Gmail API]
  end
  DB[(Postgres + pgvector)]
  W & G --> Core
  I --> L
  L --> P & J & M & E
  Core <--> DB
```

Three rules shape the whole system:

1. **Cheap checks first, AI last.** Plain code and statistics rule out most influencers before any AI is used. That's why a search costs less than a cent.
2. **Numbers come from code, never from AI.** Scores, prices and dates are all calculated, so they can't be made up.
3. **AI writes, but it doesn't get the last word.** A second AI checks every message for anything invented, and code enforces your price limit. If a check fails, the message waits for you.

## ◈ Pricing

| Plan | Price | Searches a month |
|---|---|---|
| Free | $0 | 3, plus 5 welcome credits |
| Solo | **$12** (₹499) | 25 |
| Pro | **$29** (₹1,299) | 80 |
| Extra credits | **$8** for 10, **$20** for 30 | They never expire |

You only pay for searches. Emails, replies, tracking and the AI connection are unlimited. [See full pricing](https://reach-ai-influencer-marketing.vercel.app/pricing).

## ◈ Use it from your AI

Add Reach AI to Claude Code with one command, then sign in with your Reach AI account:

```bash
claude mcp add --transport http reachai https://reach-ai-influencer-marketing.vercel.app/api/mcp
```

In Claude or ChatGPT, go to **Settings → Connectors → Add custom connector** and paste the same address. Your AI can search, shortlist and draft emails. Sending an email, agreeing a price or recording a payment always waits for you to confirm in Reach AI. [Setup guide](https://reach-ai-influencer-marketing.vercel.app/docs/mcp).

## ◈ Build on it

`Next.js` · `FastAPI` · `LangGraph` · `Inngest` · `Postgres + pgvector` · `Jev` · `Claude via Vercel AI Gateway` · `Gmail API` · `MCP` · `Clerk` · `Dodo Payments`

```bash
cd backend && pip install -r requirements-dev.txt && cp .env.example .env
make dev            # database migrations, API and Inngest
pytest tests -q     # runs offline, no live API calls

cd frontend && npm install && npm run dev
```

## ◈ Proof

Every number below was measured on the real product, not estimated.

| | Before | Now |
|---|---|---|
| Time to get a shortlist | 4+ minutes | **~16 s** on YouTube, **~80 s** on all four platforms |
| AI cost of one search | ~$5.00 | **under $0.01** |
| AI cost of one reply (best of 9 models tested) | $0.0045 | **$0.0003** |
| Wrong emails sent in 60 test conversations | — | **0** |
| First page load after the app was idle | 7.7 s | **0.6 s** |
| Automated tests | 233 | **653** |

```mermaid
xychart-beta
  title "AI cost of one reply (USD) · Claude Haiku 5.5 was chosen"
  x-axis ["Claude Sonnet 5.5", "GPT-5.4 mini", "GPT-5 mini", "Claude Haiku 5.5"]
  y-axis "USD" 0 --> 0.005
  bar [0.0045, 0.0008, 0.0005, 0.0003]
```

How each number was measured: [AI model tests](docs/MODEL_BENCHMARKS.md) · [speed tests](backend/scripts/bench/) · [speed test results](docs/benchmarks/2026-11-04-read-endpoints/) · [email quality tests](backend/OUTREACH_EVALUATION.md)

<sub>Built by <a href="https://github.com/Srijan76-code">Srijan Patel</a></sub>
