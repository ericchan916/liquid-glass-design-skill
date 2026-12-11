# Component Verbs & Whole-Screen Checklist

Distilled from `llms.txt` and `docs/layout.md` on `liquidglass.onemorethink.dev`.

## 1. The 21 Single-Verb Components

Every component owns a distinct kinetic or optical verb—never mix or overlap roles:

| Verb | Component | Physical / Optical Behavior | Extra Deps |
| :--- | :--- | :--- | :--- |
| **Press** | `GlassButton` | Clear or tinted glass; swells under pointer, bends page behind it. | `@ui-sdk/core`, `@ui-sdk/react` |
| **Merge** | `GlassActionButton` | Async CTA whose trailing arrow floats as a droplet and melts in when pressed (max 1 per screen). | — |
| **Travel** | `GlassTabs` / `GlassSegmentedControl` | `GlassSegmentedControl` keeps both capsule track and gliding active pill permanently crystal-clear over photography; `GlassTabs` suits light docs. | `@ui-sdk/*` (`GlassTabs`), zero deps (`GlassSegmentedControl`) |
| **Flow** | `GlassBadge` | Compact pill (one short word) whose text flows through the refracting rim. | — |
| **Drag** | `GlassSlideToConfirm` | Tactile track with spring-back glass thumb for irreversible confirmation. | — |
| **Hold** | `GlassCard` | Calm frosted radial-bend container for small widgets over motion/color. | — |
| **Slide** | `RangeSlider` | Thumb opens into a wide refracting lens while dragged, stretching along velocity. | `@ui-sdk/*`, `three` |
| **Flip** | `Switch` | Knob swells into clear glass mid-travel, then settles opaque white. | `@ui-sdk/*`, `three` |
| **Tick** | `Checkbox` | Checkmark draws beneath a clear glass cap that swells on press. | `@ui-sdk/*`, `three` |
| **Stretch** | `GlassSelect` | Dropdown list stretches out of trigger on a gooey liquid neck that thins and snaps. | `@ui-sdk/core`, `@ui-sdk/react` |
| **Share** | `GlassButtonGroup` | Adjacent buttons melted into one cohesive body of glass via SDF smooth-min. | — |
| **Open** | `GlassDropdownMenu` | Actions pour out of the opening control (can hold an entire button group). | `@ui-sdk/core`, `@ui-sdk/react` |
| **Unfold** | `GlassPopover` | Trigger unfolds into a small floating surface right in place. | `@ui-sdk/core`, `@ui-sdk/react` |
| **Grow** | `GlassMenu` | Context or nested menu growing out of its anchor. | `@ui-sdk/core`, `@ui-sdk/react` |
| **Find** | `GlassSearch` | Search field whose scope/filter layers bud off as gooey droplets. | `@ui-sdk/core`, `@ui-sdk/react` |
| **Type** | `GlassInput` | Tactile glass text field with subtle rim lighting on focus. | `@ui-sdk/core`, `@ui-sdk/react` |
| **Rise** | `GlassDialog` | Modal glass sheet rising cleanly above a dimmed backdrop. | `@ui-sdk/core`, `@ui-sdk/react` |
| **Part** | `GlassAccordion` | Glass pills that expand into cards while neighbors part to make room. | — |
| **Arrive** | `GlassToaster` | Page leans slightly toward the incoming toast; ripple spreads on arrival; stackable. | `@ui-sdk/core`, `@ui-sdk/react` |
| **Turn** | `sweepPage` | Full-page transition behind a sweeping band of refracting color (`glass-sweep`). | — |
| **Browse** | `Carousel` | Horizontally flickable slides with glass dot pill and round glass step buttons. | — |

## 2. Whole-Screen Composition Rules

1. **Panels Stay Plain**: Sidebars, inspectors, timelines, and primary layout grids are standard HTML/Tailwind elements. Only controls and small featured cards wear glass.
2. **Consistent Row Heights**:
   - **40 px row**: `GlassButton` / `GlassActionButton` / `GlassButtonGroup` / `GlassTabs` at `md`, `GlassSlideToConfirm` at `sm`.
   - **48 px row**: Same four at `lg`, `GlassSlideToConfirm` at `md`, plus `GlassSelect` and `GlassSearch`.
   - Set density with `size` props—never CSS `transform: scale()` or manual `h-*` overrides on controls.
3. **8 px Minimum Breathing Room**: Separate independent glass buttons by at least `8px` (`gap-2`) unless intentionally joined inside `GlassButtonGroup`.
4. **Icon Discipline**: Install an icon library (`@hugeicons/react` or `lucide-react`)—Liquid Glass ships zero icons. Always attach `aria-label` to icon-only controls.
5. **Single Primary Action**: Limit `GlassActionButton` to at most one per screen for the screen's defining action.

## 3. Pre-Ship QA Checklist

- [ ] No bare `clear` `GlassCard` (`tint: 0.85`) sits over hero photography or empty monochrome panels (use `CRYSTAL_CARD_OPTICS` over photos, or `material="tinted"` over flat panels).
- [ ] Hero segmented bars use `<GlassSegmentedControl />` (never opaque `[data-glass-highlight]` stickers), and dark-parent overlays define explicit `optics.dark.tint` (`0.10–0.18`) + `backdrop`/`except`/`live`.
- [ ] `GlassCard` is never used for long forms, multi-paragraph prose, or outer page layout.
- [ ] `live={true}` is enabled *only* where content actively animates behind the card.
- [ ] Tailwind v4 `@custom-variant dark` matches `[data-theme=dark]` if using `data-theme` switching.
- [ ] Every `[data-glass-host]` reaches `[data-glass-ready]` with non-zero `<canvas>` dimensions and crisp `data-glass-tone` foreground contrast in both light and dark modes.
- [ ] `prefers-reduced-motion: reduce` stops all marquee animations and freezes physics springs.
