<h1>Reach AI</h1>

**Influencer marketing that pays off, for founders without a marketing team.**

Find the influencers your buyers actually follow, pay them a fair price, and see the signups every post brings.

[Website](https://reach-ai-influencer-marketing.vercel.app) · [Live demo](https://reach-ai-influencer-marketing.vercel.app/demo) · [Docs](https://reach-ai-influencer-marketing.vercel.app/docs) · [Why Reach AI](#-why-reach-ai) · [How it works](#-how-it-works) · [Pricing](https://reach-ai-influencer-marketing.vercel.app/pricing)

<table>
  <tr>
    <td width="50%"><img src="docs/assets/icons/search.svg" width="16" alt=""> &nbsp;<b>YouTube, X, Instagram and LinkedIn</b> in one search</td>
    <td width="50%"><img src="docs/assets/icons/tag.svg" width="16" alt=""> &nbsp;<b>A fair price</b> for every influencer</td>
  </tr>
  <tr>
    <td><img src="docs/assets/icons/chart.svg" width="16" alt=""> &nbsp;<b>Signups per post</b>, tracked every day</td>
    <td><img src="docs/assets/icons/bolt.svg" width="16" alt=""> &nbsp;<b>Runs inside Claude or ChatGPT</b></td>
  </tr>
</table>

## ◈ Why Reach AI

**Most influencer posts never bring a single signup.** Founders pay, the post goes up, and nothing happens. Reach AI fixes the five reasons why.

<table>
  <tr><th width="50%">Why it fails</th><th width="50%">What Reach AI does</th></tr>
  <tr><td><b>Wrong audience.</b> Their followers aren't your buyers.</td><td><b>Fit, not follower count.</b> It reads what each person posts and who watches them.</td></tr>
  <tr><td><b>Overpaying.</b> The same post can cost $50 or $500.</td><td><b>A fair price for each one.</b> The AI negotiates toward it, never above your limit.</td></tr>
  <tr><td><b>Wrong platforms.</b> B2B buyers are on LinkedIn and X. Most tools aren't.</td><td><b>All four in one search:</b> YouTube, X, Instagram and LinkedIn.</td></tr>
  <tr><td><b>Ignored emails.</b> Creators delete mass AI pitches as spam.</td><td><b>A few personal emails</b> from your Gmail, about their real posts.</td></tr>
  <tr><td><b>No idea what worked.</b> You can't see which post brought signups.</td><td><b>Signups per post</b>, tracked daily, so you know who to book again.</td></tr>
</table>

## ◈ How it compares

| | **Reach AI** | Modash | Upfluence | AhaCreator | Stormy |
|---|---|---|---|---|---|
| YouTube, X, Instagram **and** LinkedIn | ✅ | ❌ No X or LinkedIn | ❌ No X or LinkedIn | ❌ No X or LinkedIn | ❌ No X or LinkedIn |
| A fair price for each influencer | ✅ | ❌ | Estimate only | — | — |
| AI negotiates, never above your limit | ✅ | ❌ | Claimed, no limit shown | ✅ | ✅ |
| Signups per post | ✅ | ❌ | Store sales only | — | ❌ |
| Starting price | **$12 / month** | $199 / month, billed yearly | ~$18k / year, 12-month contract | Demo only, fee per deal | ~$100 / month |

<sub>From each company's public pages and reviews, November 2026. — means not stated publicly.</sub>

## ◈ From first email to payment

```mermaid
flowchart TB
  subgraph S1 [" "]
    direction LR
    F["🔍 <b>Find</b><br/>Influencers whose posts<br/>match your product"] --> P["🏷️ <b>Price</b><br/>A fair price<br/>for each one"] --> R["✉️ <b>Reach out</b><br/>Personal emails<br/>from your Gmail"]
  end
  subgraph S2 [" "]
    direction LR
    A["🤝 <b>Agree</b><br/>The AI negotiates,<br/>you say yes"] --> T["📈 <b>Track</b><br/>Views, clicks and<br/>signups, every day"] --> Y["💳 <b>Pay</b><br/>See who you owe,<br/>record it in one click"]
  end
  S1 --> S2
  style S1 fill:none,stroke:none
  style S2 fill:none,stroke:none
```

## ◈ Use it from your AI

Connect once, then run your campaign by just asking.

```bash
claude mcp add --transport http reachai https://reach-ai-influencer-marketing.vercel.app/api/mcp
```

> *"Find YouTube creators for my invoicing app in India."*<br>
> *"Write first emails to my top five."*<br>
> *"Who replied, and who do I still need to pay?"*

Your AI writes the emails, so writing costs you nothing. Sending, agreeing a price or paying always waits for you.

Works with Claude, ChatGPT, Cursor, Codex and VS Code. In Claude or ChatGPT, add it under **Settings → Connectors**. [Setup guide](https://reach-ai-influencer-marketing.vercel.app/docs/mcp)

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
