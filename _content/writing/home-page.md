---
title: Home Page
description: Build a home page with a hero, features, and home sections in front matter.
nav:
  order: 3
---

# Home Page

`layout: home` turns a page into a home page built from front matter, like VitePress. [This site's home page](/) is built this way, from most of the options on this page.

## Hero

The hero is the top of the home page: a name, a headline, a tagline, buttons, and an image.

```yaml
layout: home
hero:
  name: DouzePress
  text: The VitePress look, built by Douze
  tagline: Markdown docs that render like VitePress's default theme.
  image:
    src: /logo.svg
    alt: DouzePress
  actions:
    - theme: brand
      text: Get Started
      link: /introduction/getting-started/
    - theme: alt
      text: View on GitHub
      link: https://github.com/FoundatioFx/lume-press
```

`name` is shown in the brand color, and `name`, `text`, and `tagline` may contain HTML. Each action is a button: `theme` is `brand` (the default), `alt`, or `sponsor`, and external links open in a new tab.

The image is a path, `{ src, alt, width, height }`, or a light and dark pair:

```yaml
image:
  light: /logo-light.svg
  dark: /logo-dark.svg
  alt: DouzePress
```

## Features

Features are cards below the hero. The grid fits the number of cards: two, three, or four across.

```yaml
features:
  - icon: 🔎
    title: Local search
    details: A section-level index with VitePress's search box.
  - icon:
      src: /icons/vitepress.svg
    title: Matches VitePress
    details: Same markup and styles as the default theme.
    link: /reference/vitepress-parity/
    linkText: How parity works
  - icon:
      light: /icons/markdown-light.svg
      dark: /icons/markdown-dark.svg
      wrap: true
    title: Markdown extensions
    details: Containers, alerts, code groups, and more.
```

- `icon` is HTML (like an emoji), or an image with `src` or `light` and `dark`. Images are 48px unless `width` and `height` say otherwise, and `wrap: true` puts them in the same box as emoji icons.
- `title` and `details` may contain HTML.
- `link` makes the whole card a link, and `linkText` adds a call to action at the bottom.

## Home sections {% badge "DouzePress" %} {#home-sections}

Home sections are blocks after the features, for project sites that need more than a hero and a grid. Each has an optional title and text (both may contain HTML), buttons, and feature cards.

```yaml
homeSections:
  - title: Just a Douze site
    text: DouzePress is a <code>douze.yml</code> and a folder of templates.
    links:
      - text: Start a site
        link: /introduction/getting-started/
      - theme: alt
        text: Coming from VitePress
        link: /introduction/coming-from-vitepress/
  - title: Built for more than docs
    features:
      - title: Your own layouts
        details: Every template is a file in <code>_includes/</code>.
        link: /reference/config/#layouts
        linkText: Layouts
```

`links` take the same options as hero actions, and `features` the same options as features.

## Content

Markdown after the front matter renders below everything else, with the docs styles. The [home page](/) of this site ends with a short section written that way.
