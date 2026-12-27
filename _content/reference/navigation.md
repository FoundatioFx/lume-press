---
title: Navigation
description: The sidebar, which follows your folders, and the nav bar and social links, written as data files.
nav:
  order: 2
---

# Navigation

## Nav bar

`_data/topnav.yml` lists the links in the nav bar.

```yaml title="_data/topnav.yml"
- label: Guide
  link: /introduction/what-is-douzepress/
  sections: [Introduction, Writing]
- label: Reference
  link: /reference/config/
  sections: [Reference]
- label: GitHub
  link: https://github.com/org/repo
```

A link is highlighted on its own page, and on every page of the sidebar groups in `sections`. External links open in a new tab and get an arrow icon, unless `target` and `rel` say otherwise.

### Dropdown menus

Items with `items` instead of `link` become dropdown menus, and a nested item with its own `items` becomes a titled group. The Resources menu on this site is built this way:

```yaml title="_data/topnav.yml"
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

The sidebar follows the folders of `_content/`. Each folder is a group, and each page is a link with its title. To move a page to another group, move its file. This site's sidebar is these folders:

```txt
_content
├─ index.md
├─ introduction
│  ├─ introduction.yml
│  ├─ what-is-douzepress.md
│  ├─ getting-started.md
│  └─ coming-from-vitepress.md
├─ writing
└─ reference
```

Pages and folders are sorted by file name. The `nav` front matter of a page changes its place and its look:

```md title="_content/reference/outputs.md"
---
title: Generated Outputs
nav:
  order: 3
  badge: { text: extra, type: tip }
---
```

A YAML file with the name of its folder does the same for a group:

```yaml title="_content/introduction/introduction.yml"
nav:
  label: Introduction
  order: 1
```

| Key         | What it does                                                                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `order`     | The place in the group. Items without one come last                                                                                 |
| `label`     | The text, when it isn't the page's title or the folder's name                                                                       |
| `badge`     | A text, or `{ text, type }` with the types of the [badge shortcode](../writing/markdown.md#badges)                                  |
| `collapsed` | Makes a group collapsible, and `true` starts it collapsed. It opens anyway when it holds the current page                           |
| `hidden`    | `true` leaves the page or the folder out. The home page of this site does it                                                        |

A folder with an `index.md` is a group that links to that page. Folders nest, up to six levels.

### Writing it by hand

`_data/sidebar.yml` replaces the generated sidebar. `folder` items stand for the pages of a folder, so you can mix the two:

```yaml title="_data/sidebar.yml"
- label: Start here
  items:
    - /introduction/getting-started/
    - { label: Examples, link: "https://example.com/examples" }
- label: Reference
  folder: /reference/
```

A bare URL is labeled with the page's title.

### More than one sidebar

`sidebar` in the YAML file of a folder is the sidebar of its pages:

```yaml title="_content/reference/reference.yml"
sidebar:
  - label: Reference
    folder: /reference/
```

Pages of `reference` get this sidebar, and prev/next links that follow it. The others keep the sidebar of the site, which is also the one `llms.txt` lists.

## Prev and next links

The doc footer links to the previous and next pages in the sidebar. A page can change or hide them with [`prev` and `next`](../writing/frontmatter.md#prev-and-next) front matter.
