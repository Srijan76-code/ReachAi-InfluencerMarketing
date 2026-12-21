# ReachAI: guide for coding agents

ReachAI is an end-to-end creator marketing app for startup and solo founders. It finds the creators who will convert, shows a fair price for each one, runs outreach, tracks posts and results, and records payments.

## Read these first, in this order
1. **`docs/ROADMAP.md`**: every feature, its status (done / in progress / next / later), where its spec is, and which files it touches. **Start here. Pick the first `next` item unless the user says otherwise.**
2. **`docs/TECHNICAL_SPEC.md`**: the full design. Each roadmap item links to its section (§).
3. `backend/OUTREACH_EVALUATION.md`: how the outreach eval suite works.
4. **`docs/DESIGN_SYSTEM.md`** before building or changing any marketing section (tokens, the handwriting sketch, the scroll clock, the section recipe, the Definition of Done, the log of problems already solved). **`docs/UI_GUIDE.md`** for app pages (shared controls). For landing-page animation, also `docs/ANIMATION_GUIDE.md`.
   **Landing page work: read `docs/plans/landing-design-handoff.md` first** (owner's decisions, what was rejected, how the owner works, how to test with `frontend/scripts/landing-check.cjs`), then `docs/DESIGN_PRINCIPLES.md` and `docs/LANDING_PAGE.md`.
5. **`docs/MODEL_BENCHMARKS.md`** before changing a model or a prompt: how each was chosen, with the tests to rerun (`backend/scripts/benchmarks/`).

## Keep the user docs true (required)
The public docs live in `frontend/content/docs/*.mdx` (Fumadocs, served at `/docs`, linked from the in-app navbar).
- **Every time you ship a user-visible change, update the matching docs page and add an entry to `frontend/content/docs/changelog.mdx`** (newest date at the top, plain words, what changed for the user).
- New page? Add it to `frontend/content/docs/meta.json` so it appears in the sidebar.
- Only document what actually works. Things that are built but not wired in go under "Behind the scenes" or "Coming soon", never as shipped.
- Run `cd frontend && npm run build` to check the docs compile.

## Keep the roadmap true (required)
- When you **start** an item, set its status to `in progress` and add your branch name.
- When you **finish**, set it to `done`, list the main files, and note anything left over as a new item.
- If you change a design decision, update the spec section **and** the decisions table in spec §0 in the same commit.
- Never leave the roadmap describing work that isn't in the code.

## Frontend design audit (required, owner's rule, Dec 2026)
Look at every frontend change the way an Apple product designer would, and **audit the final version before you call it done**. Take real screenshots (desktop 1440×900 and 1280×720, phone 390 wide, plus a recording or frames for anything that moves) and check each point. Fix what fails, and say what you checked.
- **Composition:** one clear grid; elements line up to shared edges; balance by symmetry or the rule of thirds, never by accident; the main object sits on a deliberate point (centre or a third), not wherever it fits.
- **Space:** only the spacing scale in `docs/DESIGN_PRINCIPLES.md`; equal gaps where things are equal; enough empty space around the main object; no cramped corners and no big dead areas.
- **No collisions:** nothing overlaps, crops or runs into anything else it shouldn't (text, lines, dots, canvases, fixed bars), at any of the sizes above or mid-animation. Effects stay inside their own area.
- **Hierarchy:** one obvious main thing per view; at most three type sizes; different kinds of content (a problem and its fix, a label and a value) must look clearly different.
- **Fewer, better elements:** remove anything that doesn't earn its place (extra lines, rings, borders, decoration). Minimal beats busy.
- **Depth and realism:** light, shadow and layering behave consistently; dark sections keep the dark atmosphere (soft top-corner glows); glass looks like glass.
- **Motion:** smooth at 60 fps, one easing language, motion tied to meaning; things that matter hold still long enough to be read; nothing jumps, snaps or flickers; reduced motion still works.
- **Readability and contrast:** WCAG AA for text; text never sits on busy backgrounds without help.
- **Consistency:** same tokens, fonts and patterns as the rest of the page (`docs/DESIGN_SYSTEM.md`, `docs/DESIGN_PRINCIPLES.md`, `docs/UI_GUIDE.md`).

## Repo map
```
backend/                 FastAPI + LangGraph + Inngest (Python)
  app/main.py            FastAPI app, Inngest endpoint
  app/api/routes/        campaign.py, outreach.py, saved_lead.py
  app/discovery/         Discovery graph (graph.py, nodes.py), runtime (run/resume), brief, prompts, limits
  app/platforms/         Platform adapters (base.py interface, youtube.py); each returns CreatorProfile
  app/metrics/, app/judge/   Numbers in code; Jev questions, weights and scoring
  app/creators/          Creator database (repository.py) and the nightly YouTube refresh (refresh.py)
  app/llm/               LLM client with named routes and fallback; embeddings
  app/outreach/          Pitch generation graph (generate → validate → repair → collect)
  app/outreach/runtime.py   Runs the outreach graph with Postgres checkpointer + Inngest Realtime events
  app/inngest/           Inngest client + functions (campaign/run, outreach/run, nightly refresh)
  app/models/            SQLAlchemy models; migrations in alembic/versions/
  tests/evals/           Outreach tests (deterministic) + LangSmith eval runner
cli/                     `reachai` command (Node, no dependencies): device login + agent app setup. `cd cli && npm test`
frontend/                Next.js (App Router) + Clerk + Zustand + Inngest Realtime
  app/campaign/[id]/     details, leads, saved, outreach pages
  app/ListOfInfluencer/  results table + detail sheet
  components/            UI (shadcn-style in components/ui)
docs/                    ROADMAP.md, TECHNICAL_SPEC.md (internal)
frontend/content/docs/   Public user docs (MDX, served at /docs)
```

## Run and test
- Backend dev: `cd backend && make dev` (runs migrations, uvicorn on :8000, and the Inngest dev server).
- Backend tests: `cd backend && pip install -r requirements-dev.txt && pytest tests -q`. Tests must not call live APIs; use recorded fixtures. Test-only packages go in `requirements-dev.txt`, never `requirements.txt` (it's what Vercel deploys, and the bundle is already near the size limit).
- Creator-database tests also run on real Postgres + pgvector when `PG_TEST_URL` points at a **throwaway** database (it's wiped): `PG_TEST_URL=postgresql+asyncpg://postgres@localhost:5433/reachai_unit pytest tests/creators`. Without it they run on SQLite only.
- Check migrations against a real database with `alembic upgrade head` then `alembic check` (models and database must match).
- Outreach evals (LangSmith, live LLM): `cd backend && python -m tests.evals.runner --experiment-prefix <name>`.
- Frontend: `cd frontend && npm run dev`. **Before pushing any frontend change, run `npx tsc --noEmit` and `npm run build`**: Vercel fails the whole deploy on a single TypeScript error.
- Migrations: `cd backend && alembic revision --autogenerate -m "<what>"`, then `alembic upgrade head`.

## Architecture rules (do not break these)
1. **Cheap first, expensive last.** Code/API → statistics/ML → Jev → code scoring → LLM. The LLM only sees the final shortlist.
2. **Numbers live in code, never in an LLM or Jev.** Metrics, scoring, money and dates are all computed in code. One exception (decided Nov 15): the reply agent's AI chooses its offer price, and code enforces the hard limits on it (`app/replies/judge.hard_limits`).
3. **Judgments go to Jev** (TypeSafe AI): yes/no, labels, scales. One request per item with all its questions. Questions, thresholds and weights live in `app/judge/constants.py` and `questions.py` only.
4. **LLMs only write text people read** (strategy, briefs, pitches, replies), and only through `app/llm/client.py` with a named route. Never import a provider SDK in a node. Anything an LLM writes for a person is checked by Jev through the shared checked writer (`app/agents/checked_writer.py`).
5. **Every platform plugs in through the adapter interface** (`app/platforms/base.py`) and returns `CreatorProfile`. Shared nodes never contain platform-specific code.
6. **Every paid external call logs a `cost_events` row.** A run never exceeds its credit reservation.
7. **Untrusted text** (bios, posts, replies) goes in its own state field; nothing a model says can trigger a send or a payment on its own.
8. **Secrets come from env vars only.** Never print, log or commit keys.

## Conventions
- **Branches (owner, Dec 21, 2026):** `feature/<feature-name>`, named after the work: `feature/use-it-from-your-ai`, `feature/outreach-inbox`. Never `claude/...` or other tool names, no random suffixes.
- **Merge to main every time (owner, Dec 21, 2026):** when work on a feature branch is committed and pushed, merge it into `main` and push `main` straight away, without asking. Fast-forward when possible; if `main` has moved, merge it in, fix conflicts, and run `npx tsc --noEmit` and `npm run build` (frontend) or `pytest` (backend) before pushing `main`.
- **Commits and PRs:** one short line saying what changed, in plain words ("Add creator database and cache"). A short body only if needed.
- **No AI attribution anywhere:** no `Co-Authored-By` or session trailers in commits, no "generated by" footers in PRs, comments or docs, and no tool or assistant names in branch names.
- Python: async where I/O-bound, Pydantic for schemas, type hints. Keep config in constants modules, not inline.
- Ask the user before changing a decision in spec §0, adding a paid vendor, or doing anything that sends messages or moves money.
