# Editorial Design Tokens & Architectural Chrome

Visual system distilled from `liquidglass.onemorethink.dev` (`styles-dzJ0PXr5.css`), pairing tactile WebGL2 glass stages with razor-sharp Swiss-editorial documentation framing.

## 1. Dual-Theme Palette Tokens

Bind Tailwind v4 dark mode to `[data-theme="dark"]` rather than `.dark` so CSS fallbacks and UI chrome share one source of truth:

```css
@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));
```

### Light Mode (`:root`)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--background` | `#fbfbfc` | Page canvas (slightly cool off-white, never harsh `#fff`) |
| `--surface` | `#ffffff` | Elevated cards, API tables, popovers, stage header |
| `--stage` | `#ececee` | Neutral stage backdrop behind live glass demos |
| `--code` | `#f6f6f7` | Code blocks & CLI install bars |
| `--muted` | `#f3f3f5` | Active nav items, segmented tabs, hover fills |
| `--foreground` | `#0b0b0c` | Primary ink |
| `--muted-foreground` | `#66666e` | Lead paragraphs, secondary labels |
| `--faint` | `#6e6e75` | Eyebrows, timestamps, line metadata |
| `--border` | `#00000014` | 8% black architectural hairlines |
| `--border-strong` | `#00000024` | 14% black hover/input borders |
| `--rail` | `#0a142813` | Outer vertical frame rails |
| `--node` | `#0a142833` | `.rivet` square pin outline |
| `--brand` / `--ring` | `#3291ff` / `#2788f5` | `Updated` badges & focus rings |

### Dark Mode (`[data-theme="dark"]`)
| Token | Value | Role |
| :--- | :--- | :--- |
| `--background` | `#08090a` | Deep obsidian canvas |
| `--surface` | `#0d0e10` | Cards, tables, stage chrome |
| `--stage` | `#121315` | Stage backdrop behind moving color pills |
| `--code` | `#0d0e10` | Code blocks & terminal bars |
| `--muted` | `#131416` | Active nav pill & hover surfaces |
| `--foreground` | `#f4f4f5` | Crisp off-white ink |
| `--muted-foreground` | `#8e8f98` | Secondary copy |
| `--faint` | `#7c7d85` | Muted metadata & breadcrumbs |
| `--border` | `#ffffff13` | ~7.5% white architectural hairlines |
| `--border-strong` | `#ffffff24` | ~14% white interactive borders |
| `--rail` | `#dce6ff14` | Outer vertical frame rails |
| `--node` | `#dce6ff3d` | `.rivet` square pin outline |

### Semantic Status & Syntax Tokens
- **Changelog badges**:
  - Light: `--kind-new: #007044`, `--kind-improved: #1b5bcc`, `--kind-fixed: #954f00`, `--kind-removed: #b4234a`
  - Dark: `--kind-new: #4fd6a0`, `--kind-improved: #7cb0ff`, `--kind-fixed: #f2c27b`, `--kind-removed: #f58aa6`
- **Syntax tokens**:
  - Light: keyword `#b4237e`, string `#0a7d55`, tag `#2463d6`, attr `#8a4f00`, comment `#707078` (italic)
  - Dark: keyword `#f37ac2`, string `#6fd3a3`, tag `#7cb0ff`, attr `#f2c27b`, comment `#7b7b85` (italic)

## 2. Typography Scale

- **Display (`--font-display`)**: `"Cal Sans", "Geist", ui-sans-serif, system-ui, sans-serif` — used exclusively for brand marks, hero headlines, and major section headings (`h1` at `36–42px`, `tracking-[-0.03em]`; `h2` at `22px`, `tracking-[-0.02em]`).
- **UI & Body (`--font-sans`)**: `"Geist", ui-sans-serif, system-ui, sans-serif` — clean geometric proportions with `tabular-nums` for dates, percentages, and timers.
- **Code (`--font-mono`)**: `"Geist Mono", ui-monospace, monospace` — filenames, CLI commands, API prop types, and version tags.
- **Custom Scale**: `micro` (`0.6875rem`), `caption` (`0.75rem`), `ui` (`0.8125rem`), `body-sm` (`0.875rem`), `body` (`0.9375rem`, line-height `1.7`), `lead` (`1.0625rem`, line-height `1.6`), `title` (`1.375rem`).

## 3. Architectural Chrome & Micro-Interactions

### Framed Rails & `.rivet` Pins
Wrap the page shell (`max-w-[1380px]`) in vertical `border-x border-rail` rails and place `7px × 7px` `.rivet` square pins at header and footer intersections:

```css
.rivet {
  position: absolute;
  z-index: 2;
  width: 7px;
  height: 7px;
  border-radius: 2px;
  background: var(--background);
  box-shadow: 0 0 0 1px var(--node);
  pointer-events: none;
}
```

### Smooth `<details>` Disclosure (`details.disclose`)
Uses CSS `interpolate-size: allow-keywords` + `--ease-out` (`cubic-bezier(.23, 1, .32, 1)`) with `filter: blur(2px)` entrance:

```css
details.disclose::details-content {
  opacity: 0;
  filter: blur(2px);
  height: 0;
  transition: height .3s var(--ease-out), opacity .3s var(--ease-out),
              filter .3s var(--ease-out), content-visibility .3s allow-discrete;
  overflow: clip;
}
details.disclose[open]::details-content {
  opacity: 1;
  filter: none;
  height: auto;
}
```

### Blurred Icon Swap (`.icon-swap`)
Overlaps two icons in `grid-area: 1 / 1` and transitions `opacity`, `scale(.25)`, and `filter: blur(4px)` for copy confirmations and theme toggles.

### Edge-Faded Backdrop Marquee
Animate two identical halves (`translateX(-50%)`) over `--stage`, masked horizontally with an inline SVG `linearGradient` fading from `0` opacity at `0%` and `100%` to `1` between `10%` and `90%`. Always disable under `@media (prefers-reduced-motion: reduce)`.
