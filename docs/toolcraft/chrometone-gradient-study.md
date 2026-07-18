# ChromeTone V2 Gradient Study

## Source

- Photoshop gradient library: `CHROMETONE V2 GRADIENTS.grd`
- Format: Photoshop `8BGR`, version 5 descriptor data
- Parsed records: 52 gradients
- Product reference: ChromeTone V2 overview images supplied on 2026-07-17

The playground exposes a curated material library rather than all 52 internal records. The source file separates base and bevel ramps, so Infinite Chrome retains that distinction instead of flattening each look into one color gradient.

## Curated material mapping

| Infinite Chrome tone | Face source | Bevel source |
| --- | --- | --- |
| Physical Reflection | Unmapped reflection | Unmapped reflection |
| Desert Chrome 01 | `DSCT BASE [DEFAULT]` | `DSCT BEVEL DEFAULT` |
| Desert Chrome 02 | `DESCHROME01` | `DESCHROMEBV01` |
| Blue Sea Chrome | `DSCT BASE 07` | `DSCT BEVEL 08` |
| Pink Cloud Chrome | `PINK CLOUD BASE` | `DSCT BEVEL 014` |
| Blue / Red Chrome | `DSCT BASE 04` | `DSCT BEVEL 011` |
| 80s Chrome | `WHYISEVERYTHINGCHROME - BASE` | `Chrome_Bevel_22` |
| Gold Chrome | `DSCT BASE [GOLD]` | `DSCT BEVEL 015 [GOLD]` |
| Hot Sunset Chrome | `SUNSET` | `DSCT BEVEL 013` |

## Renderer interpretation

Photoshop applies these ramps across the artwork's vertical field. Infinite Chrome maps the face ramp across the planar environment probe and maps the bevel ramp across the reflected skybox direction. Surface-normal weighting blends between them, so the treatment keeps its horizontal chrome bands while still reacting to camera and object movement.

The extracted stop order, RGB colors, and midpoint shaping are sampled into retained 512 by 1 sRGB lookup textures. This resolution is finer than the source-position rounding used by the curated data and avoids rebuilding node materials when a tone changes. Tone Strength updates one uniform and updates to a custom tone map rewrite the two retained lookup textures in place.

## Acceptance

- Nine choices are present, including untreated Physical Reflection.
- Every authored choice changes the live material without rebuilding geometry.
- Face and bevel ramps remain visually distinct.
- Physical Reflection hides Tone Strength and restores the original environment material.
- Chrome Tone state is serializable and available through the reusable library preset.
