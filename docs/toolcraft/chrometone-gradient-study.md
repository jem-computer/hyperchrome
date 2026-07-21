# ChromeTone V2 Environment Study

## Source

- Photoshop gradient library: `CHROMETONE V2 GRADIENTS.grd`
- Format: Photoshop `8BGR`, version 5 descriptor data
- Parsed records: 52 gradients
- Product reference: ChromeTone V2 overview images supplied on 2026-07-17

The playground exposes a curated environment library built from the eight named base ramps in the supplied product overview. The source also contains bevel ramps, but Infinite Chrome intentionally does not apply those as a second material-color layer: bevels and faces physically reflect the same complete world, so mountain, sun, terrain, and camera-motion detail remain coherent across the mesh.

## Curated environment mapping

| Infinite Chrome environment | Photoshop base source | Horizon split |
| --- | --- | --- |
| Desert Chrome 01 | `DSCT BASE [DEFAULT]` | 0.601 / 0.614 |
| Desert Chrome 02 | `DESCHROME01` | 0.601 / 0.614 |
| Blue Sea Chrome | `DSCT BASE 07` | 0.601 / 0.614 |
| Pink Cloud Chrome | `PINK CLOUD BASE` | 0.624 / 0.636 |
| Blue / Red Chrome | `DSCT BASE 04` | 0.601 / 0.614 |
| 80s Chrome | `WHYISEVERYTHINGCHROME - BASE` | 0.601 / 0.614 |
| Gold Chrome | `DSCT BASE [GOLD]` | 0.601 / 0.614 |
| Hot Sunset Chrome | `SUNSET` | 0.585 / 0.598 |

## Renderer interpretation

Each base ramp has a narrow authored black/white transition between its two reflected fields. Infinite Chrome splits there, reverses the tail into a tinted-sky-to-white-horizon gradient, reverses the leading segment into a black-horizon-to-colored-ground gradient, and preserves the Photoshop midpoint curve while sampling both into ordinary editable controls. The existing retained environment canvas then composes those palettes with the sun, stars, three mountain ranges, foreground terrain, and atmosphere.

The TSL material samples that complete equirectangular texture directly. Front faces use the planar environment probe for readable horizontal vistas, angled bevels use the reflected direction, and their normal-weighted transition preserves both the mountain silhouette and view-dependent motion.

## Acceptance

- Eight ChromeTone choices live in the existing Environment picker alongside the five original reflected worlds.
- Every choice supplies editable Sky and Ground gradients and retains mountains, sun, terrain, and atmosphere.
- The material has no ChromeTone lookup texture, palette strength, or replacement-color layer.
- The public library exposes the decoded palette data and complete environment presets for arbitrary R3F consumers.
