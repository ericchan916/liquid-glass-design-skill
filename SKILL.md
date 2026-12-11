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

## 2. Material Decision Matrix

| Surface Type | When to Use | When NOT to Use |
| :--- | :--- | :--- |
| **`clear` Glass** | Small widgets, controls, or badges floating over color, imagery, gradients, or motion. | Over flat monochrome panels (reads as a dull grey pill); long forms or heavy reading copy. |
| **`tinted` Glass** | Primary CTA or status control over a flat/empty panel (`bg-sky-500 text-white`). | When backdrop refraction is the visual centerpiece. |
| **Plain Surface** | Sidebars, navigation rails, code blocks, API tables, modal backdrops, and large layout boxes. | Floating HUD widgets or tactile hero controls. |

## 3. Optical Calibration Presets

Choose the `bendMode` and optical curve based on whether the surface **holds content** or **invites touch**:

- **Holding Surface (`GlassCard` — `bendMode: 'radial'`)**:
  - Pulls backdrop toward card center by `6.5%` of viewport (`refraction: 1`), decaying steeply via `(1 - d / (0.7 × half))^12` (`bendDepth: 0.7`, `bendCurve: 12`) so content center remains crisp while edges refract.
  - Frost & chroma: `blur: 3px`, `saturation: 1.5`, `dispersion: 0`, `cursorLight: false` (cards stay calm under the pointer—never swell on hover).
- **Interactive Control (`GlassButton` / `GlassTabs` — `bendMode: 'edge'` or `'bezel'`)**:
  - `bezel` (Glisse formula): `1.22px` directional specular rim shine from upper-left (`rimShine`), chromatic `dispersion` (`~0.6`), spring-driven pointer `swell`, and `mirror` reflection of colorful neighbors.
  - Deep dive into shader uniforms, `dom-snapshot` boundaries, and CSS fallbacks: [Optical Physics & WebGL2 Architecture](./references/optical-physics.md).

## 4. Whole-Screen Spatial & Architectural Grammar

When composing full applications or editorial sites around liquid glass:

- **Single-Height Control Rows**: Every control in a horizontal toolbar shares a strict `40px` (`md`) or `48px` (`lg`) height via size props—never scale or override heights arbitrarily.
- **Minimum Separation**: Keep `≥ 8px` gaps between adjacent independent glass buttons unless intentionally fused inside `GlassButtonGroup` (where SDF smooth-min cohesion melts neighbors together).
- **Architectural Frame**: Pair fluid glass demos against a disciplined editorial grid—vertical structural rails (`--rail`), `7px × 7px` corner `.rivet` nodes at rule intersections, `Cal Sans` display headlines (`-0.03em` tracking), `Geist` body text, and `Geist Mono` specs/code.
- Complete CSS palette tokens (`:root` + `[data-theme="dark"]`), typography scale, and micro-interaction patterns: [Editorial Design Tokens & Chrome](./references/editorial-tokens.md).

## 5. Implementation & Audit Workflow

1. **Prefer Verbatim Registry Installation**: When adopting Liquid Glass UI in React 19 + Tailwind v4, install via `shadcn@4.24.1` (`https://liquidglass.onemorethink.dev/r/<component>.json`) or copy `src/components/liquid-glass/` verbatim. Never rewrite or "simplify" `engine.ts` shaders—visual fidelity depends on exact constants.
2. **Dark Mode Wiring**: Bind Tailwind v4's `dark:` variant to `[data-theme=dark]` (`@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`) so glass fallback classes and borders switch accurately alongside shader uniforms.
3. **Give Clear Glass Something to Bend**: Place saturated gradients, moving color pills, or photography behind `clear` glass. Only set `live` when the backdrop animates (e.g., marquee pills or video); leave `live={false}` over still wallpapers.
4. **Accessibility & Motion**:
   - Keep `<canvas>` `aria-hidden="true"`; label semantic card groups (`role="group"` + `aria-label`).
   - Honor `prefers-reduced-motion`: freeze springs at target and halt backdrop marquees.
   - Verify `[data-glass-tone]` contrast on both light and dark themes.
5. **Pre-Ship Check**: Review the full 21-component verb taxonomy and layout checklist in [Component Verbs & Whole-Screen Checklist](./references/component-verbs.md).
