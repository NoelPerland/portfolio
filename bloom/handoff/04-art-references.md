# 4. Art direction and open-source references

[Development](01-development.md) / [Styling](02-styling.md) / [Gameplay](03-gameplay-loop.md)

The reference point for the campaign is a natural history expedition at dusk. Keep the warm coral bell in silhouette against dark water. Reserve brass for navigation and collectible pearls. Use a single directional light source per habitat and keep the center free for moving targets. The old survival mode keeps its own presentation.

These are GitHub API counts from 21 December 2026. Stars measure developer interest. They do not measure player retention, revenue or quality.

## Game references

| Project | Stars | Forks | Decision for Bloomdrift |
| --- | ---: | ---: | --- |
| [Mindustry](https://github.com/Anuken/Mindustry) | 30,197 | 3,878 | Its [HUD](https://github.com/Anuken/Mindustry/blob/master/core/src/mindustry/ui/fragments/HudFragment.java) keeps resources in view. Group pearls, plankton and genes next to reef health. |
| [Endless Sky](https://github.com/endless-sky/endless-sky) | 7,820 | 1,386 | Its [map panel](https://github.com/endless-sky/endless-sky/blob/master/source/MapPanel.cpp) makes locations explorable. Give the six habitats a readable route with selectable previews and trial notes. |
| [Battle for Wesnoth](https://github.com/wesnoth/wesnoth) | 7,041 | 1,313 | Compare how silhouettes and terrain separate during crowded encounters. Dim pearls in boss fights. |
| [SuperTuxKart](https://github.com/supertuxkart/stk-code) | 5,542 | 1,303 | [Slipstream](https://github.com/supertuxkart/stk-code/blob/master/src/graphics/slip_stream.cpp) rewards maintaining a line. Link three pearls to ride a current. |
| [SuperTux](https://github.com/SuperTux/supertux) | 3,251 | 646 | Its [swimming controls](https://github.com/SuperTux/supertux/blob/master/src/object/player.cpp) informed the speed requirement. A stationary magnet cannot trigger a glide. |

No game source, characters, maps or art were imported from those projects.

## Graphics tools reviewed

| Project | Stars | Forks | Best use |
| --- | ---: | ---: | --- |
| [Pixelorama](https://github.com/Orama-Interactive/Pixelorama) | 11,508 | 647 | Check sprite silhouettes and compare animation frames at a small scale. |
| [Material Maker](https://github.com/RodZill4/material-maker) | 6,619 | 468 | Author weathering, pigment and stone textures offline. |
| [Postprocessing](https://github.com/pmndrs/postprocessing) | 3,123 | 287 | Study film grain, light shafts and color grading for a future WebGL renderer. |
| [WebGL Water](https://github.com/evanw/webgl-water) | 1,289 | 271 | Study light refracting through water. The current implementation uses cached paintings and moving shafts. |
| [PixiJS filters](https://github.com/pixijs/filters) | 1,172 | 188 | Compare techniques for water distortion and illumination. |

These tools are references. Installing new renderers or filters is unnecessary for the Canvas build.

## Material included in the offline game

- [simplex-noise.js](https://github.com/jwagner/simplex-noise.js) (1,860 stars) supplies the two-dimensional noise and permutation functions for the dive chart. [Local copy](../assets/simplex.js) uses version 4.0.3 with unused dimensions and module exports removed. Keep Jonas Wagner’s MIT notice in the distributed script.
- [Cinzel](https://github.com/NDISCOVER/Cinzel) and [Barlow](https://github.com/jpt/barlow) use the Latin regular cut distributed by [Fontsource](https://github.com/fontsource/fontsource). Include both SIL Open Font Licenses in the HTML.
- The title painting and six habitat plates are original ImageGen illustrations. [Water](../water.js) layers light shafts, silt, moving schools and the Blender animation over those still plates. [Fauna](../fauna.js) builds twelve poses for each of ten marine species on demand. The pencil-like edges are part of the silhouettes.
- [Pelagia](../blender/Pelagia.blend) is the new player model. The generator animates the bell and trailing anatomy. Keep the full scene and the packed sprite together. Older Blender sources stay available for reference.
