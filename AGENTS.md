# AI handoff

Read README.md first. This repository is Noel's portfolio, not the home of every featured product.

## Codex on every machine

On a new machine, follow the [tool setup and verification guide](bloom/handoff/01-development.md#new-machine-setup). Use Caveman ultra for concise updates and Ponytail ultra for focused changes. Activate the project root in Serena before code analysis and monitor ccusage offline. Preserve model choice, reasoning depth, runtime performance, full diagnostics, security, accessibility and tests. If a tool is unavailable, use native tools and report any material gap.

Use one search tool per question. Prefer `rg` for text, Serena for symbol references and `ast-grep run` for syntax patterns such as multiline calls. Verify matches in source. For noisy builds or tests, save the full log and exit status first. Use `rtk log <file>` to spot repetition, then inspect raw warnings and failures. Keep Git, source reads and command execution unfiltered. Disable RTK telemetry. Leave automatic hooks, model routing and Context Mode off.

Use Game Studio for substantial game planning, Game Feel for mechanics and feedback, and Game Playtest before game delivery. Use Impeccable for frontend work and Hallmark for new pages, redesigns and visual audits. Load relevant guidance on demand. Preserve existing designs unless a redesign is requested. Avoid visible bullets and glowing text.

## Bloomdrift

Read the game handoff for [development](bloom/handoff/01-development.md), [styling](bloom/handoff/02-styling.md) and [gameplay](bloom/handoff/03-gameplay-loop.md). Edit the source under bloom, rebuild with `node bloom/build.cjs` and run `npm run test:bloom`. Include the generated HTML with source changes. Keep campaign and Classic saves independent.

## Preserve the current design

The portfolio uses a print-inspired plum and lavender exhibition identity, separate from the featured apps. Keep nine curated projects with verified live and source links. Preserve Nordlink, ABYSS, Bloomdrift, Anime Compass, GamePulse, Minute to Action, Reply Desk, GameHub, Calorie Tracker. Use the simple project carousel without ornamental numbering.

Homepage: `app/page.tsx`, static trusted `app/home-markup.ts`, scoped `app/exhibition.css`, theme interaction `app/original-theme.tsx`.

Keep portrait, CV, experience, skills and contact details. Update Work cards when a product has a verified public deployment. GamePulse serves daily quizzes. Nordlink is a standalone Swedish network dashboard under /nordlink. Its original replay remains available locally when NORDLINK_ORIGIN is unset.

The two new AI products live in separate repositories linked in README. ABYSS and Bloomdrift have dedicated cards alongside GameHub.

## Existing users and data

Keep `/projects/support-desk`, `/projects/meeting-notes` and `/api/records` working for existing saved work.

Never replace real AI with canned output, expose server secrets, remove RLS, reset saves, or modify unrelated Supabase tables.

The Supabase project is shared. Its food_entries table belongs to another app.

Guest work is cookie-bound and expires after 30 days. Public generation quotas are shared with the standalone apps.

## Change and verify
Use Node 24, `npm ci`, `npm test`, `npm run typecheck`, `npm run build`.
For UI changes inspect the actual page at 1366x768, 1920x1080, 390x844 and 360x640, plus rotation, keyboard access and both themes.
For server changes test successful generation, provider failure with input retained, edit/reload, export and separate-browser isolation.
Do not call an HTTP200 or a visible canvas an end-to-end pass. Report untested accounts/devices honestly.

## Release
Source branch: `master`. Existing Vercel project: `portfolio`, team `noel-perlands-projects`, Node24. Pushing master deploys production.
Use the existing deployment and credentials; do not create a duplicate project. Keep secrets out of Git, logs, screenshots and chat.
GitHub/Vercel changes do not publish the separate old Liivo URL.
