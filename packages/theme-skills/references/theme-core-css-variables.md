<!-- Copied from packages/theme-core/docs/css-variables.md by tools/sync-docs.ts. Edit that file, then run the sync. -->

# CSS custom property reference

All CSS custom properties emitted by `@cpangular/cp-theming-core`. A theme rule (`:where([theme="name"]):not(cp-theming-none)`, specificity (0,0,1), plus `:where(:root)` when `$default: true`) declares only what its author passed: the registered light and dark colour of each role (`--color--{name}[--role]--mode-light` / `--mode-dark`) with its joined token (`$brand` is the `brand` palette), a reference to core's generated colour for each chain palette the theme left out that follows from one it passed, the passed sub-config keys and the light/dark pairs of mode-varying percentages. Every derivation below, and the generated colour of each chain palette (primary, secondary, tertiary, background, surface), is declared once by `define-core-theme()` on `:where(:root, [theme])`; the defaults on `:where(:root)`.

---

## Color — palette variables

Emitted once per named palette. Replace `{name}` with the palette name (e.g. `primary`, `surface`, `error`).

### Identity (color role)

The `color` role is the palette's primary identity. It has no role suffix in the variable name.

| Variable                                  | Description                                                     |
| ----------------------------------------- | --------------------------------------------------------------- |
| `--color--{name}`                         | Base identity color                                             |
| `--color--{name}--contrast`               | Black or white — whichever contrasts more                       |
| `--color--{name}--dark`                   | Lightness − 0.12                                                |
| `--color--{name}--darker`                 | Lightness − 0.24                                                |
| `--color--{name}--light`                  | Lightness + 0.12                                                |
| `--color--{name}--lighter`                | Lightness + 0.24                                                |
| `--color--{name}--dark--contrast`         | Contrast on `--dark`                                            |
| `--color--{name}--darker--contrast`       | Contrast on `--darker`                                          |
| `--color--{name}--light--contrast`        | Contrast on `--light`                                           |
| `--color--{name}--lighter--contrast`      | Contrast on `--lighter`                                         |
| `--color--{name}--darkest` / `--lightest` | Lightness − 0.36 / + 0.36, each with a `--contrast`             |
| `--color--{name}--high`                   | Mode-relative: darker in light mode, lighter in dark mode       |
| `--color--{name}--higher`                 | More extreme mode-relative shift                                |
| `--color--{name}--low`                    | Mode-relative: lighter in light mode, darker in dark mode       |
| `--color--{name}--lower`                  | More extreme mode-relative shift                                |
| `--color--{name}--high--contrast`         | Contrast on `--high`                                            |
| `--color--{name}--higher--contrast`       |                                                                 |
| `--color--{name}--low--contrast`          | Contrast on `--low`                                             |
| `--color--{name}--lower--contrast`        |                                                                 |
| `--color--{name}--highest` / `--lowest`   | The third mode-relative step each way, each with a `--contrast` |

### Background role (`--bg` suffix)

Same full set of derivatives, prefixed with `--color--{name}--bg`:

```
--color--{name}--bg
--color--{name}--bg--contrast
--color--{name}--bg--dark
--color--{name}--bg--darker
--color--{name}--bg--light
--color--{name}--bg--lighter
... (all modifier and contrast combinations)
--color--{name}--bg--high / --higher / --low / --lower
--color--{name}--bg--high--contrast / etc.
```

### Stroke role (`--stroke` suffix)

Same full set of derivatives, prefixed with `--color--{name}--stroke`:

```
--color--{name}--stroke
--color--{name}--stroke--contrast
--color--{name}--stroke--dark  ... etc.
```

For `background` and `surface` the low side is not a lightness step. `--stroke--low` is the line of a divider, the edge of a card or a table's row line: the stroke mixed into the palette's colour in oklab, 37.5% stroke in light mode and 44.6% in dark. That is where Material 3 has `outline-variant` between its surface and its outline, so on the presets it is about 1.7:1 against the palette's colour in light mode and 2.1:1 in dark (Material's own: 1.62:1 and 1.98:1). `--stroke--lower` and `--stroke--lowest` are two thirds and one third of that share, so the three run in order from the stroke to the colour. A `$stroke` you pass is mixed the same way. The strong side (`--stroke--high`, …) and every other palette's stroke keep the 0.12 steps.

### Tints

Transparent versions of the identity color role. Opacity is the mode-varying `--weight--tint-N` weight. A tint reads the weight's `--weight--tint-N--mode-light` / `--mode-dark` pair inside `light-dark()`, so it follows a nested `themeMode`; override the pair, not the picked `--weight--tint-N` token, to change a tint's opacity.

| Variable                  | Default opacity |
| ------------------------- | --------------- |
| `--color--{name}--tint-1` | 10%             |
| `--color--{name}--tint-2` | 20%             |
| `--color--{name}--tint-3` | 38%             |
| `--color--{name}--tint-4` | 60%             |
| `--color--{name}--tint-5` | 80%             |

### Focus ring

| Variable                 | Description                                                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--color--{name}--focus` | Per-palette focus ring color. Auto-derived as: inverted lightness + 60° hue shift from `--color--{name}`. Override via `$focus` in `t.palette()`. |

### Text role

| Variable                | Description                                                                                                                                                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--color--{name}--text` | The colour as text (a link, a heading). The colour with its lightness held to 0.40 at most in light mode and 0.82 at least in dark, same hue, inside sRGB. Every palette but `background` and `surface`. Override via `$text` in `t.palette()`. |

### Surface containers

The surface only. Five colours a small step from `--color--surface`, for a card, a panel, a toolbar, a dialog. They are Material 3's surface containers, under M3's names, at M3's distance from the surface in each mode; the Material adapter's `--mat-sys-surface-container-*` read them. Each has a `--contrast`. They are not the shade steps (`--high`, `--low`, ±0.12 per step).

| Variable                              | Lightness from the surface, light mode | Dark mode |
| ------------------------------------- | -------------------------------------- | --------- |
| `--color--surface--container-lowest`  | +0.017                                 | −0.024    |
| `--color--surface--container-low`     | −0.017                                 | +0.036    |
| `--color--surface--container`         | −0.035                                 | +0.053    |
| `--color--surface--container-high`    | −0.052                                 | +0.097    |
| `--color--surface--container-highest` | −0.069                                 | +0.140    |

### Brand

| Variable         | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--color--brand` | The `brand` palette's colour role: the brand colour exactly as `$brand` (or `brand: t.palette(…)`) gave it, never adjusted; in a theme that passes `primary` and no brand, that primary. `brand` is a core palette, so every variable in the tables above exists for it. It is the join of the registered pair `--color--brand--mode-light` / `--mode-dark`; set the pair at runtime to regenerate the primary, accents and neutrals a theme did not pass. The `*-from-brand()` helpers read `--color--brand` itself. |

---

## Palette-color — active palette scope

Set by `t.apply-palette($name)` or the `[palette="name"]` attribute. Point at the current palette's `--color--{name}--*` vars. The surface layers (`t.bg()`, `t.filled()`, `t.outlined()`) read from here.

| Variable                                                               | Points to                                                                                                                                                                  |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--palette-color`                                                      | `--color--{name}`                                                                                                                                                          |
| `--palette-color--contrast`                                            | `--color--{name}--contrast`                                                                                                                                                |
| `--palette-color--high` / `--low`                                      | One step of the mode-relative ladder up / down, each with a `--contrast`. A scope exposes these three steps only; `t.tone()` or `[tone]` moves the window along the ladder |
| `--palette-color--bg`                                                  | `--color--{name}--bg`                                                                                                                                                      |
| `--palette-color--bg--contrast`, `--bg--high`, `--bg--low`             | The same three steps of the bg role                                                                                                                                        |
| `--palette-color--stroke`                                              | `--color--{name}--stroke`                                                                                                                                                  |
| `--palette-color--stroke--contrast`, `--stroke--high`, `--stroke--low` | The same three steps of the stroke role                                                                                                                                    |
| `--palette-color--tint-1` … `--tint-5`                                 | Tint levels                                                                                                                                                                |
| `--palette-color--focus`                                               | Focus ring color                                                                                                                                                           |
| `--palette-color--text`                                                | `--color--{name}--text`; cleared in a `background` or `surface` scope                                                                                                      |

---

## Container — surface variables

The three text variables are declared by core on every theme element (`:where(:root, [theme])`) for the page, against `--color--background`, and again by `t.filled()` against its own fill. `t.bg()` and `t.outlined()` leave them as they are. So `var(--container--text-deemphasis)` is muted text anywhere.

| Variable                       | Description                                                                                                                                                                                                             |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--container--text`            | The text colour: the contrast (white or black) of the fill, or of the background                                                                                                                                        |
| `--container--text-emphasis`   | The same                                                                                                                                                                                                                |
| `--container--text-deemphasis` | Muted text: that contrast mixed with the fill, or the background, at `--weight--text-deemphasis-blend` (63% light, 93% dark). The Material adapter's `--mat-sys-on-surface-variant` is the same mix against the surface |
| `--container--stroke`          | The border colour `t.outlined()` draws: the palette's stroke role, or its bg role inside `t.filled()`                                                                                                                   |
| `--container--stroke-width`    | Set by `t.outlined()` — resolves `--stroke-width` (default 1px)                                                                                                                                                         |

### Layout vars (set via `t.radius()` / `t.padding()`, or custom CSS)

| Variable                                              | Description                                                                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--container--radius`                                 | All corners (base fallback)                                                                                                                             |
| `--container--radius--top`                            | top-left + top-right                                                                                                                                    |
| `--container--radius--bottom`                         | bottom-left + bottom-right                                                                                                                              |
| `--container--radius--left`                           | top-left + bottom-left                                                                                                                                  |
| `--container--radius--right`                          | top-right + bottom-right                                                                                                                                |
| `--container--radius--tl`                             | top-left only                                                                                                                                           |
| `--container--radius--tr`                             | top-right only                                                                                                                                          |
| `--container--radius--br`                             | bottom-right only                                                                                                                                       |
| `--container--radius--bl`                             | bottom-left only                                                                                                                                        |
| `--container--padding`                                | All sides (base fallback — defaults to `--space--lg`)                                                                                                   |
| `--container--padding-block`                          | top + bottom                                                                                                                                            |
| `--container--padding-inline`                         | left + right                                                                                                                                            |
| `--container--padding-block-start`                    | top only                                                                                                                                                |
| `--container--padding-block-end`                      | bottom only                                                                                                                                             |
| `--container--padding-inline-start`                   | left only                                                                                                                                               |
| `--container--padding-inline-end`                     | right only                                                                                                                                              |
| `--stroke-width`                                      | Override the stroke border width (default 1px)                                                                                                          |
| `--bg-bleed`, `--bg-bleed-block`, `--bg-bleed-inline` | How far a fill or border reaches past an unpadded element's content (default `0.1em` block, `0.3em` inline). `t.container()` sets `--bg-bleed` to `0px` |

### Computed internal vars (read-only)

| Variable                                                                                | Description                                             |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `--container--_radius-tl` / `--tr` / `--br` / `--bl`                                    | Resolved per-corner radius after priority cascade       |
| `--container--_padding-block-start` / `--block-end` / `--inline-start` / `--inline-end` | Resolved per-side padding including stroke compensation |

---

## Spacing — density-reactive tokens

Set by the theme's density config. Recalculated by `[themeDensity="N"]` scope overrides.

Formula: `base + scale × multiplier`

| Variable       | Base | Multiplier | Scale 0 | Scale −2 | Scale +2 |
| -------------- | ---- | ---------- | ------- | -------- | -------- |
| `--space--xxs` | 2px  | 1px        | 2px     | 0px      | 4px      |
| `--space--xs`  | 4px  | 1px        | 4px     | 2px      | 6px      |
| `--space--sm`  | 8px  | 2px        | 8px     | 4px      | 12px     |
| `--space--md`  | 16px | 4px        | 16px    | 8px      | 24px     |
| `--space--lg`  | 24px | 4px        | 24px    | 16px     | 32px     |
| `--space--xl`  | 32px | 4px        | 32px    | 24px     | 40px     |
| `--space--xxl` | 48px | 4px        | 48px    | 40px     | 56px     |

| Variable          | Description                                                       |
| ----------------- | ----------------------------------------------------------------- |
| `--density-scale` | Current scale integer (set by density config or `[themeDensity]`) |

Density can be overridden in a subtree using the `[themeDensity]` HTML attribute, independent of the theme:

```html
<section themeDensity="-2"><!-- compact --></section>
<aside themeDensity="1"><!-- spacious --></aside>
```

---

## Shape — corner radius tokens

Set by the theme's shape config. Static — same in light and dark.

| Variable        | Default |
| --------------- | ------- |
| `--shape--xxs`  | 2px     |
| `--shape--xs`   | 4px     |
| `--shape--sm`   | 8px     |
| `--shape--md`   | 12px    |
| `--shape--lg`   | 16px    |
| `--shape--xl`   | 28px    |
| `--shape--xxl`  | 48px    |
| `--shape--full` | 9999px  |

---

## Typography

Set by the theme's typography config.

| Variable                                                                           | Description                                                                                                                                              |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--text--plain-family`                                                             | Body text font family                                                                                                                                    |
| `--text--brand-family`                                                             | Display/brand font family                                                                                                                                |
| `--text--bold-weight`                                                              | Bold font weight (default 700)                                                                                                                           |
| `--text--medium-weight`                                                            | Medium font weight (default 500)                                                                                                                         |
| `--text--regular-weight`                                                           | Regular font weight (default 400)                                                                                                                        |
| `--text--{role}-{size}--font`, `--size`, `--line-height`, `--weight`, `--tracking` | The M3 type scale: `{role}` is `display`, `headline`, `title`, `body` or `label`, `{size}` is `large`, `medium` or `small` (15 scales, 5 variables each) |

---

## Weights — blend percentages

| Variable                          | Default             | Description                                                                                    |
| --------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------- |
| `--weight--text-blend`            | 82%                 | Body text opacity on container backgrounds                                                     |
| `--weight--text-emphasis-blend`   | 96%                 | Emphasized text opacity                                                                        |
| `--weight--text-deemphasis-blend` | 63% light, 93% dark | How much of the text colour muted text keeps (where Angular Material has `on-surface-variant`) |
| `--weight--text-primary-tint`     | 0%                  | Hue tint toward primary palette                                                                |
| `--weight--state-hover`           | 8%                  | Hover overlay opacity                                                                          |
| `--weight--state-press`           | 12%                 | Press/active overlay opacity                                                                   |
| `--weight--state-focus`           | 12%                 | Focus overlay opacity                                                                          |
| `--weight--state-drag`            | 16%                 | Drag overlay opacity                                                                           |
| `--weight--tint-1`                | 10%                 | Transparent tint level 1                                                                       |
| `--weight--tint-2`                | 20%                 |                                                                                                |
| `--weight--tint-3`                | 38%                 |                                                                                                |
| `--weight--tint-4`                | 60%                 |                                                                                                |
| `--weight--tint-5`                | 80%                 |                                                                                                |

---

## Overlay

| Variable            | Description                                                |
| ------------------- | ---------------------------------------------------------- |
| `--overlay--scrim`  | Modal/dialog backdrop color (default `oklch(0 0 0 / 50%)`) |
| `--overlay--shadow` | Box shadow base color                                      |

---

## Focus ring

| Variable          | Default | Description              |
| ----------------- | ------- | ------------------------ |
| `--focus--width`  | 3px     | Focus ring stroke width  |
| `--focus--offset` | 2px     | Offset from element edge |
| `--focus--style`  | solid   | Border style             |

Use with `--palette-color--focus` (set by `apply-palette`):

```css
:focus-visible {
  outline: var(--focus--style) var(--focus--width) var(--palette-color--focus);
  outline-offset: var(--focus--offset);
}
```

---

## Motion

| Variable                      | Default                      | Description |
| ----------------------------- | ---------------------------- | ----------- |
| `--motion--duration-short`    | 100ms                        |             |
| `--motion--duration-medium`   | 200ms                        |             |
| `--motion--duration-long`     | 300ms                        |             |
| `--motion--duration-extra`    | 500ms                        |             |
| `--motion--easing-standard`   | `cubic-bezier(0.2, 0, 0, 1)` |             |
| `--motion--easing-emphasized` | `cubic-bezier(0.2, 0, 0, 1)` |             |
| `--motion--easing-decelerate` | `cubic-bezier(0, 0, 0, 1)`   |             |
| `--motion--easing-accelerate` | `cubic-bezier(0.3, 0, 1, 1)` |             |

---

## Elevation

6 levels (0–5). Each level has a shadow var and a tint var. Levels 1–5 are the shadows Angular Material draws for its own levels: three layers each (key, penumbra, ambient), in black at 20%, 14% and 12% in light mode and at 33%, 23% and 20% in dark. Each layer's colour uses `light-dark()` — it adjusts automatically with `color-scheme`; the offsets, blurs and spreads are the same in both modes. Tints are percentages and cannot use `light-dark()`.

| Variable                  | Level 0 | Level 1                                                                            | Level 5                                                                                   |
| ------------------------- | ------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `--elevation-{N}--shadow` | none    | 0 2px 1px -1px light-dark(…), 0 1px 1px 0 light-dark(…), 0 1px 3px 0 light-dark(…) | 0 7px 8px -4px light-dark(…), 0 12px 17px 2px light-dark(…), 0 5px 22px 4px light-dark(…) |
| `--elevation-{N}--tint`   | 0%      | 5%                                                                                 | 14%                                                                                       |

Use in component CSS:

```css
.card {
  box-shadow: var(--elevation-2--shadow);
}
```

Or use the HTML attribute emitted by `define-core-theme()`:

```html
<div elevated="2">…</div>
```

---

## Animation and CSS transitions

`define-core-theme()` registers what animation needs and nothing derived: the light and dark colour of each core palette role (`--color--{name}[--bg|--stroke|--focus|--text]--mode-light` / `--mode-dark`), for the ten core palettes (`brand` and `tertiary` included; `background` and `surface` have no text role), and the scalars `--weight--*`, `--density-scale`, `--space--*`, `--shape--*` — 125 properties. The role tokens and every derivative are plain custom properties holding `light-dark()` and `oklch(from …)` expressions that resolve where they are used.

### Crossfading a theme switch

Transition the registered pairs on the element whose `theme` changes; everything derived from them follows (ladder steps, contrasts, nested themes, dark subtrees). Include a palette's `--bg`, `--stroke` and `--focus` pairs when either theme passes those roles explicitly — core derives the auto values into the same pairs, so the switch interpolates between two real colours:

```css
html {
  transition:
    --color--primary--mode-light 400ms,
    --color--primary--mode-dark 400ms,
    --color--surface--mode-light 400ms,
    --color--surface--mode-dark 400ms;
}
```

```js
document.documentElement.setAttribute('theme', 'rose-red'); // crossfades
```

A light/dark flip and a `palette` attribute change are instant at the variable level; elements that transition `background-color` or `color` still fade.

### Animating weights (hover/press state fades)

`--weight--*` vars are typed as `<percentage>`, which is required for `color-mix()` blend amounts to interpolate:

```css
.button {
  --weight--state-hover: 0%;
  background: color-mix(in oklch, var(--palette-color) var(--weight--state-hover), transparent);
  transition: --weight--state-hover 150ms ease;
}
.button:hover {
  --weight--state-hover: 8%;
}
```

### Animating spacing and radius

```css
.card {
  transition:
    padding 300ms ease,
    border-radius 300ms ease;
}
/* Change --space--lg or --shape--md and padding/radius animate automatically */
[themeDensity='-1'] .card {
  /* --space--lg drops from 24px to 20px → padding animates */
}
```

### Why derivatives are not registered

Derivative vars (`--contrast`, `--dark`, `--high`, etc.) are computed using CSS relative color syntax:

```css
--color--primary--dark: oklch(from var(--color--primary) clamp(0, calc(l - 0.12), 1) c h / 1);
```

and `--color--primary` is `light-dark(var(--color--primary--mode-light), var(--color--primary--mode-dark))`. Unregistered, both stay expressions until an element uses them, so a `themeMode` on any element flips them, and when the registered pair transitions the browser re-evaluates them on every frame. Registering them would freeze them to a colour on the element where they are declared.

### Reading a value from JavaScript

`getComputedStyle(el).getPropertyValue('--color--primary')` returns the expression, not a colour. To get the painted colour, read a real property of an element that uses it:

```js
const probe = document.createElement('span');
probe.style.color = 'var(--color--primary)';
el.appendChild(probe);
const colour = getComputedStyle(probe).color;
probe.remove();
```
