---
name: Infinite Chrome
description: A real-time material instrument for cinematic 1980s desert chrome.
colors:
  furnace-void: "#070808"
  smoked-panel: "#0C0E0F"
  graphite-edge: "#302F2B"
  warm-phosphor: "#EAE0CB"
  oxidized-sky: "#87ACD2"
  sun-gold: "#DCA640"
  desert-ember: "#B7652A"
  instrument-muted: "#85817B"
typography:
  title:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.14em"
  body:
    fontFamily: "Inter, Helvetica Neue, sans-serif"
    fontSize: "12px"
    fontWeight: 450
    lineHeight: 1.35
    letterSpacing: "0"
  label:
    fontFamily: "JetBrains Mono, SFMono-Regular, monospace"
    fontSize: "10px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  control: "3px"
  panel: "5px"
spacing:
  hairline: "4px"
  control: "8px"
  group: "12px"
  panel: "16px"
components:
  button-primary:
    backgroundColor: "{colors.warm-phosphor}"
    textColor: "{colors.furnace-void}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "10px 14px"
  button-quiet:
    backgroundColor: "{colors.smoked-panel}"
    textColor: "{colors.warm-phosphor}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "8px 10px"
---

# Design System: Infinite Chrome

## 1. Overview

**Creative North Star: "The Airbrush Material Instrument"**

Infinite Chrome pairs the disciplined density of an optical instrument with the impossible physical drama of an airbrushed 1980s poster. The interface recedes into a smoked-black perimeter so the render reads first, but every control remains exact, legible, and close at hand. The canvas should feel like a dark studio where one monumental artifact is being tuned under hot lights.

The visual system rejects generic synthwave, purple cyberpunk, glass-card decoration, and clean luxury chrome. Its warmth comes from sun-gold edge light, desert bounce, warm phosphor labels, and subtle analog wear against oxidized sky reflections.

**Key Characteristics:**

- A nearly black, uninterrupted canvas occupying most of the viewport.
- Thin structural borders and compact tabbed controls instead of floating cards.
- Warm instrument typography with restrained blue and gold signals.
- Material spectacle concentrated in the WebGL render, not sprayed across the UI.
- A high-information desktop layout that collapses deliberately on smaller screens.

## 2. Colors

The palette behaves like a dark optical bench lit by a cold sky and a low desert sun.

### Primary

- **Warm Phosphor** (`#EAE0CB`): Primary text and the rare filled action, warm enough to avoid sterile white.
- **Sun Gold** (`#DCA640`): Selected states, hot reflection cues, and quality indicators. It is functional, never decorative confetti.

### Secondary

- **Oxidized Sky** (`#87ACD2`): Cool environment controls, spectral ramps, and reflective highlights.
- **Desert Ember** (`#B7652A`): The lower half of the material palette and warnings that need warmth without alarm-red severity.

### Neutral

- **Furnace Void** (`#070808`): Canvas surround and deepest background.
- **Smoked Panel** (`#0C0E0F`): Control surfaces and top toolbar.
- **Graphite Edge** (`#302F2B`): Hairline separators, rails, and field outlines.
- **Instrument Muted** (`#85817B`): Secondary labels, units, and inactive controls.

### Named Rules

**The Reflected Color Rule.** Saturated color belongs inside the material render or in controls that directly edit that color. The shell remains smoked, warm, and quiet.

**The No Pure Extremes Rule.** Never use pure black or pure white. The void is warm-black and the lightest UI tone is phosphor cream.

## 3. Typography

**Display Font:** The authored 3D type geometry, never CSS gradient text
**Body Font:** Inter (with Helvetica Neue fallback)
**Label/Mono Font:** JetBrains Mono (with SFMono-Regular fallback)

**Character:** The interface uses compact contemporary instrument typography so it does not cosplay the source era. The rendered object carries the historical display character; the shell supplies clarity and precision.

### Hierarchy

- **Title** (600, `14px`, 1.1): Product name and major toolbar destinations, tracked wide and uppercase.
- **Body** (450, `12px`, 1.35): Explanatory text and preset names, used sparingly.
- **Label** (500, `10px`, `0.08em`, uppercase): Panel tabs, parameter names, units, and status data.

### Named Rules

**The One Artifact Rule.** Only the WebGL object gets display typography. Buttons, tabs, data, and labels remain calm and technical.

## 4. Elevation

The shell is flat and structural. Depth comes from tonal layering, one-pixel graphite borders, and the luminous render. Controls do not float on diffuse shadows; panels join edge to edge like instrument modules.

### Shadow Vocabulary

- **Canvas falloff** (`0 0 80px rgba(220, 166, 64, 0.05)`): A barely visible warm atmosphere around the rendered object, never around ordinary panels.
- **Focus emission** (`0 0 0 1px #EAE0CB, 0 0 16px rgba(135, 172, 210, 0.18)`): Keyboard focus on active controls.

### Named Rules

**The Light Belongs to the Material Rule.** UI elevation never competes with bloom, flare, halation, or reflected highlights.

## 5. Components

### Buttons

- **Shape:** Tight instrument corners (`3px`) with thin graphite borders.
- **Primary:** Warm Phosphor fill, Furnace Void text, compact label typography, and `10px 14px` padding.
- **Hover / Focus:** Hover warms toward Sun Gold; focus uses the Focus Emission treatment with no layout movement.
- **Secondary / Ghost:** Smoked Panel fill or transparent background, Warm Phosphor text, and a Graphite Edge outline.

### Chips

- **Style:** Small rectangular preset states, never rounded pills. Inactive chips are smoked and outlined.
- **State:** Selection uses a low-chroma gold tint plus a Sun Gold keyline and matching text.

### Cards / Containers

- **Corner Style:** Minimal rounding (`5px`) only at the outer application boundary.
- **Background:** Furnace Void for the canvas, Smoked Panel for controls.
- **Shadow Strategy:** Flat by default; see Elevation.
- **Border:** One-pixel Graphite Edge rules organize the shell.
- **Internal Padding:** `12px` for groups and `16px` for major panel regions.

### Inputs / Fields

- **Style:** Dark native-feeling fields, thin rails, precise square thumbs, and visible numeric values.
- **Focus:** Warm Phosphor keyline with a restrained Oxidized Sky emission.
- **Error / Disabled:** Errors use Desert Ember plus text; disabled controls reduce contrast but retain labels and structure.

### Navigation

The top bar is a thin desktop instrument rail. Product identity sits left, preset selection stays central, live performance data and the primary copy action sit right. Tabs inside the control panel are uppercase mono labels with a single Oxidized Sky underline for the active state.

### Material Stage

The stage is the signature component. It uses a black atmospheric void, a restrained ground reflection, and one to five optional flare glints sampled from the front silhouette of the text. Flares never float free in the environment or generate ghost chains. Dragging orbits the camera around the lockup within a narrow editorial range; it never pans the canvas.

### Selected DiffUI Direction D

The production screen follows the selected archival material-lab direction: a dominant chrome lockup, a smoked instrument perimeter, amber selection signals, and a visual environment browser. The preset cards are authored worlds rather than palette swatches, and each selection changes the sky, ground, horizon, mountain range, fog, and ambient light as one environment.

Face reflection modes expose mirror, clear-coat, and mixed responses. Extrusions expose chrome, brushed metal, and anodized treatments. Geometry exposes bevel segmentation and one-point extrusion controls, while optics remain restrained enough that the reflected environment stays legible.

The optical stack keeps its artifacts physically distinct. Black Mist is broad, low-threshold lens diffusion that lifts and softens highlight energy. Halation is a warm red-orange emulsion halo around clipped highlights, never RGB channel separation or chromatic aberration.

### Reflection World and Visible Backdrop

The reflection world and the camera-visible backdrop are independent channels. The reflection world owns material response, lighting, atmosphere, and color cohesion even when it is visually hidden. The visible backdrop may show that world, replace it with a starscape or solid studio void, or accept an injected texture without changing what the chrome reflects.

## 6. Do's and Don'ts

### Do:

- **Do** keep the WebGL stage visually dominant at desktop sizes and preserve a minimum useful stage height on compact screens.
- **Do** express parameters as horizon, mountain shape, bevel, extrusion, spectral tint, bloom, halation, mist, and grain.
- **Do** let broad reflections, sharp horizon breaks, bevel separation, and warm lower bounce build the chrome illusion together.
- **Do** start with the dazzling quality profile and adapt sample counts, pixel ratio, and secondary optics to actual capability.
- **Do** use one-pixel Graphite Edge dividers and tight rectangular controls.

### Don't:

- **Don't** use glossy trap-mixtape chrome, one-gradient Photoshop effects, or clean luxury-product chrome.
- **Don't** use generic synthwave grids, purple cyberpunk neon, or liquid-glass UI tropes.
- **Don't** add glassmorphism cards, gradient text, decorative pills, or nested card grids.
- **Don't** present arbitrary shader noise as material depth; every noise field must describe terrain, atmosphere, film, or optical behavior.
- **Don't** put bloom or glow around ordinary interface components; light belongs to the rendered material.
