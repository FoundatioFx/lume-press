---
title: Generated Outputs
description: Local search, LLM files, Markdown mirrors, redirects, and the sitemap.
nav:
  order: 3
---

# Generated Outputs

Besides the HTML pages, DouzePress writes files that help readers, search engines, and LLMs find their way around. The [switches](config.md#switches) in `douze.yml` turn them on or off.

## Local search

Press <kbd>/</kbd> or <kbd>Ctrl</kbd> <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac) to search this site. The search box is VitePress's, with the same keyboard navigation and "detailed list" view, on top of the index and search engine of Douze's `minisearch` step.

The index has one entry per heading. Code is searched too, with a lower weight than text. Pages with `search: false` front matter are left out.

## LLM files

[`/llms.txt`](https://llmstxt.org/) is a table of contents for the docs, grouped like the sidebar, linking to each page's Markdown mirror. `/llms-full.txt` has every docs page's Markdown in one file, in sidebar order.

Try them on this site: [llms.txt](/llms.txt), [llms-full.txt](/llms-full.txt).

## Markdown mirrors

Each page with the `doc` layout is also published as Markdown next to its HTML, with snippets and includes already expanded, and links that lead to the other mirrors. This page's mirror is [`/reference/outputs.md`](/reference/outputs.md).

A shortcode of your own can write Markdown for the mirror by checking `mirror`, as the theme's shortcodes do:

```liquid title="_includes/shortcodes/kbd.liquid"
---
args: [keys]
---
{% if mirror %}{{ keys }}{% else %}<kbd>{{ keys }}</kbd>{% endif %}
```

## Redirects

`_data/redirects.yml` maps old paths to new URLs, as static pages that redirect at once and keep the URL's query and `#hash`:

```yaml title="_data/redirects.yml"
/old-page/: /introduction/getting-started/
/discord/: https://discord.gg/invite
```

A page can also list its old URLs itself, in [`aliases`](../writing/frontmatter.md#aliases) front matter. `/redirects.json` has the whole list, for hosts that can send real redirects.

A path can be a pattern too, such as `/blog/:slug: /posts/:slug`. A static page can't match one, so patterns are only in `/redirects.json`.

The `.html` URL of every page redirects to its clean one too, so `/reference/outputs.html` still works.

## Social images

With `social-images: true` in the [`vars`](config.md#switches) of `douze.yml`, each page gets a picture with its title and description, which social networks and chat apps show next to a link. Design your own in `_includes/social-image.html.liquid`, which is HTML and CSS.

A page with an [`image`](../writing/frontmatter.md#lang-image) keeps its own. Pictures take longer to make than pages: 1,000 of them add about a second to a build on a fast machine, and several on a small one. Later builds only make the ones whose text changed.

## Sitemap

`/sitemap.xml` lists every page with its last updated time, except pages with `sitemap: false` front matter. `/robots.txt` points to it.

## 404 page

`/404.html` is VitePress's not-found page. GitHub Pages and most static hosts serve it for missing URLs.

## Checks

A build fails when an internal link, image, or `#anchor` points nowhere, when Markdown has a mistake such as a skipped heading level, an image without a text, or a table row with a missing cell, when a [code snippet](../writing/markdown.md#code-snippets) or its region doesn't exist, and when a code block in YAML, JSON, XML, CSS, TOML, INI, shell, PowerShell, or Liquid doesn't parse. Add `nocheck` after the language of a sample that's wrong on purpose. To check external links as well, set `external: true` on the `check-links` step in `douze.yml`: broken ones are reported as warnings.
