---
title: Site Config
description: Every setting of a DouzePress site, and where to change the rest.
outline: [2, 3]
nav:
  order: 1
---

# Site Config

Settings live in `_data/site.yml`. Only `title` and `description` are required.

```yaml title="_data/site.yml"
title: My Project
description: Documentation for My Project
lang: en-US
```

The site's public URL is Douze's own setting, used for canonical links, the sitemap, and `llms.txt`:

```yaml title="douze.yml"
site:
  url: https://example.com
```

It can have a path, as a [project's GitHub Pages site](../guides/deploy.md#a-project-site) does: `https://org.github.io/my-project`. Every link, the search box, and the redirects get that path in the build. Keep writing links from the root of the site (`/reference/config/`), and upload `_site` as it is. `robots.txt` is left out, since crawlers only read the one at the root of the host.

## Site

### title

The site's title: shown in the nav bar and appended to every page title.

### description

The default meta description, for pages without their own.

### lang

The `lang` attribute of every page, and the locale for dates. Pages can override it with `lang` in their [front matter](../writing/frontmatter.md#lang-image).

### titleTemplate

The suffix for page titles, like VitePress's `titleTemplate`. By default a page's `<title>` is `Page | Site`.

- `Docs` gives `Page | Docs`.
- `":title - My Project"` places the page title yourself.
- `false` uses the page title alone.

Pages can override it with [front matter](../writing/frontmatter.md#titletemplate).

### head

HTML for every page's `<head>`, such as an analytics script:

```yaml title="_data/site.yml"
head: |
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <script async src="https://example.com/analytics.js"></script>
```

## Theme

### logo, icon, themeColor

The nav bar's logo, the favicon, and the browser theme color. `logo` is one path, or a light and dark pair:

```yaml title="_data/site.yml"
logo:
  light: /logo.svg
  dark: /logo-dark.svg
icon: /favicon.png
themeColor: "#3c8772"
```

### footer

The site footer, shown on pages without a sidebar. Both parts may contain HTML.

```yaml title="_data/site.yml"
footer:
  message: Released under the MIT License.
  copyright: Copyright © 2026 My Company
```

### editLink

The URL of the "Edit this page" link in the doc footer. `:path` is the page's source file, like `_content/reference/config.md`.

```yaml title="_data/site.yml"
editLink: https://github.com/org/repo/edit/main/:path
```

### lastUpdated

`true` shows when each page last changed, in the doc footer. It's the date of the file's last commit, or `updated` front matter. A file with changes that aren't committed has its modification time. CI builds need the full history (`fetch-depth: 0`).

### outline

The heading levels of "On this page": a level, a range like `[2, 3]`, or `deep`. The default is `2`, and pages can override it with [front matter](../writing/frontmatter.md#outline).

### Nav bar, sidebar, social links

The nav bar and the social links are data files of their own, and the sidebar follows the folders of `_content/`. See [Navigation](navigation.md).

### UI text

Every piece of UI text is in `_data/i18n/en.yml`: search, menus, prev/next, copy buttons, and the 404 page. The titles of containers are in `douze.yml`, under `markdown.aside.titles`.

## Markdown

### Code themes

The `highlight` step of `douze.yml` sets the light and dark themes, in that order. The default files are Shiki's GitHub themes with VitePress's color changes. Any theme Douze bundles works by name:

```yaml title="douze.yml"
steps:
  highlight:
    needs: check-code
    uses: highlight
    with:
      themes: [catppuccin-latte, catppuccin-mocha]
      line-numbers: true
      aliases: { mylang: ts }
      templates: { block: code-block.liquid }
```

`line-numbers` shows them on every block, and `aliases` highlights a language as another.

### Diagrams and math

`mermaid`, `graphviz`, `charts`, and `math` in the `markdown` section of `douze.yml` turn on [diagrams](../writing/markdown.md#mermaid-diagrams), [charts](../writing/markdown.md#charts), and [formulas](../writing/markdown.md#math-equations). The build draws them, so they add no script to the page. Set one to `false` to leave its code blocks, or its dollar signs, as they are.

### Code

`site.code` in `douze.yml` is the folder that `@/` stands for in [code snippets](../writing/markdown.md#code-snippets), and no snippet can come from outside it. It's the folder of `douze.yml` by default. When the site is the `docs` folder of a repository, make it the repository, to show the code you build and test:

```yaml title="docs/douze.yml"
site:
  code: ..
```

### Containers

`markdown.aside` in `douze.yml` lists the kinds of [containers](../writing/markdown.md#custom-containers) and their titles. To add a kind, add it there and give it a color with a `.custom-block--name` rule in your CSS.

### Shortcodes

A shortcode is a Liquid file in `_includes/shortcodes/` that becomes a tag for pages. `badge` and `details` come with the theme, and you can edit them or add your own:

```liquid title="_includes/shortcodes/kbd.liquid"
---
args: [keys]
---
<kbd>{{ keys }}</kbd>
```

`{% raw %}{% kbd "Ctrl" %}{% endraw %}` then works on every page.

## Build

### Switches

`vars` in `douze.yml` turns the optional outputs on or off, for good or for one build with `--var`:

| Variable    | Default | Turns on                                                                                    |
| ----------- | ------- | ------------------------------------------------------------------------------------------- |
| `search`    | `true`  | The [local search](outputs.md#local-search) index and box                                   |
| `llms`      | `true`  | [`llms.txt`](outputs.md#llm-files) files and [Markdown mirrors](outputs.md#markdown-mirrors) |
| `html-urls` | `true`  | [Redirects](outputs.md#redirects) from `.html` URLs                                          |
| `api`       | `false` | The [.NET API reference](../guides/api-reference.md) at `/api/`                              |
| `social-images` | `false` | A [picture of every page](outputs.md#social-images) for social networks                  |

Links to a file that a switch leaves out are broken links, which fail the build. These docs link to their own LLM files, so `llms: false` needs those links gone.

### Layouts

The layouts are the `.liquid` files of `_includes/`: `doc`, `page`, and `home`, all inside `base`. To change one part of the page, edit its file in `_includes/partials/`. Pages without a `layout` use the one named in `_data/layout.yml`.

[Customize the Theme](../guides/customize.md) lists them, and shows how to change the colors and fonts.
