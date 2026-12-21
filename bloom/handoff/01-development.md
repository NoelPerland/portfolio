# 1. Development

[Styling](02-styling.md) / [Gameplay loop](03-gameplay-loop.md)

Start from the repository root. Bloomdrift ships at [noelperland.vercel.app/bloomdrift.html](https://noelperland.vercel.app/bloomdrift.html). A standalone game lives inside the portfolio. It needs no account, backend, secrets or runtime network access.

## New machine setup

Use the same seven skills and four tools on each Codex workstation. Cloning the portfolio brings [the project instructions](../../AGENTS.md). Install the tools separately in the user's environment. Keep them out of the game bundle and production dependencies.

| GitHub source | What to enable | When to use it |
| --- | --- | --- |
| [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman/tree/main/skills/caveman) | `caveman` | Keep updates short. Preserve exact errors and clear instructions. |
| [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail/tree/main/skills/ponytail) | `ponytail` | Choose the smallest complete change. Check callers and regression coverage. |
| [oraios/serena](https://github.com/oraios/serena) | Serena MCP | Activate the absolute checkout path. Find symbols and references before reading larger files. |
| [ryoppippi/ccusage](https://github.com/ryoppippi/ccusage) | Offline Codex status line | Monitor account-wide estimates. Never treat them as a project budget. |
| [RTK OSS 1.4.0](https://github.com/rtk-ai/rtk/releases/tag/v1.4.0) | Standalone `rtk` | Summarize repetitive local logs after the command finishes. |
| [AST-Grep 0.51.4](https://github.com/ast-grep/ast-grep/releases/tag/0.51.4) | Standalone `ast-grep` | Match code by syntax when a text search is ambiguous. |
| [openai/plugins](https://github.com/openai/plugins/tree/9eb71b6f05d57134d5f7ec35875f9e6bf0338eb4/plugins/game-studio) | `game-studio` and `game-playtest` | Plan major changes and verify the playable build with real inputs. |
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/47ad654288b1dfa9056d8109af64e0e337e9e4d9/skills/disciplines/game-feel) | `game-feel` | Tune control response, timing and feedback. |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable/tree/46fe6de8d5e75961bf8c950f2b6126ca9044c7a6/.agents/skills/impeccable) | `impeccable` | Review hierarchy, interaction, accessibility and responsive layout. |
| [nutlope/hallmark](https://github.com/nutlope/hallmark/tree/04977e15f3dfd6ee4b74c887dac3eb52665d6c92/skills/hallmark) | `hallmark` | Design new pages and requested redesigns. Audit existing screens in place. |

Use Codex's skill installer for the linked skill directories. Keep their references and scripts together. Install the OpenAI Game Studio plugin as a unit so its two skills can resolve sibling guides and the playtest checklist. The original workstation used a custom shared support folder. Copying just its two SKILL.md files breaks those links. Avoid duplicate installations.

The working tool versions here were Serena 2.1.0 and ccusage 20.1.3. With uv and npm available, install missing tools once.

```sh
uv tool install serena-agent==2.1.0
npm install --global ccusage@20.1.3
ccusage codex statusline --offline
```

Merge the relevant entries into the user's Codex configuration. Reuse existing sections and resolve executable paths on the new machine. On Windows, use the full path to `serena.exe`. For ccusage MCP, use Node with the installed `ccusage/src/cli.js` path as the first argument if the shell launcher cannot run directly.

```toml
[mcp_servers.serena]
command = "serena"
args = ["start-mcp-server", "--context=codex", "--agent-interface=tools", "--project-from-cwd", "--enable-web-dashboard", "false"]
startup_timeout_sec = 45

[mcp_servers.ccusage]
command = "ccusage"
args = ["codex", "statusline", "--mcp", "--offline"]

[tui]
status_line_provider = { server = "ccusage", tool = "ccusage_codex_statusline" }
```

Restart Codex. Confirm all seven skill names appear enabled. Verify Serena points to the root reported by `git rev-parse --show-toplevel`, then find `forage` and its caller `tick` in [world.js](../world.js). Check the offline status line. If absent, run `ccusage codex statusline --offline` once at session start, using `ccusage.cmd` on Windows. Use native search if Serena is unavailable. Monitoring failures must never block work.

### Install and verify RTK and AST-Grep

1. Use the pinned releases above. Choose the `rtk-oss-` and `app-` archives matching the OS and CPU. Verify each archive against its GitHub SHA-256 digest before extraction. If a platform lacks a matching build, keep using native tools.
2. Copy only the `rtk` and `ast-grep` executables into a user directory on PATH. Use `$HOME\.local\bin` on Windows with the `.exe` suffix, or `~/.local/bin` on macOS and Linux with execute permission. Avoid the `sg` alias, which can conflict with system commands.
3. Before running RTK, set `RTK_TELEMETRY_DISABLED=1` in the user environment. In PowerShell run `[Environment]::SetEnvironmentVariable('RTK_TELEMETRY_DISABLED','1','User')`. On macOS or Linux add `export RTK_TELEMETRY_DISABLED=1` to the launch environment. Restart the terminal and Codex so both inherit PATH and the variable. Skip `rtk init` and automatic hooks.
4. From the repository root, run these checks in PowerShell, Bash or Zsh.

```sh
rtk --version
ast-grep --version
ast-grep run -l js -p 'forage($$$ARGS)' bloom/world.js
```

The pattern matches the call inside `tick`. Check the surrounding code before editing. Use `rg` for a literal string and Serena when the identity of the referenced symbol matters.

For a noisy run, capture stdout and stderr together in a private local file. Record the original exit status immediately (`$LASTEXITCODE` in PowerShell or `$?` in Bash or Zsh). Run `rtk log <file>` on that file. Check raw failures, warnings and surrounding lines before reporting a result. In scripts, return the original status even if RTK succeeds. Leave short output alone and keep logs out of Git.

Leave Context Mode disabled by default. In a local comparison, its first search missed a second failure and both warnings. Targeted search also returned less text for the handoff documents. Reassess only with representative inputs and a raw-output comparison.

For future projects, merge the “Codex on every machine” section from [AGENTS.md](../../AGENTS.md) into `~/.codex/AGENTS.md` once per user. Preserve existing instructions and omit the repository-relative setup link. These defaults affect developer tools only.

## Follow one input before editing

Press R during a dive. The handler in [controls.js](../controls.js) opens `reef()`, suspends simulation and clears held inputs. A purchase spends pearls, appends a node and calls `resumePlay()`. On the next animation frame, [ocean.js](../ocean.js) advances `tick(dt)` in [world.js](../world.js). Its `produce(dt)` moves stock and credits genes. The packet animation shows a transfer that has already happened. Crediting it again on arrival would double production and make the result depend on frame rate.

Keep simulation time in seconds. The renderer caps frame deltas at 50 ms and subdivides updates. A background tab should never grant a backlog of production. Keep game rules out of paint functions. Test that pausing, opening a menu and returning from a background tab stop and resume the same clock.

## Build one artifact

Use Node 24, Chrome and `npm ci`. Set `CHROME_PATH` when Chrome is installed outside the default channel.

```sh
node bloom/build.cjs
npm run test:bloom
node bloom/playtest.cjs 000growrepeat
npm test
npm run typecheck
npm run build
npm run test:browser
```

[build.cjs](../build.cjs) defines script order in one shared scope. The shell embeds the Pelagia and garden atlases, the title and six-sea paintings, local font files, licenses and Classic HTML. See [art references](04-art-references.md) for attribution. Rebuild after changing any input. Commit the inputs and [generated file](../../public/bloomdrift.html) together. In a clean checkout, rebuilding followed by `git diff --exit-code -- public/bloomdrift.html` must produce no difference. A successful Next.js build alone can ship stale game code.

## Protect existing dives

New dives set `sunbell` to true. A missing flag retains legacy thresholds and disables star trails until Pale Crown falls. loadVault credits three opals per previously cleared habitat when importing pre-vault profiles. Keep the 27 opening combinations separate from six-part voyages. Validate relay and ward state with validHorizon. Save a trail as its angle, step and remaining time. Validate it on resume and discard invalid trails without discarding the dive. Nova ranks use the browser-local profile.stars counter.

The campaign key is `bloom:reef:1`. Classic uses `bloomdrift1` inside a same-origin frame. Keep the two save formats independent. Persistent state includes the profile, current dive, choices, reef and boss. Ordinary foes, projectiles and loose pearls are transient. Test a reload during a trial and a shield phase.

Treat persisted numbers as external input. Validate them in `validDive()` and `validNodes()`. Migrate old saves before changing trait IDs, node kinds or controller state. A Loom points to an array index. Recycling a Filter must relink affected Looms and adjust every shifted index. Test removing the first of two Filters. Never let a stale tab overwrite a newer save. Check malformed JSON, blocked storage and two competing tabs before changing persistence.

Routes have three checkpoints. Save the mutation with route set to chart. Save the active activity as away with its own clock, round, mask and coordinates. Award the stamp and set draft together. The offer is deterministic so reloading cannot reroll it. Save the chosen relic when returning to the trial. Keep old saves without a route playable and discard malformed optional activity state. Keep relic IDs stable.

## Trace a dive across versions

In `tick()`, credit production before calling `forage()`. If the Loom supplies the last gene, the player should keep their pearls. Auto-trade starts off, buys only enough whole batches to reach the current threshold and resets at a new habitat. Verify both the stop button and a save just below the threshold. Run `node bloom/playtest.cjs 000basefastspend` to exercise this route with one starter pair. Expect one opt-in per later habitat.

Keep the existing save key. A legacy shield without a kind resumes as a seal. An old escort infers completed rescues from its progress. When testing reloads, check that a snare warning resumes, accumulated beam time survives and a missed counter can be retried. The smoke test isolates the first shoal reward by subtracting crafted genes. The campaign runner checks shield order and both rescues across a full run.

## Release and recovery

The [smoke test](../smoke.cjs) uses isolated Chrome contexts, real inputs and an unmodified simulation clock. It reads state for steering and assertions. Set `CAPTURE` to an existing directory for screenshots. The longer playtest drives a seeded player with a simulated clock. See [gameplay testing](03-gameplay-loop.md#verify-the-loop).

Pushing master deploys the portfolio. Verify that the Vercel production deployment matches the intended commit, then run the following from the matching checkout.

```sh
npm run test:bloom -- https://noelperland.vercel.app/bloomdrift.html
```

The HTTP check compares response bytes with the local artifact before interacting. On mismatch, inspect the deployment commit and alias first. If a release breaks existing dives, restore the previous healthy deployment, preserve the affected save for diagnosis with user consent and fix the source on a new commit. Avoid clearing site storage as a recovery strategy.
