---
title: Coming from VitePress
description: How VitePress config, front matter, and Markdown map to DouzePress.
nav:
  order: 3
---

# Coming from VitePress

Front matter and most Markdown move over unchanged. What changes is where configuration lives, the syntax of some Markdown extensions, and anything that relies on Vue.

## Config

`.vitepress/config.ts` becomes data files. Settings go in `_data/site.yml` unless the table says otherwise.

| VitePress                                   | DouzePress                                              |
| ------------------------------------------- | ------------------------------------------------------- |
| `title`, `description`, `lang`              | Same names                                              |
| `titleTemplate`                             | `titleTemplate`                                         |
| `head`                                      | `head`, as HTML                                         |
| `base`                                      | The path of `site.url` in `douze.yml`                   |
| `cleanUrls: true`                           | Always on                                               |
| `rewrites`                                  | `permalink` front matter                                |
| `lastUpdated: true`                         | `lastUpdated`                                           |
| `sitemap.hostname`                          | `site.url` in `douze.yml`                               |
| `markdown.theme`                            | `themes` of the `highlight` step in `douze.yml`         |
| `markdown.languageAlias`                    | `aliases` of the `highlight` step                       |
| `markdown.lineNumbers`                      | `line-numbers` of the `highlight` step                  |
| `markdown.math`                             | On by default                                           |
| `themeConfig.logo`, `siteTitle`             | `logo`, `title`                                         |
| `themeConfig.nav`                           | `_data/topnav.yml`, with `label` instead of `text`      |
| `themeConfig.sidebar`                       | Your folders, or `_data/sidebar.yml`                    |
| `themeConfig.socialLinks`                   | `_data/social.yml`                                      |
| `themeConfig.footer`, `editLink`, `outline` | `footer`, `editLink`, `outline`                         |
| `themeConfig.search.provider: "local"`      | On by default                                           |
| Labels like `docFooter`, `returnToTopLabel` | `_data/i18n/en.yml`                                     |

`public/` isn't needed. Put those files in `_content/`, where anything that isn't a page or YAML is copied as it is.

## Front matter

These keys work the same way: `layout` (`doc`, `page`, or `home`), `title`, `titleTemplate`, `description`, `hero`, `features`, `navbar`, `sidebar`, `aside`, `outline`, `editLink`, `lastUpdated`, `prev`, `next`, `footer`, `pageClass`, and `search`. `head` is HTML, and every page needs a `title`. See [Front Matter](../writing/frontmatter.md).

## Markdown

Containers (`::: tip`), GitHub alerts, tables, emoji, `[[toc]]`, `{#custom-anchors}`, code groups (`::: code-group`), and code snippets (`<<< @/file.js#region{2}[Title]`) are written the same way. The rest uses Douze's fence options and shortcodes:

| VitePress                                  | DouzePress                                                      |
| ------------------------------------------ | --------------------------------------------------------------- |
| ` ```js{4} `                               | ` ```js {4} `                                                   |
| ` ```js [config.js] `                      | ` ```js title="config.js" `                                     |
| ` ```js:line-numbers=2 `                   | ` ```js showLineNumbers startLineNumber=2 `                     |
| `// [!code ++]`, `// [!code --]`           | `ins={5}`, `del={4}` after the language                         |
| `// [!code focus]`                         | `focus={4}`                                                     |
| `// [!code error]`, `// [!code warning]`   | `error={4}`, `warning={5}`                                      |
| `::: details Title`                        | `{% raw %}{% details "Title" %}{% endraw %}`                    |
| `<<< @/file.js{js:line-numbers}`           | `<<< @/file.js{js showLineNumbers}`                              |
| `<!--@include: ./part.md-->`               | `{% raw %}{% include_markdown "./part.md" %}{% endraw %}`       |
| `<Badge type="tip" text="new" />`          | `{% raw %}{% badge "new", type: "tip" %}{% endraw %}`           |
| `[link](./page)`                           | `[link](page.md)`                                               |

In a snippet, `@/` is the folder with `douze.yml`, not the folder of the pages. [`site.code`](../reference/config.md#code) changes it.

[Markdown Extensions](../writing/markdown.md) demonstrates each one. Pages are Liquid templates, so text with `{% raw %}{{{% endraw %}` or `{% raw %}{%{% endraw %}` outside of code blocks needs a `raw` tag, or `liquid: false` in the page's front matter.

## Not supported

- Vue in Markdown: components, `<script setup>`, and template interpolation. Use [shortcodes](../reference/config.md#shortcodes) and Liquid.
- Custom themes and layout slots. Edit the [templates](../guides/customize.md#templates) instead.
- The language menu, Algolia search, and the team page components.
- `aside: left`, `outline` labels per page, and the `appearance` options.
- Inline footnotes, and part of an include by heading or line range.

## Extras

DouzePress also does things the VitePress default theme doesn't:

- **Home sections**: extra blocks with text, buttons, and cards on the home page. See [Home Page](../writing/home-page.md#home-sections).
- **Code samples that are checked**: YAML, JSON, XML, CSS, TOML, shell, and Liquid samples that don't parse fail the build. So do mistakes in Markdown.
- **Code snippets** made of several regions and files. See [Markdown Extensions](../writing/markdown.md#several-regions).
- **Mermaid** diagrams, **charts**, and **tabs** with any content. See [Markdown Extensions](../writing/markdown.md#tabs).
- **A .NET API reference**, made from your assemblies. See [.NET API Reference](../guides/api-reference.md).
- **LLM files and Markdown mirrors**, social images, redirects, and a sitemap. See [Generated Outputs](../reference/outputs.md).
