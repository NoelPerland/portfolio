# 1. Development

[Styling](02-styling.md) / [Gameplay loop](03-gameplay-loop.md)

Start from the repository root. Bloomdrift ships at [noelperland.vercel.app/bloomdrift.html](https://noelperland.vercel.app/bloomdrift.html). A standalone game lives inside the portfolio. It needs no account, backend, secrets or runtime network access.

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

[build.cjs](../build.cjs) joins world, controls and ocean in that order. They share one script scope. The shell embeds the two WebP atlases and Classic HTML. Rebuild after changing any input. Commit the inputs and [generated file](../../public/bloomdrift.html) together. In a clean checkout, rebuilding followed by `git diff --exit-code -- public/bloomdrift.html` must produce no difference. A successful Next.js build alone can ship stale game code.

## Protect existing dives

The campaign key is `bloom:reef:1`. Classic uses `bloomdrift1` inside a same-origin frame. Keep the two save formats independent. Persistent state includes the profile, current dive, choices, reef and boss. Ordinary foes, projectiles and loose pearls are transient. Test a reload during a trial and a shield phase.

Treat persisted numbers as external input. Validate them in `validDive()` and `validNodes()`. Migrate old saves before changing trait IDs, node kinds or controller state. A Loom points to an array index. Recycling a Filter must relink affected Looms and adjust every shifted index. Test removing the first of two Filters. Never let a stale tab overwrite a newer save. Check malformed JSON, blocked storage and two competing tabs before changing persistence.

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
