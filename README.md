# Noel Perland — Full-stack portfolio

A portfolio featuring two standalone AI applications and a separate [browser game hub](https://noelperland.github.io/noels-game-hub/).

**Public portfolio:** https://noelperland.vercel.app/ · **Source branch:** `master` · **AI handoff:** [AGENTS.md](AGENTS.md)

## Continue on another device

Use Git and Node.js 24. For Codex, follow the [workstation setup](bloom/handoff/01-development.md#new-machine-setup) after cloning. The developer tools are optional for running the site.

```sh
git clone https://github.com/NoelPerland/portfolio.git
cd portfolio
npm ci
npm run dev
```

The homepage works without secrets. For the legacy AI routes, copy `.env.example` to `.env.local` and configure server variables from your authorized hosting account. Never copy secrets into Git or chat. Run `npm test`, `npm run typecheck` and `npm run build` before release.

## Connected projects

| Project | Live app | Source |
| --- | --- | --- |
| Bloomdrift | [Play](https://noelperland.vercel.app/bloomdrift.html) | [Source and AI handoff](bloom/README.md) |
| Nordlink | [Network dashboard](https://noelperland.vercel.app/nordlink) | [Nordlink source](https://github.com/NoelPerland/nordlink) |
| Anime Compass | [Open app](https://anime-compass-nov15-lenovo.noel-perland.chatgpt.site/) | Sites publication |
| Reply Desk | [Open app](https://support-desk-ai-gules.vercel.app/) | [support-desk-ai](https://github.com/NoelPerland/support-desk-ai) |
| Forma Studio | [Open app](https://studio-booking-gules.vercel.app/) | [studio-booking](https://github.com/NoelPerland/studio-booking) |
| Minute to Action | [Open app](https://minute-to-action.vercel.app/workspace?demo=1) | [minute-to-action](https://github.com/NoelPerland/minute-to-action) |
| Startup Analyzer | [Open app](https://startup-postmortem-analyzer.vercel.app/) (demo mode) | [startup-postmortem-analyzer](https://github.com/NoelPerland/startup-postmortem-analyzer) |
| Calorie Tracker | [Open app](https://noelperland.github.io/calorie-tracker/) (guest logging available) | [calorie-tracker](https://github.com/NoelPerland/calorie-tracker) |
| Game Hub | [Play games](https://noelperland.github.io/noels-game-hub/) | [noels-game-hub](https://github.com/NoelPerland/noels-game-hub) |
| GamePulse | [Open daily arcade](https://gamepulse-noel.vercel.app/) | [gamepulse](https://github.com/NoelPerland/gamepulse) |

Clone a product's repository separately to develop it. Each AI app has its own Next.js deployment, README, `.env.example`, tests and database schema notes. Portfolio cards link out to them. The embedded routes described below remain for compatibility with previous saved work.

## Verification and remaining work

As of 30 October 2026, standalone guest flows passed real AI generation, saved edits/reload, status changes, Markdown/CSV exports as applicable, separate-browser isolation, rejected foreign-origin mutations and phone layouts. The apps share a bounded Supabase quota ledger. Existing-account login has not been tested with credentials; registration is disabled until confirmation email delivery is tested. No payments, automatic sending or recording is included.

The homepage has production-build, desktop/phone/rotation, theme persistence, CV and legacy-route checks. Physical-device coverage remains limited. The original Liivo URL is independently hosted; the Vercel URL above is the maintained release.

The homepage features seven projects in a carousel: Nordlink, Anime Compass, GamePulse, Minute to Action, Reply Desk, GameHub, and Calorie Tracker. Each has an explicit live action; public GitHub sources and build notes are linked where available. Anime Compass uses its existing Sites publication. GamePulse serves daily quizzes. Nordlink tracks Swedish internet disruptions and keeps its fictional fiber replay in Lab. Skills lists tools, explanations, and evidence without a carousel or decorative numbers. The portfolio retains the portrait, CV, experience, contact details, and persistent system-aware theme switch. `app/home-markup.ts` contains static content, `app/exhibition.css` scopes its visual system, and `app/original-theme.tsx` handles the theme. Legacy application and Forma Studio build-note routes remain available.


## Reply Desk

`/projects/support-desk` — Turn a support request into a priority, category, explanation, reply draft, and next steps. Review and edit the output, track Open / Reviewed / Done status, revisit saved tickets, export Markdown, or delete a ticket.

## Minute to Action

`/projects/meeting-notes` — Extract decisions, actions, owners, dates, and open questions from meeting notes. Unknown owners and dates remain explicitly unassigned. Edit the plan, complete checklist items, save, and export a handoff.

Both call a real model. Missing credentials, provider failures, and invalid responses produce a readable error and preserve input. No canned result is presented as generated AI.

## Architecture

- Next.js App Router, React, TypeScript, responsive CSS, and Zod.
- Server-rendered portfolio; client workspace for the interactive tools.
- `/api/records` validates requests and model output. Credentials stay server-side.
- Groq Chat Completions with `openai/gpt-oss-20b`, bounded input, and a timeout.
- Supabase PostgreSQL for records and an atomic generation-quota ledger.
- Legacy embedded workflows share persistence and request validation; no service-role key is used. Featured standalone products have their own deployments.

Start with `lib/domain.ts`, `lib/server.ts`, `app/api/records/route.ts`, and `app/projects/[kind]/workspace.tsx`.

## Isolation and limits

A random 256-bit HttpOnly cookie identifies each browser. The server sends its SHA-256 digest as a database capability header. Row-level security requires a matching capability for SELECT, INSERT, UPDATE, and DELETE. API results omit ownership keys; mutations reject foreign origins and responses are not cached.

This is a browser-bound demo workspace, not a password account. Clearing cookies loses access; export first. The UI lists the latest 50 records. Access expires after 30 days; physical cleanup runs on the next generation request.

The quota function uses a transaction lock: 8 generations per workspace, 10 per hashed IP, and 100 globally in a rolling day. Failed attempts count. No raw IP is stored. The anonymous quota RPC can only consume the fixed budget and remove expired portfolio data; it cannot read records or reset limits. Supabase's SECURITY DEFINER warning for this narrow RPC and its deny-all usage table are intentional. Public quota exhaustion remains a demo availability limit. Add accounts and platform rate limiting before commercial use.

Pasted text is treated as untrusted source material. AI drafts require review and cannot send messages or act outside this app.

## Run and verify

Requires Node.js 22.22+ or 24+.

1. `npm ci`
2. Configure `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `GROQ_API_KEY` in your environment. Optional: `GROQ_MODEL`. Never commit secrets.
3. Apply `supabase/migrations/20261029_portfolio_ai.sql` once.
4. `npm run dev` → `http://localhost:3000`

```sh
npm test
npm run typecheck
npm run build
```

Tests cover bounded input, domain validation, editable-list normalization, checklist export, and provider failures. Release browser checks cover real AI generation, saved edits and reloads, checklists, downloads, deletion, theme persistence, mobile layouts, and cross-browser isolation. Database checks verify rejected ownership transfer and the durable quota boundary.

## Deployment

Use the existing Vercel `portfolio` project, Next.js preset, Node.js 24, and the `master` branch. Configure the three environment variables for Production. A paused Supabase project must be restored before saving records.

The release's Groq key expires on **27 January 2027**. Rotate `GROQ_API_KEY` in Vercel and redeploy before then. No paid upgrade is configured.

The original Liivo page is a separate deployment; GitHub changes alone do not update it.

## Development note

Built with AI-assisted implementation, iteration, testing, and deployment checks. Example messages and notes are fictional. Portrait, CV, contact details, and experience come from Noel's existing public portfolio. No customer counts, business results, or testimonials are invented.

## Portable browser regression

Run `npm run build`, then `npm run test:browser` using Node24. The test starts/stops its own local production server and uses installed Google Chrome. Set `CHROME_PATH` to another Chromium executable when Chrome is not installed in its usual location. `playwright-core` is a development dependency; no browser download or credentials are required.

Checks cover blocked browser storage, nonempty/empty draft leave warnings, failed generation preserving exact input and enabling retry. Portfolio also checks canceled discard. API responses are mocked; this does not verify live AI, database isolation, real account login, session renewal, email delivery, or physical devices. Registration remains disabled pending real confirmation-email verification.

The regression also checks rejection of foreign-origin mutations. Standalone checks cover guest auth status, disabled registration and guest logout with backend credentials cleared. Real account login, refresh, isolation and email delivery remain release checklist items requiring authorized test accounts.

## Performance and regression checks

The portfolio stays statically rendered. Fonts are self-hosted by Next.js; responsive WebP previews and portrait variants reduce image transfer. Saved themes initialize before hydration, and all six projects and three skill panels remain readable without JavaScript. Native cross-document transitions are optional and respect reduced motion.

Run `npm run build` then `npm run test:browser` with Chrome installed. The browser suite checks five viewport sizes, both themes, gallery and keyboard navigation, build notes, CV, storage failures, theme initialization, reduced motion and no-JavaScript content, plus legacy draft protections with mocked APIs. Live AI/database operations and physical-device testing are separate checks.

## Space animation imagery

- Earth: [The Blue Marble, Apollo 17](https://science.nasa.gov/svs/the-blue-marble-from-apollo-17-101/), NASA.
- Background: [Webb Reveals the Carina Nebula](https://science.nasa.gov/image-detail/web-first-images-release/), NASA, ESA, CSA and STScI.

## Nordlink integration

Set `NORDLINK_ORIGIN` to the standalone HTTPS origin without a path. Set `NORDLINK_PROXY_SECRET` to the same high-entropy server secret in both Vercel projects. Use a separate value from Nordlink’s database report secret. Rebuild after changing the origin. Without the origin, the portfolio serves its original local replay at `/nordlink`.

The external rewrites cover the dashboard, Lab, providers, APIs and /nordlink-static assets. The reports handler forwards only the Nordlink reporter cookie and signs the Vercel client address for rate limits. Check provider deep links, map loading, duplicate reports and cookie isolation on a preview before releasing.
