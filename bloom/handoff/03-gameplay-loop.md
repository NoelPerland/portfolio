# 3. Gameplay loop

[Development](01-development.md) / [Styling](02-styling.md)

The player builds a reef to buy time for exploration. Every new production feature should change a decision in the water. If the best strategy is to wait beside a machine, investigate the reward for moving before increasing costs.

## First dive

The hatchling starts with three pearls. Follow the gold compass, spend six pearls on a Filter and eight on a Loom. The first Loom links automatically. A Filter harvests plankton and a Loom turns two plankton into one gene. At four genes choose a mutation. The next objective becomes the trial. A missing Loom must never hide an active trial.

Swim with arrows, WASD or drag. Stingers target enemies automatically. Pulse clears nearby shots, grants brief protection and damages nearby enemies. A vent competes for the same cooldown. Capturing it grants four pearls and doubles production for 13 seconds. The player chooses between faster growth and keeping a defensive action ready.

## Economy and bottlenecks

A level-one Filter produces one plankton every 2.15 seconds and stores eight. A level-one Loom could weave a gene every 3.5 seconds, but its Filter needs 4.3 seconds to supply two plankton. That pair delivers about 14 genes per minute. Upgrading the Loom first has no sustained benefit. Upgrade the Filter, then compare the new bottleneck with the output shown in Reef.

For each Filter, take the lower of its level divided by 4.3 and the sum of its linked Loom levels divided by 3.5. Multiply by 60 for genes per minute. Apply Weaver's 20% bonus if selected. This is potential output before healing, stock constraints and vent boosts. Keep `produce()` and the estimate in `reef()` in agreement.

Eight sites force a tradeoff. Spires defend the colony. Nurseries spend spare plankton to heal. After the first guardian, Skimmers retrieve pearls and Tideforges load missiles from genes after evolution. Keep rerouting and recycling available when every site is occupied.

## Campaign gates

| Habitat | Base genes | Extra per tide | Trial | Guardian |
| --- | ---: | ---: | --- | --- |
| Sunlit gardens | 4 | 14 | Swim through three rings in order. | Tidekeeper |
| Violet rift | 28 | 34 | Pulse near four thorn nests until destroyed. | Splitfin |
| Midnight trench | 84 | 72 | Stay within 202 world units of the young ray for 24 cumulative seconds. | Pale Crown |

Each stage offers three mutations. Nine traits give 27 complete forms. A guardian raises a shield at half health. Follow the compass through one, two or three seals according to depth. The shield prevents damage until the last seal breaks. Death preserves the reef, trial and chosen mutations. The current guardian recovers.

A victory records the completed form. Higher Tide preserves the qualifying reef layout and upgrades, empties working stock and lets the player choose Weaver, Warden or Seeker. Verify a second clear before tuning inheritance. Too much inherited output can skip an entire production decision.

## Verify the loop

Run `node bloom/playtest.cjs 000growrepeat` for two consecutive dives with painting enabled. The digits select one mutation per habitat. Compare `112` with `112grow` to isolate the effect of upgrades under the same seed. The [full matrix](../README.md#automated-playtests) exercises every form. The fast option skips canvas painting. Always pair it with a rendered run.

Record time to first purchase, first mutation, each guardian and the final clear. Compare deaths, unused pearls, vent captures and seals. In the release matrix, all 27 seeded builds cleared in 145 to 219.5 simulated seconds, with a median of 164.1 seconds. The agent can read exact positions and cooldowns. Treat those times as regression evidence. A human playtest is still needed to judge whether a new player understands the compass, recognizes a stalled Loom and enjoys the difficulty.
