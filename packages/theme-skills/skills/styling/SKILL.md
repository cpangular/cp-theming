---
name: styling
description: Styling pages and components with a cp-theming theme (@cpangular/cp-theming-core), the `palette` attribute and its layers (`bg`, `filled`, `outlined`, `container`, `shape`, `tone`), `elevated` and `themeDensity`, the Sass mixins behind them (`t.apply-palette()`, `t.tone()`, `t.bg()`, `t.filled()`, `t.outlined()`, `t.shape()`, `t.container()`, `t.radius()`, `t.padding()`), and the CSS variables a stylesheet reads (`--color--{palette}--*`, `--palette-color--*`, `--container--text*`, `--space--*`, `--shape--*`, `--text--*`, `--elevation-*`). Use before writing or reviewing a component's colours, text colour, borders, spacing, corner radius, typography or shadow in an app that uses cp-theming, when choosing between an attribute, a mixin and a variable, when text is unreadable on a fill, a border or a fill does not show, a tone does nothing, or a colour does not follow light and dark mode. Use it in place of hard-coded colours and pixel values, Sass colour functions, `--mat-sys-*` variables in an app's own styles, and `prefers-color-scheme` queries.
---

# Styling with a cp-theming theme

The pages under `references/` are the packages' own docs, copied in: they are the detail, this is
the index. Defining the theme is `cp-theming:theme`; Angular Material's components are
`cp-theming:angular`.

## 0. Applies when

The app loads cp-theming's core and a theme (`t.define-core-theme()` or `css/core`, then a theme).
Nothing here needs a class name or JavaScript.

## Choose the smallest tool

1. **An attribute**, when the element is yours and the look is one of the layers.
2. **A mixin**, when a selector of your own needs the same layer, or a modifier.
3. **A variable**, for everything else: read the token, never the value.

## Attributes

```html
<article palette="surface" bg outlined shape="lg" container>
  <header palette="primary" filled container>Title</header>
  <button palette="warn" filled shape="full">Delete</button>
</article>
```

| Attribute                                          | What it does                                                                                   |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `palette="name"`                                   | Selects the palette for the element and inside it: sets `--palette-color*` and the text colour |
| `bg`                                               | Tonal fill from the palette's bg role. The text keeps the palette's colour                     |
| `filled`                                           | Solid fill in the palette's colour. The text becomes its contrast                              |
| `outlined`                                         | Inset border in the palette's stroke role. No fill                                             |
| `container`                                        | Padding (`--space--lg`, follows density). Nothing else                                         |
| `shape="xxs…xxl\|full"`                            | Corner radius from the theme's shape scale                                                     |
| `tone="high\|higher\|highest\|low\|lower\|lowest"` | Moves the palette along its ladder. `high` is darker in light mode and lighter in dark         |
| `elevated="0…5"`                                   | Shadow level. Needs no palette                                                                 |
| `themeDensity="-5…5"`                              | Density for the subtree. Needs no palette                                                      |
| `theme="name"`, `themeMode="…"`                    | Another theme or mode for the subtree                                                          |

`bg`, `filled`, `outlined`, `container`, `shape` and `tone` need `palette` **on the same element**.
They take no value: `bg="high"` is `bg`. The palette names are the theme's: `brand`, `primary`,
`secondary`, `tertiary`, `error`, `warn`, `caution`, `pass`, `surface`, `background`, and any
custom name the theme defines.

## Mixins

```scss
@use '@cpangular/cp-theming-core/scss/theme' as t;

.price-tag {
  @include t.apply-palette(primary); // first: the others read what it sets
  @include t.tone(low); // optional, before the surface layers
  @include t.bg();
  @include t.outlined();
  @include t.shape(md);
  @include t.padding($block: var(--space--xs), $inline: var(--space--sm));
  @include t.container();
}
```

`t.bg()` and `t.filled()` take `high` or `low`. `t.radius()` and `t.padding()` only set variables:
they need `shape()` or `container()` on the element. Every mixin, its variables and how the fill
and border are drawn (`::before` and `::after` on the element):
[theme-core-apply.md](../../references/theme-core-apply.md).

## Variables

| For                                   | Read                                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------------ |
| a palette's colour, by name           | `--color--{name}`, text on it `--color--{name}--contrast`                                        |
| a shade that follows the mode         | `--color--{name}--high` / `--higher` / `--highest`, `--low` / `--lower` / `--lowest`             |
| a shade that does not                 | `--color--{name}--dark` / `--darker` / `--darkest`, `--light` / `--lighter` / `--lightest`       |
| a tinted surface in a palette         | `--color--{name}--bg`, text on it `--color--{name}--bg--contrast`                                |
| a border or divider                   | `--color--{name}--stroke`, quieter `--stroke--low`; on the page, `--color--surface--stroke--low` |
| the colour as text (link, heading)    | `--color--{name}--text` (accent palettes only)                                                   |
| a translucent wash                    | `--color--{name}--tint-1` … `--tint-5`                                                           |
| a focus ring                          | `--color--{name}--focus`                                                                         |
| the palette in scope, whichever it is | `--palette-color`, `--palette-color--contrast`, `--bg`, `--stroke`, `--text`, `--high`, `--low`  |
| body, strong and muted text           | `--container--text`, `--container--text-emphasis`, `--container--text-deemphasis`                |
| a card or panel on the surface        | `--color--surface--container-lowest`, `-low`, `--color--surface--container`, `-high`, `-highest` |
| spacing                               | `--space--xxs` … `--space--xxl` (follow density)                                                 |
| corners                               | `--shape--xxs` … `--shape--xxl`, `--shape--full`                                                 |
| type                                  | `--text--{role}-{size}--font`, `--size`, `--line-height`, `--weight`, `--tracking`               |
| shadow                                | `--elevation-0--shadow` … `--elevation-5--shadow`                                                |

Every variable, with its formula: [theme-core-css-variables.md](../../references/theme-core-css-variables.md).
The palette roles: [theme-core-palettes.md](../../references/theme-core-palettes.md#emitted-css-custom-properties).

## Rules the docs rest on

- **Pair a fill with its own contrast.** Text on `--color--primary` is
  `--color--primary--contrast`; on `--color--primary--bg` it is `--color--primary--bg--contrast`;
  on a step, `--color--primary--high--contrast`.
- **`bg` is coloured text on a tint, `filled` is contrast text on the colour.** On `background`
  and `surface`, `bg` gives the bg role's contrast as the text.
- **A component that should work in any palette reads `--palette-color*`**, and the page puts a
  `palette` on it or around it.
- **Muted text is `--container--text-deemphasis`** everywhere: it is declared on every theme
  element and again inside `filled`.
- **The variables are the same colours Angular Material's components take** through the adapter
  (`--mat-sys-primary` is `--color--primary`). A component of the app's own reads the cp-theming
  variable. Changing a Material component is the other case: that goes through Material's own
  tokens (`cp-theming:angular`).

## Mistakes to avoid

- A hex, `rgb()` or `oklch()` literal, or a pixel value that is a spacing or a radius, in a
  component. Read the token.
- `darken()`, `lighten()`, `color.adjust()`, `color-mix()` to get a shade the palette already has.
- `--mat-sys-*` in a component of the app's own. They exist only where the Material adapter is
  loaded, and the cp-theming variable beside each is the same colour. Material's tokens are for
  changing a Material component.
- A `prefers-color-scheme` query, a `.dark` selector or `light-dark()` of two literals. The tokens
  already follow `themeMode`, on any element.
- `tone="dark"` or `tone="light"`: only the six mode-relative values work. For a fixed shade read
  `--color--{name}--dark`.
- `bg`, `filled` or `outlined` without `palette` on the same element: nothing is drawn.
- `t.stroke()`, `class="stroke"`, `t.container(high)`: they do not exist. The border is
  `outlined`; `container` is padding only.
- Styling the element's own `::before` or `::after` when it has `bg`, `filled` or `outlined`: the
  layers use them.
- `--typography--*`: the type variables are `--text--*`.

## Check it

In the browser, in light and in dark (`themeMode="dark"` on `<html>`): the element's
`color` and the fill's colour differ by 4.5:1 or more, and no computed colour in the component is
one the stylesheet wrote as a literal. A variable that computes to an empty string is a name the
theme does not have.
