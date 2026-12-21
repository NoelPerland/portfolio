# 3. Gameplay loop

[Development](01-development.md) / [Styling](02-styling.md)

The player builds a reef to buy time for exploration. Every new production feature should change a decision in the water. If the best strategy is to wait beside a machine, investigate the reward for moving before increasing costs.

## Gameplay workflow on every machine

Follow the [shared setup and GitHub sources](01-development.md#new-machine-setup). Use Game Studio before substantial changes to name the decision the player should make and the behavior that would show improvement. Keep the existing browser stack when it fits. Use Game Feel to tune one interaction at a time. For Splitfin, check that the player can read the warning, act and understand a miss before adjusting damage.

Use Game Playtest before delivery. Replay the same seed and build choices before and after the change. Track idle time, repeated menu visits and missed cues alongside completion time. A faster clear alone cannot establish that the loop is more enjoyable. Reuse the rendered run for [visual review](02-styling.md#acceptance-pass) and keep the full campaign checks below.

## First dive

The hatchling starts with three pearls. Follow the gold compass, spend six pearls on a Filter and eight on a Loom. The first Loom links automatically. A Filter harvests plankton and a Loom turns two plankton into one gene. At 14 genes choose a mutation. The next objective becomes the trial. A missing Loom must never hide an active trial.

Swim with arrows, WASD or drag. Stingers target enemies automatically. Pulse clears nearby shots, grants brief protection and damages nearby enemies. A vent competes for the same cooldown. Capturing it grants four pearls and doubles production for 13 seconds. The player chooses between faster growth and keeping a defensive action ready.

The first Loom brings a moving shoal. Stay within 87 units for two cumulative seconds during its 11-second visit. It awards 2, 8, 20, 32, 42 or 52 genes by habitat, plus two per higher tide. Catching or missing it leads to a vent. Ignoring either opportunity leaves normal production running.

## Riding a current

Collect three loose pearls in sequence while moving at least 80 world units per second. Travel at least 40 units between qualifying pickups and allow at most 1.65 seconds between them. The third catch eases into a 25% boost that ends after 2.8 seconds. Three marks beside the bell show charge. Reduced motion keeps the marks and hides the wake. Glides reset on habitat change and reload. Test collecting stationary pearl clusters as a negative control.

## Star trails

A vent starts a 15-second spiral. Enter the five stars in order within 53 units. Each pays a pearl. The final star adds 2, 6, 14, 22, 30 or 38 genes by habitat. Missing a trail leaves production untouched. Evolution ends the trail, reaching the price alone does not. Nova gains ranks at 1, 3 and 8 completed trails across dives. The companion fires a homing bolt for 3, 4 or 5 damage on each volley. Its position uses simulation time. Legacy dives retain the 4, 28 and 84 gene prices and omit Nova until Ember shoals.

## Economy and bottlenecks

A level-one Filter produces one plankton every 2.15 seconds and stores eight. A level-one Loom could weave a gene every 3.5 seconds, but its Filter needs 4.3 seconds to supply two plankton. That pair delivers about 14 genes per minute. Upgrading the Loom first has no sustained benefit. Upgrade the Filter, then compare the new bottleneck with the output shown in Reef.

For each Filter, take the lower of its level divided by 4.3 and the sum of its linked Loom levels divided by 3.5. Multiply by 60 for genes per minute. Multiply by reefSpeed() for Weaver, Seed garden and Red bloom. This is potential output before healing, stock constraints and vent boosts. Keep `produce()` and the estimate in `reef()` in agreement.

Eight sites force a tradeoff. Spires defend the colony. Nurseries spend spare plankton to heal. After the first guardian, Skimmers retrieve pearls and Tideforges load missiles from genes after evolution. Keep rerouting and recycling available when every site is occupied.

From Violet rift onward, auto-trade exchanges 12 pearls for five genes per batch. It can empty the upgrade fund. Stop it in Reef to save for construction. It switches off at mutation readiness. After mutation, Evolve offers eight seconds of 50% faster stings for 12 genes. That spend competes with missile production.

## Campaign gates

| Habitat | Base genes | Extra per tide | Trial | Guardian |
| --- | ---: | ---: | --- | --- |
| Sunlit gardens | 14 | 14 | Swim through three rings in order. | Tidekeeper |
| Violet rift | 66 | 34 | Pulse near four thorn nests until destroyed. | Splitfin |
| Midnight trench | 154 | 72 | Stay within 202 world units of the young ray for 16 cumulative seconds. Pulse to release it twice. | Pale Crown |
| Ember shoals | 195 | 80 | Deliver six embers across the arena. | Sandclaw |
| Aurora shelf | 235 | 90 | Hold each of six moving prisms for 2.2 seconds and Pulse. | Aurora |
| Solar caldera | 285 | 100 | Cross eight moving gates and avoid flares. | Solar Regent |

Each stage offers three mutations. The journal tracks 27 opening combinations and 729 complete forms. A guardian raises a shield at half health. Damage pauses until the player breaks it. Swim through Tidekeeper’s seal. For Splitfin, move within 215 units and Pulse when the charge ring opens. Missing costs time and exposes the player to a dash, then the window repeats. For Pale Crown, protect the rescued ray by holding the moving beam midpoint for three cumulative seconds within 82 units. Pulse by both clamps for Sandclaw. Intercept two sparks for Aurora. Steal the sun and Pulse near the Regent. Higher tides rotate ring and nest positions and reverse the escort on odd tides. Death preserves the reef, trial and chosen mutations. The current guardian recovers.

A victory records the completed form. Higher Tide preserves the qualifying reef layout and upgrades, empties working stock and lets the player choose Weaver, Warden or Seeker. Verify a second clear before tuning inheritance. Too much inherited output can skip an entire production decision.

Gene surcharges stop increasing after tide three. Tides cycle through Slipstream, Lightning and Red bloom. Each trades a speed or production bonus for more dangerous opposition. Test with `node bloom/playtest.cjs 000growfastcycle`.

## Permanent progress

Each guardian pays two opals plus one on the first clear. The first trail per habitat per dive adds one. Eight milestones each pay two once. Each upgrade costs 1, 2, 3 and 4 opals for successive ranks. Derive balance from lifetime earnings minus rank costs. Reassigning ranks must never mint opals or heal Pip.

[Mindustry](https://github.com/Anuken/Mindustry/blob/master/core/src/mindustry/content/SerpuloTechTree.java#L38-L43) informed the boss-gated unlocks. [Factorio](https://factorio.com/blog/post/fff-376) inspired rewards tied to actions. [Hades](https://www.supergiantgames.com/blog/hades-welcome-to-hell-update-patch-notes/) inspired extra rewards for clearing with different builds. The [AI playtesting study](https://arxiv.org/abs/2107.11965) motivated testing several player strategies.

## Expedition route

After every mutation, offer two of three side trips. Prioritize unvisited combinations so three full dives can earn the crown. Each activity changes in later rounds. Ray twins can be called together, sealed keys require Pulse, and close Moonball shots score double after the fourth point. Keep the direct trial available and freeze reef production during trips.

Each trip awards a choice of one relic from three, including an unseen relic if possible. Relics trigger on combat, pickups and production. Keep one starter between dives. [Playtest commands](../README.md#automated-playtests) cover a collection run, alternate route and a direct clear. Four seeded first expeditions took 627.9–753.5 simulated seconds. The collector unlocked all twelve relics on dive two and all eighteen stamps on dive three. These are automated results only.

## Verify the loop

Run `node bloom/playtest.cjs 000growrepeat` for two consecutive dives with painting enabled. The digits select one mutation per habitat. Compare `112` with `112grow` to isolate the effect of upgrades under the same seed. The [full matrix](../README.md#automated-playtests) samples 27 forms covering all opening and closing trios. The fast option skips canvas painting. Always pair it with a rendered run.

Record time to first purchase, first mutation, each guardian and the final clear. Compare deaths, unused pearls, shoal catches, vent captures, rescues and shield types. In the previous direct-route matrix, all 27 seeded builds cleared in 377.9 to 494.2 simulated seconds, with a median of 410.5 seconds. First mutation ranged from 15.3 to 19.8 seconds with a median of 17.7. The agent can read exact positions and cooldowns. Treat those times as regression evidence. A human playtest is still needed to judge whether a new player understands the compass, recognizes a stalled Loom and enjoys the difficulty.
