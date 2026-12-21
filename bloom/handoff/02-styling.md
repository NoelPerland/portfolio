# 2. Styling

[Development](01-development.md) / [Gameplay loop](03-gameplay-loop.md)

The player should recognize their bell, the nearest threat and the next objective at a glance. Review a crowded guardian fight before approving a title-screen change. Strong contrast on a still menu says little about a moving projectile against coral.

## Design workflow on every machine

Start with the [shared skills and GitHub sources](01-development.md#new-machine-setup). Use Impeccable for every frontend change. Use Hallmark in audit mode for existing screens and design mode for new pages or requested redesigns. Preserve Bloomdrift's identity. Keep visible bullets and glowing text out of the interface. Preserve semantic lists when removing markers.

For moving cues, use Game Feel to tune the timing, then Game Playtest to capture the same moment on desktop and touch layouts. Reuse those screenshots for both design reviews. Record the viewport, player action and observed problem so the next developer can reproduce it without replaying the entire session.

## Visual hierarchy

| Layer | Responsibility | Review criterion |
| --- | --- | --- |
| Water and reef | Establish depth through overlapping silhouettes, light shafts and parallax. | Distant fish never resemble hostile shots. |
| Creatures | Keep the pink bell and trailing arms recognizable at gameplay scale. | The bell remains visible through the shield. |
| Actions | Use gold for pearls and direction, turquoise for vents and coral for danger. | Shape, movement and text also convey meaning. |
| Interface | Reserve the center for swimming. Put decisions in paused dialogs. | Controls stay reachable without obscuring the current target. |

Use [shell.html](../shell.html) for text, semantic buttons, dialogs, focus indicators, safe areas and color tokens. Use [ocean.js](../ocean.js) for world geometry, sprites, camera and effects. Keep the serif wordmark, warm ivory type and dark instrument panels. Avoid visible bullets, glowing text and decorative effects behind instructions. The portfolio's plum theme belongs outside the game.

## Make the next action legible

Keep the compass, HUD and painted objective in sync. When mutation becomes available, clear the forage marker and highlight Evolve. A shoal asks the player to follow. A vent asks for Pulse. Watch the transition after a missed shoal and after a catch. The player should be able to tell the difference with audio muted.

Review Splitfin immediately before and during the counter window. Use the same `canParry()` predicate for the ring and the prompt. During the escort, distinguish the trapped ray from the later beam interception circle. Keep the beam progress readable while the player moves through the midpoint.

At 360 × 640, open Living reef with a full network. The sticky action row must keep Back to sea available while the last upgrade scrolls into view. Test it again with auto-trade available. Scope the sticky row to Reef so other dialogs retain their normal flow.

## Animation pipeline

| Editable scene | Generator | Runtime layout |
| --- | --- | --- |
| [Sunbell.blend](../blender/Sunbell.blend) | [sunbell.py](../sunbell.py) and [pack.cjs](../pack.cjs) | Pip uses 16 frames of 512 × 640 in a 4 × 4 grid. The second camera renders a 4 × 3 atlas of 384 px cells for buildings, coral, pearls and stars. |
| [Companions.blend](../blender/Companions.blend) | [companions.py](../companions.py) and [pack-companions.cjs](../pack-companions.cjs) | Mango, Mint and Plum use eight 160 px frames each at 10 fps. Journal portraits share the atlas. |
| [Horizons.blend](../blender/Horizons.blend) | [horizons.py](../horizons.py) and [pack-horizons.cjs](../pack-horizons.cjs) | Sandclaw, Aurora and Solar Regent use three rows of twelve 320 px cells. Keep basalt, auroras and eclipse rings on the cached sea layer. |
| [Guardians.blend](../blender/Guardians.blend) | [guardians.py](../guardians.py) | One row per guardian, 12 frames per row at 320 × 320. |

The generators construct new scenes. They do not read edits from the saved Blender files. Render into a fresh directory. If you sculpt or keyframe by hand, preserve that scene and export its changed frames explicitly before replacing the atlas. If you change a generator, retain the matching scene and atlas in the same commit. See [render instructions](../README.md#source-and-build).

The jellyfish anchor sits near the bell. Keep that anchor stable across all frames. Trailing arms are visual. Never expand contact damage to the rectangular sprite bounds. Inspect the first and last frames together for a jump in silhouette, clipping or a shift in the center of mass.

## Acceptance pass

Inspect the title, a populated Reef dialog, a shielded guardian and an evolution choice. Check 1366 × 768 and 1920 × 1080, then 390 × 844 and 360 × 640. Rotate with a dialog open. Confirm that the background is repainted and every action can be reached by scrolling or keyboard.

Hold a steering pointer while tapping Pulse with a second finger. Verify that steering continues and only one cooldown starts. Check Escape, focus recovery, muted audio and reduced motion. A shake must never move a hitbox. Keep screen-reader resource names even when the visible HUD uses icons.

For performance regressions, inspect `setSea()` first. Static coral belongs in the cached layer. Rebuild that layer on a resize or biome change. Profile the busiest fight on the target hardware before increasing pixel density or particle counts. Headless emulation cannot establish physical-device frame rate or touch comfort.
