---
title: Getting Started
description: Install Douze, copy DouzePress, and write your first pages.
---

# Getting Started

## Installation

DouzePress needs [Douze](https://github.com/sebastienros/douze) and nothing else. Douze is a single native executable, currently in preview:

{% code_group %}
```sh title="Linux and macOS"
$ curl -fsSL https://raw.githubusercontent.com/sebastienros/douze/main/install.sh | sh -s -- --preview
```

```powershell title="Windows"
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/sebastienros/douze/main/install.ps1))) -Preview
```
{% endcode_group %}

Then copy DouzePress. It's a template for a site, so what you copy is the whole theme:

```sh
$ git clone --depth 1 https://github.com/FoundatioFx/lume-press my-docs
$ cd my-docs
$ rm -rf .git .github scripts/*.ts tests vitepress-reference *.json *.yaml vite.config.ts _content/CNAME
```

The last line removes what's only for developing DouzePress itself.

## File structure

```txt
.
├─ _content                 the pages, and files to publish as they are
│  ├─ index.md
│  ├─ guide
│  │  └─ getting-started.md
│  └─ assets                the theme's styles and scripts
├─ _data                    settings
│  ├─ site.yml
│  ├─ nav.yml
│  ├─ sidebar.yml
│  ├─ social.yml
│  ├─ redirects.yml
│  └─ i18n                 UI text
├─ _includes                layouts and shortcodes
├─ _snippets                code shown in the docs
├─ _themes                  the colors of code blocks
├─ scripts
│  └─ git-mtime.sh         last updated times from Git
└─ douze.yml                the build
```

Then make it yours:

1. Set your title, description, logo, footer, and edit link in `_data/site.yml`.
2. Set your site's address, `site.url`, in `douze.yml`.
3. Replace the links in `_data/nav.yml`, `sidebar.yml`, `social.yml`, and `redirects.yml`.
4. Replace `_content/index.md` and `_content/guide/` with your own pages. Keep them for a while if you'd like examples to copy from.

[Site Config](config.md) describes every setting.

## Writing pages

Each page is Markdown with front matter. Always set `title`, since the sidebar and prev/next links use it:

```md title="_content/guide/configuration.md"
---
title: Configuration
---

# Configuration

Pages support every [Markdown extension](markdown.md).
```

Files become folders with clean URLs, so this page is `/guide/configuration/`. Add that URL to the sidebar:

```yaml title="_data/sidebar.yml" {4}
- label: Guide
  items:
    - /guide/getting-started/
    - /guide/configuration/
```

[Navigation](navigation.md) covers groups, badges, and the nav bar.

## Up and running

```sh
$ douze serve
```

This serves the site at `http://localhost:8080` and rebuilds it as you edit. `douze` alone writes the site to `_site/`. Both check links, anchors, and code samples as they build.

## Deploying

`_site/` is plain files, so any static host works. For GitHub Pages, copy [Douze's workflow](https://github.com/sebastienros/douze/blob/main/docs/_content/douze/recipes/github-pages.md), with `douze` as the build command and `_site` as the folder to upload. Check out the full history (`fetch-depth: 0`) and run `scripts/git-mtime.sh` before the build, so that [last updated times](config.md#lastupdated) come from Git.

::: tip Sites under a path
A site served from a folder, like `https://org.github.io/my-project/`, keeps its pages in a folder of that name (`_content/my-project/`) and sets [`base`](config.md#base).
:::

## What's next

- See what Markdown can do in [Markdown Extensions](markdown.md).
- Set up the [home page](home-page.md) and the [navigation](navigation.md).
- Moving a VitePress site? Read [Coming from VitePress](coming-from-vitepress.md).
