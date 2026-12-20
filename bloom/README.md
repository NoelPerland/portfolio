# Bloomdrift | The Living Reef

Open `public/bloomdrift.html` in a recent browser. The game, audio, Blender animation frames and original survival game are embedded. It runs offline. Keep the file at the same path and use the same browser profile to continue a dive. Browser storage policies for local files vary. A stable local or HTTPS origin is best for long-term saves.

## AI handoff

[1. Development](handoff/01-development.md) covers the runtime, saves, tests and release. [2. Styling](handoff/02-styling.md) covers the interface, accessible controls and Blender pipeline. [3. Gameplay loop](handoff/03-gameplay-loop.md) explains the economy, campaign gates and replay progression.

## First dive

Steer with WASD, arrows or a sustained drag. Stingers find nearby enemies. Follow the gold compass to pearls. Open Reef with R, plant a Filter for six pearls and add a Loom for eight. A Loom pulls two plankton from its linked Filter per gene. In Reef, select a structure to improve production or change a Loom's source. The output estimate highlights bottlenecks before temporary boosts and healing.

Use Space or Pulse to destroy hostile shots, hit nearby enemies and gain a short shield. Pulse near a turquoise vent for thirteen seconds of double production. E opens mutations. Pick one at each depth. The three choices at each stage combine into 27 forms. Swim with moving shoals to earn genes. From the second habitat, Reef can automatically exchange spare pearls until you can mutate. After mutating, open Evolve to spend genes on rapid fire.

Break Tidekeeper’s seal by swimming through it. Pulse close to Splitfin when its ring opens. Free the ray with Pulse twice during the escort, then stay in the moving circle between the ray and Pale Crown.

Spire defends the network. Nursery spends spare plankton on healing. Skimmer fetches pearls. Tideforge converts genes into missiles after evolution. Trigger the missiles with Pulse when an enemy is within range. Survive all three depths to unlock inherited traits and take your reef into Higher Tide.

Use Escape or P to pause. The pause screen includes reduced motion. Sound starts muted. The Field journal tracks unlocks and offers a fresh dive. Classic survival uses the original save key. The campaign stores milestones, mutations, inventory, structures and boss progress separately. Reloading refreshes ordinary enemies, loose pearls and projectiles. Another tab changing the save disables writes from a stale session.

## Source and build

The game uses Canvas 2D and Web Audio. Run `node bloom/build.cjs` from the directory containing bloom and public. The builder assembles shell.html, world.js, controls.js, ocean.js, two WebP atlases and classic.html. Treat public/bloomdrift.html as generated. No runtime packages or API keys are needed.

The two Python generators use Blender 4.5.3 through bpy, Python 3.11, NumPy 1.26.4 and Pillow. Use a fresh destination directory. Run `python bloom/medusa.py frames` and `python bloom/guardians.py frames`. Copy the two resulting WebP files to bloom and rebuild. The Blender scenes use animated shape keys. The guardians are spaced horizontally in one scene. The script renders them in turn by moving the camera. The game draws sprite frames from the Blender renders.

## Automated playtests

Run `npm run test:bloom` for the local smoke test. To verify the deployed copy, run `npm run test:bloom -- https://noelperland.vercel.app/bloomdrift.html` from the matching revision. See the [seeded campaign baseline](tests/campaign.csv) for the 27 mutation combinations.

Install Chrome and playwright-core. In the portfolio checkout use Node 24 and `npm ci`. In the standalone source archive use `npm install --no-save playwright-core`. Run `node bloom/playtest.cjs 000grow` to play one seeded campaign in headless Chrome. The three digits choose mutations in order, from 0 to 2. Add grow for automatic structure upgrades, fast to skip expensive canvas painting, spend to exercise auto-trade and rapid fire, and repeat to test the first higher tide. The player reads simulation state and dispatches input with a simulated frame clock. The harness asserts objectives, chosen mutations, victory, zero page errors and reef inheritance.

For the 27-build matrix, run this PowerShell command from the source root.

```powershell
$cases = 0..26 | ForEach-Object { ([string][Math]::Floor($_/9)) + [Math]::Floor(($_%9)/3) + ($_%3) + 'growfast' }
node bloom/playtest.cjs @cases
```

These simulations measure reachability. They cannot establish how a first-time human player will experience difficulty, comfort or enjoyment.
