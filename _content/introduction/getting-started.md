---
title: Getting Started
description: Install Douze, copy DouzePress, and write your first pages.
nav:
  order: 2
---

# Getting Started

## Installation

DouzePress needs [Douze](https://github.com/sebastienros/douze) 0.8 or later, and nothing else. Douze is a single native executable:

::: code-group[Operating system]
```sh title="Linux and macOS"
$ curl -fsSL https://github.com/sebastienros/douze/releases/latest/download/install.sh | sh
```

```powershell title="Windows"
irm https://github.com/sebastienros/douze/releases/latest/download/install.ps1 | iex
```
:::

Then copy DouzePress. It's a template for a site, so what you copy is the whole theme:

```sh
$ git clone --depth 1 --branch feat/convert-douze-ssg https://github.com/FoundatioFx/lume-press my-docs
$ cd my-docs
$ rm -rf .git .github/workflows/ci.yml LICENSE README.md scripts tests vitepress-reference *.json *.yaml vite.config.ts _content/CNAME
$ git init
```

The `rm` line removes what's only for developing DouzePress itself. It works in PowerShell with `Remove-Item -Recurse -Force` and commas between the names.

To add docs to a repository that has code already, see [Docs in a Code Repository](../guides/repository-docs.md).

## File structure

```txt
.
├─ _content                 the pages, and files to publish as they are
│  ├─ index.md
│  ├─ introduction         a group of the sidebar
│  │  ├─ introduction.yml  its name and order
│  │  └─ getting-started.md
│  └─ assets                the theme's styles and scripts
├─ _data                    settings
│  ├─ site.yml
│  ├─ topnav.yml
│  ├─ social.yml
│  ├─ redirects.yml
│  └─ i18n                 UI text
├─ _includes                layouts and shortcodes
├─ _snippets                code that the docs import
├─ _themes                  the colors of code blocks
├─ .github                  the workflow that deploys the site
└─ douze.yml                the build
```

## Make it yours

1. Set your title, description, logo, footer, and edit link in `_data/site.yml`.
2. Set your site's address, `site.url`, in `douze.yml`.
3. Replace the links in `_data/topnav.yml` and `social.yml`, and empty `redirects.yml`.
4. Replace `_content/index.md` and the folders `introduction`, `writing`, `guides`, and `reference` with your own pages, and delete `_snippets`. Keep them for a while if you'd like examples to copy from.

[Site Config](../reference/config.md) describes every setting, and [Customize the Theme](../guides/customize.md) changes the colors and fonts.

## Writing pages

Each page is Markdown with front matter. Always set `title`, since the sidebar and prev/next links use it:

```md title="_content/guide/configuration.md"
---
title: Configuration
nav:
  order: 2
---

# Configuration

Set it up in **three** steps.
```

Files become folders with clean URLs, so this page is `/guide/configuration/`. The sidebar follows the folders too: the page is in the Guide group, and `nav.order` places it there. Nothing else needs to list it.

[Navigation](../reference/navigation.md#sidebar) covers names, badges, and the nav bar.

## Up and running

```sh
$ douze serve
```

This serves the site at `http://localhost:8080` and rebuilds it as you edit. `douze` alone writes the site to `_site/`. Both check links, anchors, and code samples as they build. [Commands](../reference/commands.md) has the options, and the errors you may see.

## Deploying

`_site/` is plain files, so any static host works. Your copy has a workflow that publishes it to GitHub Pages on every push to `main`. [Deploy](../guides/deploy.md) explains it, along with other hosts and sites served from a folder.

## What's next

- See what Markdown can do in [Markdown Extensions](../writing/markdown.md).
- Set up the [home page](../writing/home-page.md) and the [navigation](../reference/navigation.md).
- Show code from your repository, or add an [API reference](../guides/api-reference.md), in [Docs in a Code Repository](../guides/repository-docs.md).
- Moving a VitePress site? Read [Coming from VitePress](coming-from-vitepress.md).
