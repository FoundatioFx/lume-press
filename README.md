# DouzePress

The [VitePress](https://vitepress.dev/) default theme, for
[Douze](https://github.com/sebastienros/douze), a static site generator that is
a single .NET native executable.

DouzePress is a plain Douze site: a workflow file, Liquid templates, data files,
and CSS. It renders Markdown with the same markup and styles as VitePress's
default theme, with local search, link checking, Markdown copies of every page,
LLM files, redirects, and a sitemap.

**Docs:** <https://theme.foundatio.dev/>. They're this repository's own pages,
and double as a showcase of every feature.

## Usage

DouzePress follows Douze's `main` branch, so install a
[preview of Douze](https://github.com/sebastienros/douze#installation), then copy
this repository and make it yours:

```sh
curl -fsSL https://raw.githubusercontent.com/sebastienros/douze/main/install.sh | sh -s -- --preview
git clone --depth 1 https://github.com/FoundatioFx/lume-press my-docs
cd my-docs
douze serve
```

| Path        | What it holds                                                         |
| ----------- | --------------------------------------------------------------------- |
| `_content`  | Pages, in the folders of the sidebar, and other files to publish      |
| `_data`     | Site settings, nav bar, social links, redirects, and UI text          |
| `_includes` | Layouts, partials, and shortcodes                                     |
| `_snippets` | Code that the docs import                                             |
| `_themes`   | Colors for code blocks                                                |
| `douze.yml` | The build, with switches for search, LLM files, and `.html` redirects |

[Getting Started](https://theme.foundatio.dev/introduction/getting-started/) says what
to delete from your copy, and
[Coming from VitePress](https://theme.foundatio.dev/introduction/coming-from-vitepress/)
maps VitePress's config and Markdown to DouzePress.

## Development

Building the site needs only Douze. The tests and the VitePress tools use
[Vite+](https://viteplus.dev/) (`vp`) and pnpm.

```sh
douze serve            # the docs, at http://localhost:8080
vp install
vp check --fix         # format, lint, and type check
vp test run            # builds sites with `douze` (or $DOUZE) and checks the output
vp run vitepress:dev   # the same docs, built with VitePress
```

### Tracking VitePress

DouzePress tracks the `vitepress` dev dependency (currently
`2.0.0-alpha.21`):

- `vp run sync:vitepress` regenerates `_content/assets/vitepress.css`, the Inter
  fonts, and `_themes` from the installed packages.
- [`vitepress-reference/`](vitepress-reference) builds `_content/` with
  VitePress, with its config mirroring `_data/` and the sidebar.
- `vp run compare:vitepress` builds both sites and compares every page by text
  and pixels, at three widths in light and dark mode. It needs Chromium:
  `vpx playwright install chromium`.

[VitePress Parity](https://theme.foundatio.dev/reference/vitepress-parity/)
lists the known differences and the upgrade steps.

## License

MIT
