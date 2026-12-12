<!-- Copied from packages/theme-ng-core/README.md by tools/sync-docs.ts. Edit that file, then run the sync. -->

# @cpangular/cp-theming-ng-core

The Angular wrapper for [`@cpangular/cp-theming-core`](theme-core.md): a provider that
restores the saved theme and mode at startup, a service that holds them as signals, and directives
for the `theme`, `themeMode` and `themeDensity` attributes. It adds no styles. The CSS comes from
core (and, for Angular Material, from
[`@cpangular/cp-theming-ng-material`](theme-ng-material.md)).

```bash
npm install @cpangular/cp-theming-core @cpangular/cp-theming-ng-core
```

Needs Angular 22. Everything core exports for an app (`ThemeMode`, `ThemeStorage`,
`themeHeadSnippet`, `enableRelativeDensity`, the `ThemeDef` type) is exported from here too, so an
app imports from one package.

## `provideTheme()`

```ts
import { ApplicationConfig } from '@angular/core';
import { ThemeStorage, provideTheme } from '@cpangular/cp-theming-ng-core';

export const appConfig: ApplicationConfig = {
  providers: [provideTheme({ storage: ThemeStorage.LOCAL })],
};
```

| Option            | Default              | What it does                                                              |
| ----------------- | -------------------- | ------------------------------------------------------------------------- |
| `storage`         | `ThemeStorage.LOCAL` | Where the selected theme and mode are saved: `LOCAL`, `SESSION` or `NONE` |
| `restore`         | `true`               | Apply the saved theme and mode to `<html>` when the app starts            |
| `relativeDensity` | `true`               | Turn on the `themeDensityLower` and `themeDensityHigher` attributes       |

Outside a browser (server rendering) it configures nothing and touches no storage: the HTML keeps
the attributes it was written with.

The restore runs when the app's bundle runs, which is after the browser has painted the page once.
To apply the saved theme and mode before the first paint, put `themeHeadSnippet` in an inline
`<script>` in `<head>`, ahead of the stylesheets. Under a Content-Security-Policy without
`'unsafe-inline'` that script needs the page's nonce or its hash.

## `ThemeService`

Provided in root. It reads and writes the attributes of `<html>`.

```ts
import { Component, inject } from '@angular/core';
import { ThemeMode, ThemeService } from '@cpangular/cp-theming-ng-core';

@Component({
  selector: 'app-theme-switch',
  template: `
    <button (click)="themes.setMode(dark)">Dark</button>
    @for (theme of themes.availableThemes(); track theme.name) {
      <button (click)="themes.setTheme(theme.name)">{{ theme.name }}</button>
    }
  `,
})
export class ThemeSwitchComponent {
  protected readonly themes = inject(ThemeService);
  protected readonly dark = ThemeMode.DARK;
}
```

| Member                                                                         | What it is                                                                          |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `theme`                                                                        | Signal: the `theme` attribute of `<html>`, or `null`                                |
| `mode`                                                                         | Signal: its `themeMode`, as a `ThemeMode` (`AUTO` when there is none)               |
| `effectiveMode`                                                                | Signal: `LIGHT` or `DARK`, with `AUTO` and `INVERT` read as the system's preference |
| `availableThemes`                                                              | Signal: the themes found as `[theme="…"]` selectors in the loaded stylesheets       |
| `setTheme(name)`                                                               | Sets the theme and saves it; `null` removes the attribute                           |
| `setMode(mode)`                                                                | Sets the mode and saves it                                                          |
| `refreshAvailableThemes()`                                                     | Scans the stylesheets again, after one is added                                     |
| `configurePersistence(storage)`, `getPersistence()`, `restorePersistedState()` | What `provideTheme()` does at startup, for an app that does it by hand              |

The signals follow the attributes: a change made by other code, or by the user's system switching
between light and dark while the mode is `AUTO`, updates them.

## Directives

All three are standalone. Each sets the attribute of the same name on its host, which is what
core's CSS matches, and removes it for `null`.

```html
<section [theme]="'rose-red'" [themeMode]="mode">…</section>
<aside [themeDensity]="-2">…</aside>
<div [themeDensityLower]="1">one step more compact than around it</div>
```

| Directive               | Selector                                                        | Input                                                                                        |
| ----------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `ThemeDirective`        | `[theme]`                                                       | A theme name                                                                                 |
| `ThemeModeDirective`    | `[themeMode]`                                                   | A `ThemeMode`                                                                                |
| `ThemeDensityDirective` | `[themeDensity]`, `[themeDensityLower]`, `[themeDensityHigher]` | A density step (−5 to 5), or a number of steps below or above the density around the element |

A static attribute (`<section theme="rose-red" themeMode="dark">`) needs no directive: it is the
attribute already. Import a directive to bind a value.

`palette`, `bg`, `filled`, `outlined`, `container`, `shape`, `tone` and `elevated` are plain
attributes that core's CSS matches; they have no directive. Write them as attributes, and bind
one with `[attr.palette]="name"`.
