---
title: Navigation
description: The nav bar, social links, and sidebar, written as data files.
---

# Navigation

## Nav bar

`_data/nav.yml` lists the links in the nav bar.

```yaml title="_data/nav.yml"
- label: Guide
  link: /guide/getting-started/
  sections: [Introduction, Writing]
- label: Reference
  link: /guide/config/
  sections: [Reference]
- label: GitHub
  link: https://github.com/org/repo
```

A link is highlighted on its own page, and on every page of the sidebar groups in `sections`. External links open in a new tab and get an arrow icon, unless `target` and `rel` say otherwise.

### Dropdown menus

Items with `items` instead of `link` become dropdown menus, and a nested item with its own `items` becomes a titled group. The Resources menu on this site is built this way:

```yaml title="_data/nav.yml"
- label: Resources
  items:
    - label: Built with
      items:
        - { label: VitePress, link: "https://vitepress.dev/" }
    - label: Project
      items:
        - { label: Releases, link: "https://github.com/org/repo/releases" }
```

### The ⋯ menu

When the nav bar runs out of room, items move into a "⋯" menu at the end, like VitePress: the social links first, then the appearance switch, then menu items from the right. Make your window narrower to watch this site's nav bar do it. On small screens, everything moves into the menu behind the hamburger button instead.

## Social links

`_data/social.yml` adds icon links to the nav bar.

```yaml title="_data/social.yml"
- { label: GitHub, icon: github, link: "https://github.com/org/repo" }
- { label: Discord, icon: discord, link: "https://discord.gg/invite" }
```

`label` is the link's accessible name, and `icon` is the name of an SVG file in `_includes/icons/`. Popular ones are there already. To add another, save its SVG from [Simple Icons](https://simpleicons.org/) in that folder.

## Sidebar

`_data/sidebar.yml` lists the groups of the sidebar and their pages.

```yaml title="_data/sidebar.yml"
- label: Guide
  items:
    - /guide/introduction/
    - /guide/getting-started/
- label: Reference
  collapsed: true
  items:
    - label: Options
      link: /reference/options/
      badge: { text: new, type: tip }
```

- A bare URL is labeled with the page's title.
- `collapsed` makes a group collapsible, and `true` starts it collapsed. It opens anyway when it holds the current page.
- `badge` is a text, or `{ text, type }` with the types of the [badge shortcode](markdown.md#badges).
- Items nest with `items`, up to six levels.

### More than one sidebar

A YAML file in a content folder sets data for every page under it, and that data wins over `_data/`. So a folder with its own sidebar is one file:

```yaml title="_content/reference/reference.yml"
sidebar:
  - label: Reference
    items:
      - /reference/config/
      - /reference/cli/
```

Pages of `reference` get this sidebar, and prev/next links that follow it. The others keep the one from `_data/sidebar.yml`, which is also the one `llms.txt` lists.

## Prev and next links

The doc footer links to the previous and next pages in the sidebar. A page can change or hide them with [`prev` and `next`](frontmatter.md#prev-and-next) front matter.
