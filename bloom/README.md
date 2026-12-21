# Bloomdrift | The Living Reef

Open `public/bloomdrift.html` in a recent browser. The game, audio, Blender animation frames and original survival game are embedded. It runs offline. Keep the file at the same path and use the same browser profile to continue a dive. Browser storage policies for local files vary. A stable local or HTTPS origin is best for long-term saves.

## AI handoff

[1. Development](handoff/01-development.md) covers the runtime, saves, tests and release. [2. Styling](handoff/02-styling.md) covers the interface, accessible controls and Blender pipeline. [3. Gameplay loop](handoff/03-gameplay-loop.md) explains the economy, campaign gates and replay progression.

## First dive

Pip is a Sunbell jellyfish. Steer with WASD, arrows or a sustained drag. Stingers find nearby enemies. Follow the gold compass to pearls. Open Reef with R, plant a Filter for six pearls and add a Loom for eight. A Loom pulls two plankton from its linked Filter per gene. In Reef, select a structure to improve production or change a Loom's source. The output estimate highlights bottlenecks before temporary boosts and healing.

Use Space or Pulse to destroy hostile shots, hit nearby enemies and gain a short shield. Pulse near a turquoise vent for thirteen seconds of double production. E opens mutations. New dives require 14, 66, 154, 195, 235 and 285 genes. Older dives keep their original prices through Pale Crown. Pick one of three mutations at each stop for 729 possible full forms. Swim with moving shoals to earn genes. From the second habitat, Reef can automatically exchange spare pearls until you can mutate. After mutating, open Evolve to spend genes on rapid fire.

Pulse at a vent to light a five-star trail. Swim through the bright rings in order within 15 seconds. Each star gives one pearl. A full trail gives bonus genes and hatches Nova, a companion who fires with Pip. Nova grows stronger at three and eight completed trails across dives. Check Field journal for progress. You can finish a trail while Evolve is ready, or evolve immediately to start the trial.

Break Tidekeeper’s seal by swimming through it. Pulse close to Splitfin when its ring opens. Free the ray with Pulse twice during the escort, then stay in the moving circle between the ray and Pale Crown.

Spire defends the network. Nursery spends spare plankton on healing. Skimmer fetches pearls. Tideforge converts genes into missiles after evolution. Trigger the missiles with Pulse when an enemy is within range. Carry embers across Ember shoals and Pulse at Sandclaw’s clamps. Charge drifting prisms on Aurora shelf and chase the two sparks. Cross moving gates in Solar caldera, then carry the sun back to the Solar Regent and Pulse. Close-range Pulse removes an extra 3% of guardian health in these habitats, doubled with Molten armor.

Spend opals in the Tide Vault from home, pause or a checkpoint. Guardians, star trails and eight one-time milestones pay for six permanent upgrades. Reassign them for free. Survive all six depths to unlock inherited traits and take your reef into Higher Tide.

Use Escape or P to pause. The pause screen includes reduced motion. Sound starts muted. The Field journal tracks unlocks and offers a fresh dive. Classic survival uses the original save key. The campaign stores milestones, mutations, inventory, structures and boss progress separately. Reloading refreshes ordinary enemies, loose pearls and projectiles. Another tab changing the save disables writes from a stale session.

## Side trips and companions

After each mutation, choose one of two activities or go straight to the trial. Unvisited activities come first. Pulse beside manta pups and escort the whole school to its nest. Open a clam and catch its crystal keys, using Pulse on gold ones. In Moonball, follow the moon and Pulse inside the smaller ring for power shots. Pause to leave a trip without a relic. The reef pauses while you explore.

Completing a trip offers three relics. One offer is always new while discoveries remain. Keep your picks until the end of the dive. Equip one discovery in Field journal → Relics for future dives. A full expedition includes all six side trips and has its own best time.

Try all three activities to unlock Mango, visit every habitat on side trips for Mint, and collect all twelve relics for Plum. Choose a companion in Field journal. Finish all eighteen activity and habitat combinations for Pip’s coral crown.

## Source and build

The game uses Canvas 2D and Web Audio. Run `node bloom/build.cjs` from the directory containing bloom and public. The builder assembles shell.html, relics.js, routes.js, detours.js, vault.js, horizons.js, world.js, controls.js, ocean.js, five WebP atlases and classic.html. Treat public/bloomdrift.html as generated. No runtime packages or API keys are needed.

[Sunbell.blend](blender/Sunbell.blend) contains the animated jellyfish, six reef buildings, coral gardens, pearl and star. The original Medusa scene is archived. From the repository root with Blender 4.5 on PATH and sharp available in node_modules, render to a fresh directory outside the checkout. The generator reconstructs the scene. Export manual edits separately before regenerating.

```sh
blender -b --factory-startup --python-exit-code 1 -P bloom/sunbell.py -- ../sunbell-frames
node bloom/pack.cjs ../sunbell-frames
blender -b --factory-startup --python-exit-code 1 -P bloom/horizons.py -- ../horizon-frames
node bloom/pack-horizons.cjs ../horizon-frames
blender -b --factory-startup --python-exit-code 1 -P bloom/companions.py -- ../companion-frames
node bloom/pack-companions.cjs ../companion-frames
node bloom/build.cjs
```

Copy the generated Sunbell.blend to bloom/blender when updating the source scene. The guardian generator uses bpy, NumPy and Pillow. Run `python bloom/guardians.py frames` separately to rebuild that atlas. No Blender installation is needed to play.

## Automated playtests

Run `npm run test:bloom` for the local smoke test. To verify the deployed copy, run `npm run test:bloom -- https://noelperland.vercel.app/bloomdrift.html` from the matching revision. See the [seeded campaign baseline](tests/campaign.csv) for 27 sampled mutation combinations.

Install Chrome and playwright-core. In the portfolio checkout use Node 24 and `npm ci`. In the standalone source archive use `npm install --no-save playwright-core`. Run `node bloom/playtest.cjs 000grow` to play one seeded campaign in headless Chrome. Use six digits to choose mutations in order from 0 to 2. Three digits repeat for the last three habitats. Add grow for automatic structure upgrades, fast to skip expensive canvas painting, spend to exercise auto-trade and rapid fire, repeat to test the first higher tide, or cycle for all three currents. The player reads simulation state and dispatches input with a simulated frame clock. The harness asserts objectives, chosen mutations, victory, zero page errors and reef inheritance.

Run `node bloom/playtest.cjs 000growfastexplorecollectcycle 112growfastexplorealt 222growfastexplore 021growfast 120growexplore` to test both route choices, all 18 stamps, all 12 relic discoveries, three Higher Tides, a direct dive and one fully rendered expedition.

For the 27-build matrix, run this PowerShell command from the source root.

```powershell
$cases = 0..26 | ForEach-Object { $a = [math]::Floor($_/9); $b = [math]::Floor(($_%9)/3); $c = $_%3; "$a$b$c$c$a${b}growfast" }
node bloom/playtest.cjs @cases
```

These simulations measure reachability. They cannot establish how a first-time human player will experience difficulty, comfort or enjoyment.
