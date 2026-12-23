---
title: Site Config
description: Every setting of a DouzePress site, and where to change the rest.
outline: [2, 3]
---

# Site Config

Settings live in `_data/site.yml`. Only `title` and `description` are required.

```yaml title="_data/site.yml"
title: My Project
description: Documentation for My Project
lang: en-US
base: /
```

The site's public URL is Douze's own setting, used for canonical links, the sitemap, and `llms.txt`:

```yaml title="douze.yml"
site:
  url: https://example.com
```

## Site

### title

The site's title: shown in the nav bar and appended to every page title.

### description

The default meta description, for pages without their own.

### lang

The `lang` attribute of every page, and the locale for dates. Pages can override it with `lang` in their [front matter](frontmatter.md#lang-image).

### base

The folder the site is served from, `/` by default. A project's GitHub Pages site is served from one, like `/my-project/`. To move a site there:

1. Set `base: /my-project/`.
2. Move everything in `_content/` to `_content/my-project/`.
3. Set `output` of the `search` step in `douze.yml` to `/my-project/assets/search/`.
4. Start the site's own URLs with `/my-project/`: in the nav bar, sidebar, and redirects, and in front matter like `hero.actions`. Links to `.md` files don't change.
5. Upload `_site/my-project` instead of `_site`.

`site.url` stays the address without the folder, like `https://org.github.io`.

### titleTemplate

The suffix for page titles, like VitePress's `titleTemplate`. By default a page's `<title>` is `Page | Site`.

- `Docs` gives `Page | Docs`.
- `":title - My Project"` places the page title yourself.
- `false` uses the page title alone.

Pages can override it with [front matter](frontmatter.md#titletemplate).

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

The URL of the "Edit this page" link in the doc footer. `:path` is the page's source file, like `_content/guide/config.md`.

```yaml title="_data/site.yml"
editLink: https://github.com/org/repo/edit/main/:path
```

### lastUpdated

`true` shows when each page last changed, in the doc footer. It's the file's modification time, or `updated` front matter. A fresh clone has no useful file times, so run `scripts/git-mtime.sh` before a CI build: it sets each file's time to its last commit. The checkout needs the full history (`fetch-depth: 0`).

### outline

The heading levels of "On this page": a level, a range like `[2, 3]`, or `deep`. The default is `2`, and pages can override it with [front matter](frontmatter.md#outline).

### nav, sidebar, social

The nav bar menu, the sidebar, and the social links are data files of their own. See [Navigation](navigation.md).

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

### Containers

`markdown.aside` in `douze.yml` lists the kinds of [containers](markdown.md#custom-containers) and their titles. To add a kind, add it there and give it a color with a `.custom-block--name` rule in your CSS.

### Shortcodes

A shortcode is a Liquid file in `_includes/shortcodes/` that becomes a tag for pages. `badge`, `details`, `code_group`, and `snippet` come with the theme, and you can edit them or add your own:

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

Links to a file that a switch leaves out are broken links, which fail the build. These docs link to their own LLM files, so `llms: false` needs those links gone.

### Layouts

The layouts are the `.liquid` files of `_includes/`: `doc`, `page`, and `home`, all inside `base`. To change one part of the page, edit its file in `_includes/partials/`. Pages without a `layout` use the one named in `_data/layout.yml`.

To style the theme, override VitePress's [CSS variables](https://vitepress.dev/guide/extending-default-theme#customizing-css) in `_content/assets/site.css`. Leave `vitepress.css` alone, since it's generated.
