---
name: theme
description: Defining a cp-theming theme with @cpangular/cp-theming-core, the Sass authoring API (`t.theme()`, `t.palette()`, `t.light-dark()`, `t.define-core-theme()`, `t.define-theme()`), the palette chain brand → primary → secondary, tertiary → background, surface, the presets, the precompiled CSS, light, dark and inverted modes with `themeMode`, nested and multiple themes, and shipping a theme as a package. Use before installing cp-theming, writing or changing a theme's colours, weights, typography, density, shape, focus, motion or elevation, adding a palette name, choosing a preset, wiring the theme stylesheet into an app, overriding a theme's colour from an app, or when a theme does not apply, a mode does not switch, a nested theme loses its colours or a generated colour is not the one expected. Use it in place of computing shades in Sass (`darken`, `color.adjust`, tonal palettes) or writing `--color--*` declarations by hand.
---

# Defining a cp-theming theme

The pages under `references/` are the packages' own docs, copied in: they are the detail, this is
the index. Styling elements with a theme is `cp-theming:styling`; the Angular service and the
Angular Material adapter are `cp-theming:angular`.

## 0. Applies when

The project has, or is getting, `@cpangular/cp-theming-core`. The packages are on GitHub Packages:
the consumer's `.npmrc` needs the `@cpangular` registry line and a token, and until the first
stable release a version is installed by dist-tag or exact number
([overview.md](../../references/overview.md#install)).

## How it works, in four lines

- A theme is **authored in Sass and derived in the browser**. Sass only writes the colours the
  author passed; every shade, contrast, tint, role and mode is computed at runtime with `oklch(from …)`.
- **Core is declared once, then each theme is one rule.** `t.define-core-theme()` (or the
  precompiled `css/core`) holds the registrations, defaults and derivations. `t.define-theme()`
  holds only what its author passed.
- **A theme passes the colours it has.** The chain is brand → primary → secondary, tertiary →
  background, surface: what is left out is generated from the nearest colour passed. `error`,
  `warn`, `caution` and `pass` have defaults.
- **Everything is selected by attributes**: `theme="name"`, `themeMode="light|dark|auto|invert"`,
  on any element, nested freely.

## The stylesheet

```scss
@use '@cpangular/cp-theming-core/scss/theme' as t;

$my-theme: t.theme(
  $brand: #ff6a00,
  // kept exact: palette="brand"
  $palettes: (
      secondary: t.light-dark(t.palette(oklch(0.47 0.07 204)), t.palette(oklch(0.78 0.1 200))),
    ),
  $typography: t.typography(
      $plain-family: system-ui,
    ),
);

@include t.define-core-theme(); // once per app, before any theme
@include t.define-theme('my-theme', $my-theme, $default: true);
@include t.apply-document-base(); // optional: body background, text colour, font
```

Load order is **core, then themes, then an adapter**. One `@use` gives the whole authoring API.

| To do this                              | Use                                                                                                                                     | Page                                                              |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| assemble a theme                        | `t.theme($palettes, $brand, $weights, $overlay, $typography, $density, $shape, $focus, $motion, $elevation)`, every one optional        | [theme-core-theme.md](../../references/theme-core-theme.md)       |
| a colour, the same in both modes        | `t.palette(<colour>)`, any CSS colour format                                                                                            | [theme-core-palettes.md](../../references/theme-core-palettes.md) |
| a colour per mode                       | `t.light-dark(t.palette(…), t.palette(…))`                                                                                              | same                                                              |
| replace one role of a palette           | `t.palette($base, $color, $bg, $stroke, $focus, $contrast, $text)`                                                                      | same                                                              |
| white (or black) text on a brand colour | `t.palette(#e65151, $contrast: prefer-white)`                                                                                           | same, "A palette that prefers white or black text"                |
| generated palettes with other numbers   | `t.palette-from-brand(…)`, `t.background-from-brand(…)`, `t.surface-from-brand(…)`, the `-from-var` forms                               | same, "Runtime-derived palettes"                                  |
| a ready-made theme                      | `@use '@cpangular/cp-theming-core/scss/presets' as presets;` then `presets.$azure-blue`, `$rose-red`, `$cyan-orange`, `$magenta-violet` | [theme-core-presets.md](../../references/theme-core-presets.md)   |
| no Sass at all                          | `@import "@cpangular/cp-theming-core/css/core";` then `…/css/presets/azure-blue`, and `…/css/base` for the page rule                    | [theme-core.md](../../references/theme-core.md)                   |
| the sub-configs                         | `t.weights()`, `t.overlays()`, `t.typography()`, `t.density()`, `t.shape()`, `t.focus()`, `t.motion()`, `t.elevation()`                 | [theme-core-theme.md](../../references/theme-core-theme.md)       |
| the Angular Material tokens for a theme | the adapter, after the themes                                                                                                           | `cp-theming:angular`                                              |
| a theme shared by several apps          | a package that exports `$theme` and a `define()` mixin, cp-theming as a peer dependency                                                 | [demo-brand-core.md](../../references/demo-brand-core.md)         |

## Rules the docs rest on

- **Core palette names** are `brand`, `primary`, `secondary`, `tertiary`, `error`, `warn`,
  `caution`, `pass`, `surface`, `background`. Any other name in `$palettes` works too: it gets its
  registrations and its `[palette]` rule from the first `define-theme()` that uses it.
- **`$brand` is never adjusted.** `primary` is the brand moved to a lightness that reads on the
  page. A theme with a primary and no brand has that primary as its brand palette. Passing
  `$brand` and `brand:` in `$palettes` together is an error.
- **`$default: true`** also puts the theme on `:root`, for a page that names no theme. Give it to
  one theme.
- **A nested theme inherits what it did not pass** and generates what follows from what it did: a
  nested theme that passes only `primary` gets its own secondary and tertiary.
- **A mode is an attribute on any element**: `themeMode="dark"` on `<html>`, `themeMode="light"` on
  a panel inside it, `themeMode="invert"` to flip a subtree. No attribute follows the system.
- **To change a colour from outside the theme, set its pair**:
  `--color--{name}--mode-light` and `--color--{name}--mode-dark`, on the element that carries the
  `theme` attribute (and on `:root` too when the theme is also the default). The steps, contrasts,
  roles and generated palettes follow.
- **`background` and `surface` have no text role**: `$text` on them is a Sass error.

## Mistakes to avoid

- Computing shades at build time (`darken()`, `color.adjust()`, a tonal palette map). Pass the one
  colour; read the step you need at runtime (`--color--primary--dark`, `--high`, `--bg`).
- Including `define-theme()` before `define-core-theme()`, or loading a theme's CSS before
  `css/core`. Including `define-core-theme()` once per theme: it is once per app.
- Passing every palette "to be complete". Pass what the brand guidelines give and let the rest be
  generated.
- Writing `--color--primary: …` or `--mat-sys-*` declarations in a theme by hand.
- Leaving a Sass warning from the build unread. Core warns when a colour is outside sRGB and names
  the colour to write in its place.
- Setting a colour pair on `:root` when the theme is on an element: the element's own rule wins.
- Expecting the page to take the theme's background and font without `t.apply-document-base()` or
  `css/base`. Core styles no element.
- Writing `prefers-color-scheme` media queries or a `.dark` class for the mode. `themeMode` and
  `light-dark()` already do it.

## Check it

The stylesheet compiles with no Sass warning (core warns when an accent is outside sRGB). In the
browser, the element with the `theme` attribute has the colour you passed:

```js
getComputedStyle(document.querySelector('[theme="my-theme"]')).getPropertyValue('--color--primary');
```

Browser floor: Chrome 123, Firefox 128, Safari 17.5 (`light-dark()`, `@property`, relative colour).
