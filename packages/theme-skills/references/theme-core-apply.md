<!-- Copied from packages/theme-core/docs/apply.md by tools/sync-docs.ts. Edit that file, then run the sync. -->

# Apply mixins

The apply system is a set of small SCSS mixins that put a palette and a surface on an element. Each one does one thing and they stack on the same element. All of them work through CSS custom properties; `define-core-theme()` emits the same layers as HTML attributes, so no class names or JS are required.

## Overview: the layers

```
apply-palette(name)   selects a palette: sets the --palette-color* vars and the text colour
tone(modifier)        optional: moves the palette to another step of its ladder
bg(modifier?)         a tonal fill (the palette's bg role); the text keeps the palette's colour
filled(modifier?)     a solid fill (the palette's colour); the text becomes its contrast
outlined()            an inset border in the palette's stroke colour
shape(size)           corner radius from the --shape--* scale
container()           padding, and nothing else
radius(…), padding(…) per-corner and per-side overrides
```

`apply-palette` (or the `[palette]` attribute) comes first: every other layer reads the `--palette-color*` variables it sets. `tone` comes after it and before the surface layers. The rest combine in any order: `bg` + `outlined` + `shape` + `container` is a tinted, bordered, rounded, padded card.

---

## Single `@use` import

All mixins are accessible from the single entry-point import:

```scss
@use '@cpangular/cp-theming-core/scss/theme' as t;
```

---

## `t.apply-palette($name)`

Selects a named palette: points the `--palette-color*` variables at that palette's `--color--{name}*` variables on the current element, sets `color: var(--palette-color)` and sets `--container--stroke` to the palette's stroke role (so `outlined()` works with just a palette).

The other layers are palette-agnostic: they always read `--palette-color*`.

```scss
.my-card {
  @include t.apply-palette(primary);
  @include t.bg();
  @include t.container();
}
```

The `[palette="name"]` HTML attribute does the same thing without writing any SCSS:

```html
<div palette="primary" bg container>…</div>
```

### `--palette-color*` vars set by `apply-palette`

A palette scope exposes a window of three steps per role: the step itself, one step higher and one step lower. The full ladder (`--dark`, `--lighter`, `--highest`, …) is on the palette's own `--color--{name}*` variables.

| CSS variable                                                                                               | Source                                                                                                                         |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `--palette-color`                                                                                          | `--color--{name}` (identity color)                                                                                             |
| `--palette-color--contrast`                                                                                | `--color--{name}--contrast`                                                                                                    |
| `--palette-color--high` / `--low`                                                                          | One ladder step up / down, mode-relative                                                                                       |
| `--palette-color--high--contrast` / `--low--contrast`                                                      | Their contrasts                                                                                                                |
| `--palette-color--bg`, `--bg--contrast`, `--bg--high`, `--bg--low` (and the two contrasts)                 | The same window of the `bg` role                                                                                               |
| `--palette-color--stroke`, `--stroke--contrast`, `--stroke--high`, `--stroke--low` (and the two contrasts) | The same window of the `stroke` role                                                                                           |
| `--palette-color--tint-1` … `--tint-5`                                                                     | 10%–80% transparent tints                                                                                                      |
| `--palette-color--focus`                                                                                   | Per-palette focus ring color                                                                                                   |
| `--palette-color--text`                                                                                    | The colour as text, `--color--{name}--text`. Cleared (`initial`) in a `background` or `surface` scope, which have no text role |

On `background` and `surface` the identity colour is the fill itself, so their text with `bg()` on the same element is the bg role's contrast (black or white), not the identity colour. In a rule of your own, include `apply-palette()` before `bg()`.

---

## `t.tone($modifier)`

Moves the three-step window along the palette's seven-step, mode-relative ladder, for all three roles. Every layer after it then works on the toned values, and `--high` / `--low` stay one step either side of the new centre (held at the ends of the ladder).

Call it after `apply-palette`, before `bg` / `filled` / `outlined`.

```scss
@include t.apply-palette(primary);
@include t.tone(low); // the "low" step (lighter in light mode) becomes the base
@include t.bg();
```

| `$modifier`                   | Description                                                         |
| ----------------------------- | ------------------------------------------------------------------- |
| `high` / `higher` / `highest` | Darker in light mode, lighter in dark mode: one, two or three steps |
| `low` / `lower` / `lowest`    | Lighter in light mode, darker in dark mode: one, two or three steps |

Any other value is ignored: there is no `dark` or `light` tone. For a step that does not follow the mode, read the palette's own variable (`--color--{name}--dark`, `--color--{name}--light`).

The `[tone="modifier"]` HTML attribute works with `[palette]`:

```html
<div palette="primary" tone="low" bg>…</div>
```

---

## Surface layers

### `t.bg($modifier?)`

A tonal fill: the palette's `bg` role, an opaque tint of the palette's hue. The text keeps the colour `apply-palette` gave it, so this is coloured text on a tinted surface (a chip, a pill, a quiet card). Use for cards, panels and anything that should carry the palette without shouting.

```scss
@include t.bg();
@include t.bg(high); // --palette-color--bg--high as the fill; `low` is the other one
```

### `t.filled($modifier?)`

A solid fill: the palette's `color` (identity) role, with the text in its contrast. Use for primary action buttons, badges, chips.

```scss
@include t.filled();
@include t.filled(high); // --palette-color--high as the fill; `low` is the other one
```

`filled()` declares the three text variables below against its fill, and sets `--container--stroke` to the palette's bg role, so an `outlined()` on the same element draws its border in the tint.

### `t.outlined()`

An inset border in `--container--stroke`. It draws no fill and changes no text colour: on its own it is the ghost-button look (the palette's text colour, a border, nothing behind it), and it composes with `bg()` or `filled()`.

```scss
@include t.apply-palette(primary);
@include t.outlined();
```

It sets `--container--stroke-width` from `--stroke-width` (default `1px`), which `container()` adds to its padding so content does not move when a border is added:

```css
.my-card {
  --stroke-width: 2px;
}
```

### How the fills and the border are drawn

`bg()` and `filled()` draw the fill as a `::before` pseudo-element behind the content, and `outlined()` draws the border as an `::after`, all three at the same outer edge, so they line up when combined. The element itself gets `position: relative` (and `isolation: isolate` for the fills). Keep that in mind when the element has pseudo-elements of its own.

On an element without padding (an inline `<span>`), the surface bleeds a little past the text, `0.1em` above and below and `0.3em` at the sides, without moving it. `container()` sets that bleed to zero, pinning the surface to the padded box. Override it with `--bg-bleed`, or per axis with `--bg-bleed-block` / `--bg-bleed-inline`.

### Text vars

| CSS variable                   | Description                                                                                       |
| ------------------------------ | ------------------------------------------------------------------------------------------------- |
| `--container--text`            | The text colour for where the element is: the fill's contrast (white or black)                    |
| `--container--text-emphasis`   | The same                                                                                          |
| `--container--text-deemphasis` | Muted text: that contrast mixed with the fill at `--weight--text-deemphasis-blend`                |
| `--container--stroke`          | The border colour `outlined()` draws: the palette's stroke role, or its bg role inside `filled()` |

Core declares the three text variables for the page on every theme element (against the background), and `filled()` declares them again against its own fill. `bg()` and `outlined()` leave them as they are. So they are always defined:

```css
.card-title {
  color: var(--container--text-emphasis);
}
.card-caption {
  color: var(--container--text-deemphasis);
}
```

---

## Geometry layers

### `t.shape($size)`

Rounds the corners from the theme's shape scale: `xxs`, `xs`, `sm`, `md`, `lg`, `xl`, `xxl` or `full`. It sets `--container--radius` to `var(--shape--{size})` and `border-radius`; the fill and the border follow.

```scss
@include t.shape(md);
```

(`t.shape(…)` with named arguments, in `t.theme()`, is the function that sets the scale itself.)

### `t.container()`

Containment only: padding, by default `--space--lg` on every side, which follows the density scale. No fill and no colour. It also resolves the corner radius, so a `t.radius()` or an inline `--container--radius` takes effect without `shape()`.

```scss
@include t.container();
```

### `t.radius(…)`

Sets `--container--radius--*` variables on the current element. `shape()` and `container()` resolve each corner from them with the priority:

```
individual corner > top/bottom side > left/right side > all
```

| Parameter | CSS variable set              | Description                |
| --------- | ----------------------------- | -------------------------- |
| `$all`    | `--container--radius`         | All corners                |
| `$top`    | `--container--radius--top`    | top-left + top-right       |
| `$bottom` | `--container--radius--bottom` | bottom-left + bottom-right |
| `$left`   | `--container--radius--left`   | top-left + bottom-left     |
| `$right`  | `--container--radius--right`  | top-right + bottom-right   |
| `$tl`     | `--container--radius--tl`     | top-left only              |
| `$tr`     | `--container--radius--tr`     | top-right only             |
| `$br`     | `--container--radius--br`     | bottom-right only          |
| `$bl`     | `--container--radius--bl`     | bottom-left only           |

```scss
// Full pill top, squared bottom
@include t.radius($top: var(--shape--full), $bottom: 0px);
@include t.container();

// Override just one corner
@include t.radius($br: var(--shape--xl));
```

Use shape tokens from the active theme (`--shape--xxs` through `--shape--full`) or any static length. Include it before `container()` or `shape()` on the same element, or set it on an element that also has one of them: on its own it only sets variables.

### `t.padding(…)`

Sets `--container--padding*` variables on the current element. `container()` resolves each side with the priority:

```
individual side > axis pair > all > --space--lg (density default)
```

and adds `--container--stroke-width` (set by `outlined()`), so content is never displaced by the border.

| Parameter       | CSS variable set                    | Description    |
| --------------- | ----------------------------------- | -------------- |
| `$all`          | `--container--padding`              | All four sides |
| `$block`        | `--container--padding-block`        | top + bottom   |
| `$inline`       | `--container--padding-inline`       | left + right   |
| `$block-start`  | `--container--padding-block-start`  | top            |
| `$block-end`    | `--container--padding-block-end`    | bottom         |
| `$inline-start` | `--container--padding-inline-start` | left           |
| `$inline-end`   | `--container--padding-inline-end`   | right          |

```scss
@include t.padding($block: var(--space--sm), $inline: var(--space--md));
@include t.container();
```

---

## HTML attributes (emitted by `define-core-theme()`)

These attribute selectors are emitted by `@include t.define-core-theme()` (or `dist/core.css`). The surface, shape and tone attributes need a `palette` attribute on the same element.

| HTML                              | SCSS equivalent                                                      |
| --------------------------------- | -------------------------------------------------------------------- |
| `palette="primary"`               | `@include t.apply-palette(primary)`                                  |
| `palette="primary" bg`            | `apply-palette` + `bg()`                                             |
| `palette="primary" filled`        | `apply-palette` + `filled()`                                         |
| `palette="primary" outlined`      | `apply-palette` + `outlined()`                                       |
| `palette="primary" container`     | `apply-palette` + `container()`                                      |
| `palette="primary" shape="md"`    | `apply-palette` + `shape(md)`                                        |
| `palette="primary" tone="low" bg` | `apply-palette` + `tone(low)` + `bg()`                               |
| `elevated="2"`                    | `box-shadow: var(--elevation-2--shadow)` (0 to 5; no palette needed) |
| `themeDensity="-2"`               | Density scale −2 on this subtree (−5 to 5; no palette needed)        |

The attributes take no modifier: `bg="high"` is the same as `bg`. For a modifier, use the mixin or put `tone` on the element.

```html
<!-- A tinted, padded card with a filled header, slightly more compact -->
<article palette="surface" bg container shape="md" themeDensity="-1">
  <header palette="primary" filled container>…</header>
</article>
```
