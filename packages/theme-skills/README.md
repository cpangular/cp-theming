# @cpangular/cp-theming-skills

Skills for [Claude Code](https://claude.com/claude-code), shipped as the `cp-theming` plugin.

| Skill     | What it is                                                                                              |
| --------- | ------------------------------------------------------------------------------------------------------- |
| `theme`   | Defining a theme: the Sass API, the palette chain, presets, modes, nested themes, a theme as a package  |
| `styling` | Styling with a theme: the `palette` attribute and its layers, the mixins behind them, the CSS variables |
| `angular` | An Angular app: `provideTheme()`, `ThemeService`, the directives, and the Angular Material adapter      |

Each skill is a short index. The detail is the repository's own docs, the one place cp-theming is
documented in markdown: `references/` holds a copy of the repository's README (`overview.md`), of
each package's README (`theme-core.md`), of each page under a package's `docs/`
(`theme-core-apply.md`) and of the example theme packages' READMEs (`demo-brand-core.md`), shared
by the three skills. Nothing there is edited by hand. A package or a page added later gets its
copy without a change here.

```bash
pnpm sync.skills    # from the repository root: copy the docs in
pnpm test           # in this project: fail if the copies differ from the docs
```

The root `pnpm test` and the Test workflow run that check, so a change to a README or a docs page
fails until the sync is run and its result committed.

The plugin is installed from this folder on `release/main`, so it changes when a release does. It
has no `version` on purpose: with one, an installed copy would not update until the number changed.
The project is private: nothing here is published to a package registry.
