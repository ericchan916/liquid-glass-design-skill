---
name: liquid-glass-design
description: >-
  Design system, optical physics, and architectural UI guidelines distilled from
  Liquid Glass UI (liquidglass.onemorethink.dev). Use when designing or building
  Apple-inspired physical Liquid Glass interfaces, refracting WebGL2 glass
  surfaces, editorial dark/light documentation or product sites, or auditing
  glass UI for optical accuracy, component verb clarity, and accessibility.
---

# Liquid Glass Design System

Physical liquid glass is an **optical lens**, not a flat translucent rectangle with `backdrop-filter: blur()`. Real glass bends background light inward along its rim, boosts chroma slightly through the lens body, adapts its edge treatment between light and dark environments, and only moves or redraws when physics or underlying content demands it.

## 1. Core Design Philosophy

1. **Optical Lens over CSS Box**: Flat CSS `backdrop-filter` leaves edges unbent and lifeless. True liquid glass samples the page behind it (via `dom-snapshot` + WebGL2) to compute edge refraction, curvature falloff, and rim luminance, while retaining CSS custom-property fallbacks so first paint and non-WebGL environments never render a blank box.
2. **Glass on Controls, Plain Panels**: Reserve glass for interactive controls (`Button`, `Tabs`, `Slider`, `Switch`, `Popover`) and small floating content widgets (`Card`). Layout chrome—sidebars, inspectors, stage frames, and long-form containers—must remain plain solid surfaces (`--surface`, `--background`) with crisp hairlines (`--border`).
3. **One Verb, One Component**: Never overload a component with overlapping metaphors. Each glass primitive owns a single physical verb: *Press* (`GlassButton`), *Merge* (`GlassActionButton`), *Travel* (`GlassTabs`), *Flow* (`GlassBadge`), *Drag* (`GlassSlideToConfirm`), *Hold* (`GlassCard`), *Slide* (`RangeSlider`), *Flip* (`Switch`), *Tick* (`Checkbox`), *Stretch* (`GlassSelect`).
4. **Zero-Cost Idle Rendering**: A single shared WebGL2 context renders every glass surface on screen and copies results into per-host 2D `<canvas>` layers. At rest, the animation loop halts completely (`0%` GPU). Only surfaces marked `live` repaint per frame when backdrops animate behind them.
5. **Light/Dark Asymmetry**: Light glass relies on heavier white tint (`0.85`) and a two-layer drop shadow with **no edge line**; dark glass uses lower grey tint (`0.62` of `#282828`) paired with a crisp `0.95px` inner white hairline (`45%`) and `0.1px` outer black outline (`17%`) so edges stay legible against dark backdrops.

## 2. Hero / Photo Overlay vs. Plain Page — Zero Milky Plastic Rule

AI agents frequently fail by putting high-tint or flat CSS glass on top of photography, making controls look like **opaque milky plastic stickers**. Choose your optical preset by backdrop contrast:

### A. Photo, Hero, Video & Showcase Overlays (DEFAULT for visual impact)
Always use the built-in `CRYSTAL_*_OPTICS` presets from `./components/liquid-glass` (`tint: 0.08–0.18`, `blur: 0–1.0`, `bendMode: 'bezel'`, `bendDepth: 0.42–0.92`, `refraction: 2.2–2.8`, `zoom: 1.05–1.18`, `dispersion: 0.55–0.85`, `rimShine: 0.85–1.0`, `saturation: 1.55–1.75`, **plus explicit low `optics.dark.tint`**):

- **Floating HUD / Photo Badge**: `<div data-glass-host=""><GlassLayer material="clear" backdrop=".scene" except=".hud" live tint={0.18} blur={0.8} swell optics={CRYSTAL_CARD_OPTICS} />…</div>`
- **Segmented Controls Over Photos/Gradients**: Use **`<GlassSegmentedControl />`** (`GLASS_PILL_OPTICS` + `CRYSTAL_TRACK_OPTICS`) — **never** `[data-glass-highlight]` + `GlassLens`.
- **Circular Icon Buttons / Pills**: `<GlassLayer material="clear" backdrop=".scene" except=".controls" live tint={0.12} blur={0.2} optics={CRYSTAL_BUTTON_OPTICS} />`

### CRITICAL Anti-Milky-Glass Guardrails (NEVER DO)
1. **NEVER put bare `<GlassCard />` (`tint: 0.85` default) over photography or dark stages** — it renders an 85% opaque white card that hides refraction. Use `CRYSTAL_CARD_OPTICS` + `tint={0.18}` + `blur={0.8}` instead.
2. **NEVER use opaque CSS `[data-glass-highlight]` (`bg-white`, `#f1f3e8`) + `<GlassLens>` on hero/photo bars** — `GlassLens` only renders glass mid-travel and snaps back to flat opaque CSS at rest. Use `<GlassSegmentedControl>` so BOTH the outer capsule and the active sliding pill stay **permanently transparent refracting WebGL2 glass** with spring-stretched motion.
3. **NEVER omit `optics.dark.tint` inside dark containers (`bg-[#121612]`, `.scene`)** — `surfaceColorOf()` auto-detects dark parents (`darkGlass = true`) and silently overrides low `tint` up to `0.62`, turning glass muddy brown/grey. Always set `dark: { tint: 0.10–0.18, ... }` (`CRYSTAL_*_OPTICS` does this automatically).
4. **ALWAYS pass `backdrop`, `except`, and `live` over dynamic hero stages** — pass `backdrop=".stage"` + `except=".stage-controls"` + `live` so sibling canvases never double-blur each other, and **always transition background media** (`opacity` + subtle `scale` ease) instead of 0ms hard cuts.

## 3. Material Decision Matrix

| Surface Type | When to Use | When NOT to Use |
| :--- | :--- | :--- |
| **Crystal Photo Glass (`CRYSTAL_*`)** | Floating controls, segmented pills, orb buttons, and HUD badges over photos, video, or dark/colorful stages. | Multi-paragraph body prose or dense API tables. |
| **Frosted Doc Card (`GlassCard` `0.85`/`0.62`)** | Bright white/light-grey documentation stages (`#ececee`) where legibility over harsh colors matters more than crystal clarity. | Over hero photography or rich natural scenes (looks milky/opaque!). |
| **`tinted` Glass** | Primary CTA or status control over a flat/empty panel (`bg-sky-500 text-white`). | When backdrop refraction is the visual centerpiece. |
| **Plain Surface** | Sidebars, navigation rails, code blocks, API tables, modal backdrops, and large layout boxes. | Floating HUD widgets or tactile hero controls. |

## 4. Optical Calibration Presets

Choose the preset and `bendMode` based on whether the surface **floats over rich media**, **invites touch**, or **holds light-doc copy**:

- **Hero / Photo Overlay (`CRYSTAL_PILL_OPTICS`, `CRYSTAL_TRACK_OPTICS`, `CRYSTAL_BUTTON_OPTICS`, `CRYSTAL_CARD_OPTICS` — `bendMode: 'bezel'`)**:
  - Low tint (`0.08–0.18`, dark override locked to `0.10–0.18`), crisp Glisse bezel dispersion (`0.55–0.85`), strong edge refraction (`2.2–2.8`), subtle center zoom (`1.05–1.18`), and `rimShine` specular rim (`0.85–1.0`).
- **Light-Doc Holding Surface (`GlassCard` default — `bendMode: 'radial'`)**:
  - Pulls backdrop toward card center by `6.5%` of viewport (`refraction: 1`), decaying steeply via `(1 - d / (0.7 × half))^12` (`bendDepth: 0.7`, `bendCurve: 12`) with heavier frost/tint (`0.85` light / `0.62` dark). Only for bright neutral stages, not photo overlays.
- **Deep Dive**: Shader uniforms, `darkGlass` auto-detection rules, `<GlassSegmentedControl>` spring mechanics, and `dom-snapshot` boundaries: [Optical Physics & WebGL2 Architecture](./references/optical-physics.md).

## 5. Whole-Screen Spatial & Architectural Grammar

When composing full applications or editorial sites around liquid glass:

- **Single-Height Control Rows**: Every control in a horizontal toolbar shares a strict `40px` (`md`) or `48px` (`lg`) height via size props—never scale or override heights arbitrarily.
- **Minimum Separation**: Keep `≥ 8px` gaps between adjacent independent glass buttons unless intentionally fused inside `GlassButtonGroup` (where SDF smooth-min cohesion melts neighbors together).
- **Architectural Frame**: Pair fluid glass demos against a disciplined editorial grid—vertical structural rails (`--rail`), `7px × 7px` corner `.rivet` nodes at rule intersections, `Cal Sans` display headlines (`-0.03em` tracking), `Geist` body text, and `Geist Mono` specs/code.
- Complete CSS palette tokens (`:root` + `[data-theme="dark"]`), typography scale, and micro-interaction patterns: [Editorial Design Tokens & Chrome](./references/editorial-tokens.md).

## 6. Implementation & Audit Workflow

1. **Always Include Built-In Presets & Segmented Control**: Import directly from `components/liquid-glass` (`GlassSegmentedControl`, `GlassLayer`, `GlassCard`, `CRYSTAL_*_OPTICS`). Never rewrite `engine.ts` shaders.
2. **Dark Mode Wiring**: Bind Tailwind v4's `dark:` variant to `[data-theme=dark]` (`@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`) if using Tailwind, and always keep explicit `dark` overrides inside `optics` when rendering over dark photo stages.
3. **Give Clear Glass Something to Bend + Smooth Motion**: Place saturated photography, gradients, or moving pills behind glass; use smooth `opacity` + `scale` CSS transitions on backdrop media swaps alongside `live` + `backdrop` + `except`.
4. **Accessibility & Motion**:
   - Keep `<canvas>` `aria-hidden="true"`; label semantic card groups (`role="group"` + `aria-label`).
   - Honor `prefers-reduced-motion`: freeze springs at target and disable crossfade/ken-burns transitions.
   - Verify readable foreground contrast (`text-shadow` + crisp `#ffffff` ink over crystal glass).
5. **Pre-Ship Check**: Review the full 21-component verb taxonomy and layout checklist in [Component Verbs & Whole-Screen Checklist](./references/component-verbs.md).
