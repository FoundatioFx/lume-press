---
title: What is DouzePress?
description: A Douze theme that renders Markdown sites like VitePress's default theme.
nav:
  order: 1
---

# What is DouzePress?

DouzePress is a [Douze](https://github.com/sebastienros/douze) site that renders Markdown the way [VitePress](https://vitepress.dev/)'s default theme does: the same layout, the same styles, and the same kinds of Markdown extensions. You get VitePress's polished docs experience from a single native executable, with no Vue, Node, or bundler.

::: tip
Just want to try it out? Skip to [Getting Started](getting-started.md).
:::

## Use cases

- **Documentation** for libraries and tools, with a sidebar, page outlines, previous/next links, edit links, and local search.
- **.NET libraries**: an [API reference](../guides/api-reference.md) from your assemblies, next to guides that [show your own code](../guides/repository-docs.md#show-your-own-code).
- **Project sites** that start as docs and grow: the home page supports a hero, features, and extra [home sections](../writing/home-page.md#home-sections), and any page can opt out of the docs layout.
- **Sites read by machines** as well as people: every docs page also ships as Markdown, with `llms.txt` and `llms-full.txt` indexes. See [Generated Outputs](../reference/outputs.md).

## How it works

There is no DouzePress package or plugin. It's an ordinary Douze site, made of the parts every Douze site has:

- **`douze.yml`** is the workflow: Liquid, then Markdown, headings, highlighting, layouts, link checking, and search, all with Douze's built-in steps.
- **`_includes/`** holds the layouts, which write the same HTML as VitePress's Vue components.
- **`_data/`** holds the settings, the nav bar, and the UI text.
- **`_content/`** holds the pages, in folders that make the sidebar.
- **`_content/assets/`** holds the styles and a few small browser modules for the nav, outline, code groups, appearance switch, and search box.

The styles come from VitePress itself: `vitepress.css` is generated from its stylesheets and components. These docs also build with VitePress, and the two sites are compared page by page. See [VitePress Parity](../reference/vitepress-parity.md).

## What's different

- Configuration is [data files](../reference/config.md), not `.vitepress/config.ts`.
- What VitePress adds to Markdown with its own syntax, Douze does with fence options and shortcodes: `{% raw %}{% details %}{% endraw %}` instead of `::: details`, for example.
- Markdown pages are Liquid templates, not Vue components.

[Coming from VitePress](coming-from-vitepress.md) covers the differences in detail.
