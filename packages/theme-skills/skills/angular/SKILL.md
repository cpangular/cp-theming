---
name: angular
description: cp-theming in an Angular app, the wrapper @cpangular/cp-theming-ng-core (`provideTheme()`, `ThemeService` and its signals, `ThemeDirective`, `ThemeModeDirective`, `ThemeDensityDirective`, `themeHeadSnippet`) and the Angular Material adapter @cpangular/cp-theming-ng-material (`mat.define-ng-material-core-theme()`, `mat.apply-material-overrides()`, `mat.apply-material-density-scopes()`, `mat.adaptor()`, the `--mat-sys-*` roles and the cp-theming variable each one is). Use before adding cp-theming to an Angular app, building a theme or light and dark switch, saving the user's choice, binding `theme`, `themeMode` or `themeDensity` in a template, theming Angular Material components from a cp-theming theme, recolouring a Material component with `palette`, overriding a Material token, or when the saved theme flashes on reload, a Material component ignores the theme, a button label or a field outline has the wrong colour, or an override set on a wrapper does not reach the component. Use it in place of `mat.theme()`, `mat.define-theme()`, hand-written `--mat-sys-*` values and a theme service of your own.
---

# cp-theming in an Angular app

The pages under `references/` are the packages' own docs, copied in: they are the detail, this is
the index. The theme itself is `cp-theming:theme`; the app's own styles are `cp-theming:styling`.

## 0. Applies when

An Angular 22 app uses `@cpangular/cp-theming-core`. Two more packages, each optional:

| Package                             | What it adds                                                             | Page                                                          |
| ----------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `@cpangular/cp-theming-ng-core`     | A provider, a service with signals, three directives. No styles          | [theme-ng-core.md](../../references/theme-ng-core.md)         |
| `@cpangular/cp-theming-ng-material` | Sass and CSS that give Angular Material 22 (M3) the theme. No TypeScript | [theme-ng-material.md](../../references/theme-ng-material.md) |

## The app's stylesheet

```scss
@use '@cpangular/cp-theming-core/scss/theme' as t;
@use '@cpangular/cp-theming-core/scss/presets/themes' as presets;
@use '@cpangular/cp-theming-ng-material/scss/material' as mat;

@include t.define-core-theme();
@include t.define-theme('azure-blue', presets.$azure-blue, $default: true);
@include t.apply-document-base();

@include mat.define-ng-material-core-theme(); // every --mat-sys-* token, from the theme
@include mat.apply-material-overrides(); // optional: the adapter's component patches
@include mat.apply-material-density-scopes(); // optional: Material sizes per [themeDensity]
```

**Core, then themes, then the adapter.** The package paths resolve through `exports` in the
Angular CLI with no include path. A theme with a custom palette name passes
`$adaptor: mat.adaptor()` to `t.define-theme()`, so the name gets its Material `[palette]` rule.

## The app's config

```ts
import { ApplicationConfig } from '@angular/core';
import { ThemeStorage, provideTheme } from '@cpangular/cp-theming-ng-core';

export const appConfig: ApplicationConfig = {
  providers: [provideTheme({ storage: ThemeStorage.LOCAL })],
};
```

| To do this                                    | Use                                                                                                                   |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| read the theme or mode                        | `ThemeService`: the signals `theme`, `mode`, `effectiveMode`, `availableThemes`                                       |
| change it and save it                         | `themes.setTheme(name)`, `themes.setMode(ThemeMode.DARK)`                                                             |
| bind a theme, mode or density on an element   | `[theme]`, `[themeMode]`, `[themeDensity]`, `[themeDensityLower]`, `[themeDensityHigher]` (import the directive)      |
| a fixed theme or mode on an element           | the plain attribute, `theme="rose-red" themeMode="dark"`: no directive                                                |
| bind a palette                                | `[attr.palette]="name"`: `palette`, `bg`, `filled` and the rest have no directive                                     |
| no flash of the default theme on reload       | `themeHeadSnippet` in an inline `<script>` in `<head>`, ahead of the stylesheets                                      |
| recolour one Material component               | `palette="secondary"` on it or around it                                                                              |
| a Material component in another theme or mode | `theme="…"` or `themeMode="…"` around it                                                                              |
| change every Material outline                 | pass the surface a `$stroke` in the theme                                                                             |
| change a Material component                   | Material's own tokens: the `--mat-…` component token, or `mat.<component>-overrides()`, on the component or a wrapper |

## Rules the docs rest on

- **In an app on cp-theming this takes the place of Material's own theming.** General Angular
  Material guidance delivers a look with `mat.theme()` and styles with `--mat-sys-*` tokens. Here
  the look is the cp-theming theme and the adapter maps it onto Material's system tokens. Using
  the Material component wherever Material has one still holds.
- **A component of the app's own reads cp-theming's tokens; a change to a Material component uses
  Material's.** For a custom component the cp-theming variables are preferred (`--color--*`,
  `--space--*`, `--shape--*`). To modify a Material or Angular Material component, set its
  `--mat-…` component token or include `mat.<component>-overrides()`, on the component or on a
  wrapper, and give it a cp-theming variable as the value where one fits.
- **Each `--mat-sys-*` colour role is a cp-theming variable**: `--mat-sys-primary` is
  `--color--primary`, `--mat-sys-surface-container` is `--color--surface--container`,
  `--mat-sys-outline` is `--color--surface--stroke`. The table is in
  [theme-ng-material.md](../../references/theme-ng-material.md#materials-colour-roles-in-cp-theming).
  The app's own styles read the cp-theming variable.
- **Material's labels read the palette's text role and its lines the stroke role**
  (`--color--primary--text`, `--color--primary--stroke`), not `--mat-sys-primary`. A fill is the
  colour exactly.
- **Those tokens are declared on `:root`, every `[theme]` and every `[palette]` element**, not on
  the component, so the nearest declaration wins. A `[theme]` or `[palette]` between a wrapper and
  the component declares them again: set an override on that element or inside it.
- **`provideTheme()` restores after the first paint.** Only `themeHeadSnippet` in `<head>` applies
  the saved theme before it. Under a Content-Security-Policy the inline script needs the nonce or
  hash.
- **Outside a browser** (server rendering) the provider and service touch no storage: the HTML
  keeps the attributes it was written with.
- **`ThemeService` works on `<html>`.** A theme or mode on another element is the directive or the
  attribute.

## Mistakes to avoid

- `mat.theme()`, `mat.define-theme()`, `mat.all-component-themes()` or a Material palette beside
  the adapter. The adapter declares the system tokens; the colours come from the cp-theming theme.
- Redefining the `--mat-sys-*` system tokens by hand, or reading `--mat-sys-*` in a component of
  the app's own. A Material component's own token is the place to change that component.
- Including the adapter before the themes, or `define-ng-material-core-theme()` once per theme: it
  is once per app.
- A theme service, a `localStorage` key or a `prefers-color-scheme` listener of the app's own.
  `ThemeService` has the signals and the persistence.
- `[palette]="name"` as a property binding: there is no input. Write `[attr.palette]="name"`.
- Overriding a Material label colour on `:root` and expecting it inside a `[palette]` scope.
- Inside a company theme package for Material (the `@acme/theme-material` shape), including the
  base theme or the adapter's mixins again beside its `define()`
  ([demo-brand-material.md](../../references/demo-brand-material.md)).

## Check it

`ng build` compiles the stylesheet with no Sass error. In the browser a Material component and a
panel of the app's own beside it have the same colour, in light and in dark:

```js
const s = getComputedStyle(document.documentElement);
s.getPropertyValue('--mat-sys-primary') === s.getPropertyValue('--color--primary');
```

Reload with a saved theme and the dark mode: the first frame is already that theme.
