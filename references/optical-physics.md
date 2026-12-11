# Optical Physics & WebGL2 Architecture

Reference specification distilled from `engine.ts`, `dom-snapshot.ts`, `glass-layer.tsx`, and `glass-card.tsx` (Liquid Glass UI v3.4 Beta, MIT).

## 1. Single-Context Shared Renderer (`engine.ts`)

Browsers limit active WebGL contexts per page (typically 8–16). Liquid Glass avoids context exhaustion by creating **one offscreen WebGL2 canvas** shared across the entire document:

1. Each `<GlassLayer>` registers a `GlassView` with a lightweight `<canvas aria-hidden="true">` inside its `[data-glass-host]` container.
2. The shared `engine.ts` renders each dirty/active glass surface into the WebGL2 framebuffer, then blits the result (`drawImage` / `texSubImage2D`) into the host's local 2D `<canvas>`.
3. The host `<canvas>` intentionally bleeds past the element bounds (e.g., `left: -9px; top: -11px; width: W + 16px; height: H + 20px` at 2× DPR) to accommodate rim refraction and outer edge anti-aliasing.
4. **Cost Model**: The `requestAnimationFrame` loop runs **only** while:
   - A physics spring is moving (`press`, `growX`, `growY`, `scale`, `drop`),
   - A surface has `live={true}` and is visible in the viewport,
   - Pointer/focus light (`cursorLight`) is updating, or
   - A DOM/theme/scroll mutation dirtied a backdrop snapshot.
   At rest, the loop cancels itself (`0` GPU frames).

## 2. DOM Snapshot Pipeline (`dom-snapshot.ts`)

Because WebGL2 shaders cannot sample arbitrary HTML pixels directly from the compositor, `dom-snapshot.ts` walks the underlying DOM subtree and paints a 2D texture onto an offscreen canvas at the glass's exact screen coordinates.

### What Is Captured
- Solid background colors, `linear-gradient`, and `radial-gradient`
- Background images, `<img>`, `<video>`, and `<canvas>` (with `object-fit` and `background-position`)
- Rounded borders (`border-radius` per corner, including asymmetric radii like `rounded-t-3xl`)
- Text nodes and inline `<svg>` icons
- Single-gradient `mask-image` / `-webkit-mask-image` (such as edge-fade ramps on marquee rows)
- Elements painted in CSS stacking order: negative `z-index` → content → positioned → positive `z-index`

### Known Snapshot Boundaries (Design Around These)
- **Not captured**: CSS `box-shadow`, `::before` / `::after` pseudo-elements, `conic-gradient`, multi-layer masks, CSS 2D/3D `transform: rotate()`, and CSS `filter`s.
- **CORS constraint**: Cross-origin `<img>` assets are re-requested with CORS; if the origin denies CORS, the image is omitted so the WebGL texture is never tainted.
- **Performance rule**: Use `live={true}` *only* when underlying content animates behind the glass (e.g., marquee pills). Over static wallpapers or gradients, omit `live` so the snapshot is taken once and cached.

## 3. Refraction Modes & Exact Constants

### Mode A: `bendMode: 'radial'` (Calm Holding Surface — `GlassCard`)
Used where content sits inside the glass and must stay legible without wobble:

```ts
const CARD_OPTICS = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: '#000000',
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
}

const LIGHT_TINT = 0.85
const DARK = {
  tintColor: '#282828',
  tint: 0.62,
  borderColor: '#ffffff',
  borderAlpha: 0.45,
  outlineColor: '#000000',
  outlineAlpha: 0.17,
}
const BLUR = 3 // CSS px equivalent
const SHADOW = '0 16.5px 36px rgba(0, 0, 0, 0.08), 0 26.4px 55.9px rgba(0, 0, 0, 0.08)'
```

- **Physics**: Rim pulls backdrop pixels toward the card center by `6.5%` of the viewport (`× refraction`), falling off as $(1 - d / (0.7 \times \text{half}))^{12}$. Center stays sharp and flat; only the perimeter bends.
- **Warning on Photography**: Because `LIGHT_TINT = 0.85` and `DARK.tint = 0.62`, bare `<GlassCard />` looks opaque and milky over photos or dark hero backdrops. Use `CRYSTAL_CARD_OPTICS` (`presets.ts`) for floating hero badges/cards.

### Mode B: `bendMode: 'bezel'` (`CRYSTAL_*_OPTICS` Presets for Hero / Photo Overlays)
Defined in `components/liquid-glass/presets.ts` (`CRYSTAL_PILL_OPTICS`, `CRYSTAL_TRACK_OPTICS`, `CRYSTAL_BUTTON_OPTICS`, `CRYSTAL_CARD_OPTICS`):
- Light bends straight inward from the rim as through a rounded physical bezel (`bendDepth`: bezel width as a fraction of half the shorter side; `0.85–0.92` for pills/orbs, `0.42–0.48` for capsules/badges).
- Features strong refraction (`2.2–2.8`), subtle center zoom (`1.05–1.18`), directional `rimShine` (`0.85–1.0`), chromatic `dispersion` (`0.55–0.85`), and high chroma (`saturation: 1.55–1.75`).
- **Critical `darkGlass` Auto-Detection Trap**: `glass-layer.tsx` computes luminance of `host.parentElement` (`surfaceColorOf`) and activates `darkGlass = true` inside dark containers (such as `#202b22` hero stages). Without explicit `optics.dark.tint` (`0.10–0.18`), the dark-mode branch silently overrides your low `tint` prop with `0.62` or `0.48`, turning glass muddy. All `CRYSTAL_*_OPTICS` presets lock `dark.tint` to `0.10–0.18`.
- **Clean Multi-Layer Sampling (`backdrop` + `except`)**: Always pass `backdrop="<stage-selector>"` and `except="<controls-wrapper>"` on floating hero glass so sibling WebGL2 canvases never double-sample or blur one another, plus `live` when underlying media crossfades or animates.
- **Permanently-Transparent Segmented Control (`GlassSegmentedControl`)**: Pairs a `CRYSTAL_TRACK_OPTICS` outer capsule with a `CRYSTAL_PILL_OPTICS` spring-gliding active pill (`omega: 15, zeta: 0.68`) and velocity-coupled droplet stretch (`glass-segmented-control.tsx`), avoiding opaque resting `[data-glass-highlight]` stickers.

### Mode C: `bendMode: 'edge'` (Default Interactive Control)
- Bends along the bevel contour with pointer-reactive `cursorLight`, Fresnel glow, warm bottom caustic (`vec3(1.0, 0.92, 0.86)`), and `mirror` sampling of adjacent colorful elements.
- Supports SDF smooth-min **cohesion** (`COHESION`) so neighboring `GlassButton`s, `GlassActionButton` droplets, and `GlassSelect` necks melt organically when close.

## 4. Progressive CSS Fallback Pattern

Never leave a component unstyled before hydration or when WebGL2 is unavailable. Mirror the optical defaults in CSS custom properties on `[data-glass-host]`:

```css
/* Host container classes */
border border-transparent
bg-white/(--glass-card-tint)
text-neutral-900
backdrop-blur-(--glass-card-blur)
backdrop-saturate-150
dark:border-white/45
dark:bg-[#282828]/(--glass-card-tint-dark)
dark:text-white
data-[glass-tone=dark]:text-white
data-[glass-tone=light]:text-neutral-900
```

Once WebGL2 draws its first frame, the engine sets `data-glass-ready=""` and computes `data-glass-tone="light" | "dark"` from the actual luminance under the card so foreground typography always maintains readable contrast.
