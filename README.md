<h1>Reach AI</h1>

**Influencer marketing that pays off, for founders without a marketing team.**

Find the influencers your buyers actually follow, pay them a fair price, and see the signups every post brings.

[Website](https://reach-ai-influencer-marketing.vercel.app) · [Live demo](https://reach-ai-influencer-marketing.vercel.app/demo) · [Docs](https://reach-ai-influencer-marketing.vercel.app/docs) · [Why Reach AI](#-why-reach-ai) · [How it works](#-how-it-works) · [Pricing](https://reach-ai-influencer-marketing.vercel.app/pricing)

<table>
  <tr>
    <td width="25%"><img src="docs/assets/icons/search.svg" width="24" alt=""><br><b>4 platforms, one search</b><br><sub>YouTube, X, Instagram and LinkedIn at the same time</sub></td>
    <td width="25%"><img src="docs/assets/icons/tag.svg" width="24" alt=""><br><b>A fair price</b><br><sub>Know what each influencer is worth before you pay</sub></td>
    <td width="25%"><img src="docs/assets/icons/chart.svg" width="24" alt=""><br><b>Know what each post brought</b><br><sub>Views, clicks and signups for every influencer</sub></td>
    <td width="25%"><img src="docs/assets/icons/bolt.svg" width="24" alt=""><br><b>Runs inside your AI</b><br><sub>Claude, ChatGPT or Cursor, connected in one command</sub></td>
  </tr>
</table>

## ◈ Why Reach AI

Founders who try influencer marketing tell the same story: they paid, the post went up, and nothing happened. Reach AI is built to fix that.

| The problem | How Reach AI fixes it |
|---|---|
| **You pay, then hope it works.**<br>Most posts never bring a single signup. | **Know before you pay.** Each influencer comes with the clicks to expect. After the post, you see the signups it brought, and who to book again. |
| **No idea what to pay.**<br>The same post can cost $50 or $500. | **A fair price for every influencer.** The AI negotiates toward it and never goes over your limit. |
| **Your buyers are on LinkedIn and X.**<br>Most tools only search Instagram and TikTok. | **One search across YouTube, X, Instagram and LinkedIn**, ranked by what each person actually posts. |
| **Mass AI emails get deleted as spam.** | **A few personal emails**, from your Gmail, mentioning their real posts. Each one is checked before it goes out. |

## ◈ How it compares

| | Creator databases | AI outreach tools | **Reach AI** |
|---|---|---|---|
| Platforms in one search | Mostly Instagram, TikTok, YouTube | Mostly Instagram, TikTok, YouTube | **YouTube, X, Instagram and LinkedIn** |
| Tells you what to pay | A rough estimate at best | Rarely | **A fair price for every influencer** |
| Negotiates for you | No | Some, mostly for big brands | **Yes, never above your limit** |
| Shows the signups each post brought | Sales from online stores only | Rarely | **Yes, every day** |
| Price | $200–2,500 a month, often a yearly contract | $49 to $2,000+ a month, or a cut of what you pay | **From $12 a month, no contract, no cut** |

## ◈ Everything from first email to payment

| | |
|---|---|
| <img src="docs/assets/icons/search.svg" width="18" alt=""> **Find** | A short list of influencers whose posts match your product, not the ones with the most followers. |
| <img src="docs/assets/icons/tag.svg" width="18" alt=""> **Price** | A fair price for each one, so you know when a quote is too high. |
| <img src="docs/assets/icons/message.svg" width="18" alt=""> **Reach out** | Personal emails from your Gmail. Follow-ups and replies run on autopilot. |
| <img src="docs/assets/icons/shield.svg" width="18" alt=""> **Agree** | The AI negotiates within your limit. Saying yes to a deal is always your call. |
| <img src="docs/assets/icons/chart.svg" width="18" alt=""> **Track** | Each post found on its own, with its views, clicks and signups. |
| <img src="docs/assets/icons/card.svg" width="18" alt=""> **Pay** | Who you owe and how much. You pay them, then record it in one click. |

You can also share a shortlist with a co-founder by link. They give each influencer a 👍 or 👎 without signing up.

## ◈ Use it from your AI

Run your whole campaign from the AI assistant you already use. Connect it once, then just ask.

```bash
claude mcp add --transport http reachai https://reach-ai-influencer-marketing.vercel.app/api/mcp
```

In **Claude** or **ChatGPT**: Settings → Connectors → Add custom connector, and paste the same address. Then sign in with your Reach AI account. No API key needed.

| Ask your AI | What happens |
|---|---|
| *"Find YouTube creators for my invoicing app in India."* | It creates the campaign, tells you the cost, and starts the search once you say yes. |
| *"Show me the top 10 and save the best three."* | You get the ranked list with fair prices, and the three go on your shortlist. |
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

**1. Finding influencers.** Every platform is searched at the same time. Simple checks rule most people out first, so AI is only used on the few who make the shortlist.

```mermaid
flowchart LR
  A([Your brief]) --> S[Plan what to search]
  S --> Y[YouTube] & X[X] & I[Instagram] & L[LinkedIn]
  Y & X & I & L --> C{Right size and<br/>right country?}
  C -- no --> Z[Left out]
  C -- yes --> J[Read their posts,<br/>check who watches]
  J --> F[Give a score<br/>and a fair price]
  F --> W([Your shortlist])
```

**2. Reaching out.** AI writes every email. It can never offer more than your limit, and a second check catches anything made up. If something looks wrong, the email waits for you.

```mermaid
flowchart LR
  A([Start outreach]) --> G[Write a personal<br/>first email]
  G --> V{Does it pass<br/>the checks?}
  V -- no --> H[Waits for you]
  V -- yes --> S[Sent from your Gmail]
  S --> R{Did they reply?}
  R -- no --> F[Send a follow-up]
  R -- yes --> Q[AI answers<br/>and negotiates]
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
