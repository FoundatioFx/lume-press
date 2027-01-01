---
title: Customize the Theme
description: Change the colors, fonts, and layouts of your site, and keep up with new versions of DouzePress.
nav:
  order: 2
---

# Customize the Theme

What you copied is the whole theme, so every style and template is a file you can edit. For styles, you don't need to: put them in a file of your own, which [updates](#updating) leave alone.

## Your stylesheet

Create `_content/assets/custom.css`, and add it to every page in `_data/site.yml`. It loads after the theme's styles:

```yaml title="_data/site.yml"
head: |
  <link rel="stylesheet" href="/assets/custom.css">
```

## Colors

The theme is styled with VitePress's CSS variables. The brand color is on links, buttons, and whatever is active:

```css title="_content/assets/custom.css"
:root {
  --vp-c-brand-1: #c2410c; /* links and text */
  --vp-c-brand-2: #ea580c; /* hovered links and buttons */
  --vp-c-brand-3: #ea580c; /* buttons */
  --vp-c-brand-soft: rgba(234, 88, 12, 0.14); /* backgrounds */
}

.dark {
  --vp-c-brand-1: #fb923c;
  --vp-c-brand-2: #f97316;
}
```

`.dark` has the values for dark mode. Check that links are readable in both. `vitepress.css` lists every variable at its top, and is best left alone, since it's [generated](../reference/vitepress-parity.md#generated-styles).

The colors of code come from [code themes](../reference/config.md#code-themes) instead, and `themeColor` in `_data/site.yml` colors the browser's own bar on phones.

## Home page

The name in the hero can have a gradient, and so can the glow behind its image:

```css title="_content/assets/custom.css"
:root {
  --vp-home-hero-name-color: transparent;
  --vp-home-hero-name-background: linear-gradient(120deg, #c2410c, #facc15);
  --vp-home-hero-image-background-image: linear-gradient(-45deg, #c2410c, #facc15);
  --vp-home-hero-image-filter: blur(44px);
}
```

## Fonts

Put the font files in `_content/assets/fonts/`, then name them:

```css title="_content/assets/custom.css"
@font-face {
  font-family: "My Font";
  src: url("/assets/fonts/my-font.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}

:root {
  --vp-font-family-base: "My Font", sans-serif;
  --vp-font-family-mono: ui-monospace, monospace; /* code */
}
```

In `_includes/base.liquid`, change the `preload` link from `inter-roman-latin.woff2` to your font, or remove it, so that browsers don't load Inter for nothing.

## One page

`pageClass` front matter adds a class to the page, for styles of its own:

```md title="_content/pricing.md"
---
title: Pricing
layout: page
pageClass: pricing
---
```

```css title="_content/assets/custom.css"
.pricing .VPPage {
  max-width: 60rem;
  margin: 0 auto;
}
```

## Templates

The pages are made by the Liquid templates of `_includes/`. VitePress has slots for your own content. Here, edit the file where it goes:

| To change                                 | Edit                             |
| ----------------------------------------- | -------------------------------- |
| The `<head>`, or a banner above the page  | `base.liquid`                    |
| The nav bar                               | `partials/nav.liquid`            |
| The sidebar                               | `partials/sidebar.liquid`        |
| What's around the text of a docs page     | `doc.liquid`                     |
| The edit link and prev/next links         | `partials/doc-footer.liquid`     |
| The home page                             | `home.liquid`                    |
| Code blocks                               | `code-block.liquid`              |
| The "not found" page                      | `_content/404.html`              |

To add a tag or script to the `<head>` of every page, you don't need a template: use [`head`](../reference/config.md#head).

A new file in `_includes/` is a new layout. Pages choose it with `layout`, and `layout: base` at its top keeps the nav bar and the footer:

```liquid title="_includes/wide.liquid"
---
layout: base
---
<main class="wide vp-doc" data-search-body>{{ content }}</main>
```

`data-search-body` marks the text that [search](../reference/outputs.md#local-search) finds.

## Updating

There's no package to update. To get the latest theme, copy its files over yours, and let Git show what changed. Start with everything committed:

```sh
$ git clone --depth 1 --branch feat/convert-douze-ssg https://github.com/FoundatioFx/lume-press ../douzepress
$ cp -r ../douzepress/{_includes,_themes,douze.yml} .
$ cp -r ../douzepress/_content/assets _content/
$ git diff
```

Files of your own stay, and the diff shows two kinds of changes: what's new in the theme, and your edits to its files being undone. Keep your edits with `git restore --patch`, which asks about each one. `douze.yml` always has some, like `site.url`.

The UI text of `_data/i18n/en.yml` can have new entries, too. The build warns about the ones you don't have.

Update Douze itself by [installing it](../introduction/getting-started.md#installation) again.
