<h1>Reach AI</h1>

**Influencer marketing for founders who don't have a marketing team.**

Find the influencers who will sell your product, know the right price to pay, and reach them from your Gmail.

[Website](https://reach-ai-influencer-marketing.vercel.app) · [Live demo](https://reach-ai-influencer-marketing.vercel.app/demo) · [Docs](https://reach-ai-influencer-marketing.vercel.app/docs) · [Use it from your AI](#-use-it-from-your-ai) · [How it works](#-how-it-works) · [Pricing](https://reach-ai-influencer-marketing.vercel.app/pricing)

<table>
  <tr>
    <td width="25%"><img src="docs/assets/icons/search.svg" width="24" alt=""><br><b>4 platforms in one search</b><br><sub>YouTube, X, Instagram and LinkedIn at the same time</sub></td>
    <td width="25%"><img src="docs/assets/icons/tag.svg" width="24" alt=""><br><b>The right price</b><br><sub>Know what each influencer is worth before you pay</sub></td>
    <td width="25%"><img src="docs/assets/icons/message.svg" width="24" alt=""><br><b>Outreach on autopilot</b><br><sub>Emails, follow-ups and replies from your own Gmail</sub></td>
    <td width="25%"><img src="docs/assets/icons/bolt.svg" width="24" alt=""><br><b>Runs inside your AI</b><br><sub>Claude, ChatGPT or Cursor, connected in one command</sub></td>
  </tr>
</table>

## ◈ Why Reach AI

Built for solo founders. Other tools hand you a database. Reach AI hands you the right people, and does the work.

| The problem | How Reach AI fixes it |
|---|---|
| **Too many names, not enough fit.**<br>You get thousands of influencers and still have to pick. | **Only the few who fit.** It reads what each one actually posts and who watches them. You get a short list, with the reason each one made it. |
| **No time to run a campaign.**<br>Emails, follow-ups and haggling eat your week. | **It runs the campaign for you.** It writes from your Gmail, follows up and negotiates. You just say yes to the deal. |
| **Can you trust the AI?**<br>One wrong price or made-up promise costs you money. | **Nothing wrong goes out.** Every email is checked twice and never offers more than your budget. If it isn't sure, it asks you. |
| **Your AI assistant can't help.**<br>Claude and ChatGPT can't find or contact influencers. | **Run it all from Claude or ChatGPT.** Ask *"find creators for my app and write to the best five"* and it does. You approve before anything is sent. |

## ◈ What you can do

| | |
|---|---|
| <img src="docs/assets/icons/search.svg" width="18" alt=""> **Find** | Influencers ranked by how well their content fits your product, not by follower count. |
| <img src="docs/assets/icons/tag.svg" width="18" alt=""> **Price** | A fair price for each one, so you know what to offer. |
| <img src="docs/assets/icons/message.svg" width="18" alt=""> **Reach out** | A personal first email sent from your Gmail, then follow-ups and replies. |
| <img src="docs/assets/icons/chart.svg" width="18" alt=""> **Track** | Each post found on its own, with its views, clicks and signups. |
| <img src="docs/assets/icons/card.svg" width="18" alt=""> **Pay** | Who you owe and how much. You pay them, then record it in one click. |

**Also built in**

| | |
|---|---|
| <img src="docs/assets/icons/shield.svg" width="18" alt=""> **Reply agent** | Answers influencers and negotiates for you. It never offers more than your limit. |
| <img src="docs/assets/icons/clock.svg" width="18" alt=""> **Autopilot** | Sends emails and follow-ups on its own. Agreeing a price is always your call. |
| <img src="docs/assets/icons/message.svg" width="18" alt=""> **Share a shortlist** | Send a link to a co-founder. They can give each influencer a 👍 or 👎 without signing up. |

## ◈ Use it from your AI

Reach AI works inside the AI assistant you already use. Connect it once, then just ask.

```bash
claude mcp add --transport http reachai https://reach-ai-influencer-marketing.vercel.app/api/mcp
```

In **Claude** or **ChatGPT**: Settings → Connectors → Add custom connector, and paste the same address. Then sign in with your Reach AI account. No API key needed.

| Ask your AI | What happens |
|---|---|
| *"Find YouTube creators for my invoicing app in India."* | It creates the campaign, tells you the cost, and starts the search once you say yes. |
| *"Show me the top 10 and save the best three."* | You get the ranked table with fair prices, and the three go on your shortlist. |
| *"Write first emails to my shortlist."* | Your AI writes each one in your voice. Reach AI checks each one and saves it as a draft for you to send. |
| *"Who replied, and who do I still need to pay?"* | A summary of new replies, where each deal stands, late posts and payments due. |

<table>
  <tr>
    <td width="33%"><b>19 tools</b><br><sub>Search, shortlist, drafts, inbox, deals and results</sub></td>
    <td width="33%"><b>$0 to write emails</b><br><sub>Your AI writes them, not ours</sub></td>
    <td width="33%"><b>You stay in control</b><br><sub>Sending, agreeing a price or paying always waits for you</sub></td>
  </tr>
</table>

Works with Claude, ChatGPT, Cursor, Claude Code, Codex and VS Code. [Setup guide](https://reach-ai-influencer-marketing.vercel.app/docs/mcp).

## ◈ How it works

**1. Finding influencers.** Every platform is searched at the same time. Cheap checks rule most people out first, so AI is only used on the few who make the shortlist.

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

**2. Reaching out.** AI writes every message. Code keeps the price within your limit, and a second AI check catches anything made up. If something looks wrong, the message waits for you.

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

**4. Tracking runs by itself every day.** You never paste links or check posts by hand.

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

1. **Cheap checks first, AI last.** Plain code and statistics rule out most influencers before any AI is used. That's why a search costs less than one US cent in AI.
2. **Numbers come from code, never from AI.** Scores, prices and dates are all calculated, so they can't be made up.
3. **AI writes, but it doesn't get the last word.** A second AI checks every message for anything invented, and code enforces your price limit. If a check fails, the message waits for you.

## ◈ Build on it

`Next.js` · `FastAPI` · `LangGraph` · `Inngest` · `Postgres + pgvector` · `Jev` · `Claude via Vercel AI Gateway` · `Gmail API` · `MCP` · `Clerk` · `Dodo Payments`

```bash
cd backend && pip install -r requirements-dev.txt && cp .env.example .env
make dev            # database migrations, API and Inngest
pytest tests -q     # runs offline, no live API calls

cd frontend && npm install && npm run dev
```

## ◈ Proof

- **How we chose the AI models:** 9 models tried on the same real tasks, compared on cost, speed and mistakes. [Model tests](docs/MODEL_BENCHMARKS.md)
- **How we made it fast:** every slow page measured before and after the fix. [Speed tests](backend/scripts/bench/) · [Results](docs/benchmarks/2026-11-04-read-endpoints/)
- **How we check email quality:** 28 test cases every email change has to pass. [Email tests](backend/OUTREACH_EVALUATION.md)

<sub>Built by <a href="https://github.com/Srijan76-code">Srijan Patel</a></sub>
