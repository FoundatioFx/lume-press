---
title: Front Matter
description: Page options set in front matter, from layout and outline to the sidebar.
outline: [2, 3]
next:
  text: Set up the home page
  link: /writing/home-page/
nav:
  order: 2
---

# Front Matter

Front matter is the YAML block at the top of a page. Names and values match VitePress unless a badge or the text says otherwise.

```md
---
title: Docs with DouzePress
outline: deep
---
```

This page sets `outline: [2, 3]` and a custom [`next`](#prev-and-next) link in its own front matter.

::: tip A whole folder at once
Any of these can be set for every page of a folder, in a YAML file inside it: `_content/blog/blog.yml` with `aside: false` hides the outline of every page of `blog`. It's how a folder gets [its own sidebar](../reference/navigation.md#more-than-one-sidebar), too.
:::

## title

- Type: `string`

The page's title, used in the `<title>`, the sidebar, prev/next links, and search. Set it on every page: without it, the sidebar shows the name of its file.

## titleTemplate

- Type: `string | boolean`

Overrides the site's [`titleTemplate`](../reference/config.md#titletemplate) for this page. `false` uses the title alone.

## description

- Type: `string`

The page's meta description. Defaults to the site description. `llms.txt` shows it next to the page's link.

## head

- Type: `string`

HTML for the page's `<head>`, after the site's [`head`](../reference/config.md#head). VitePress takes a list of tags here instead.

## lang, dir, image {% badge "DouzePress" %} {#lang-image}

- Type: `string`

`dir` is `rtl` for a page that reads from right to left. `lang` is the page's language, when it isn't the site's [`lang`](../reference/config.md#lang). `image` is the picture that social networks show with a link to the page. It defaults to the page's [social image](../reference/outputs.md#social-images) when the site has them, or to the site's `icon`.

## layout

- Type: `doc | page | home`
- Default: `doc`

- `doc` is the docs layout: sidebar, outline, and the doc footer.
- `page` keeps the nav bar and styles but none of the docs around the content.
- `home` renders the [home page](home-page.md) from `hero`, `features`, and `homeSections`.

An empty `layout: ""` writes the page with no layout at all, and any other name is a file of `_includes/`.

## draft {% badge "Douze" %} {#draft}

- Type: `boolean`

`true` leaves the page out of the site. `douze serve` still shows it, and so does a build with `--drafts`. A page whose `date` is in the future is left out as well, until the first build after it.

## permalink {% badge "Douze" %} {#permalink}

- Type: `string | false`

The page's URL, when it shouldn't follow its folder and file name. `false` leaves the page out, for a file that only other pages include.

## nav {% badge "Douze" %} {#nav}

- Type: `{ order?: number; label?: string; badge?: string | object; hidden?: boolean }`

The page's place and look in the [sidebar](../reference/navigation.md#sidebar).

## aliases {% badge "Douze" %} {#aliases}

- Type: `string[]`

Old URLs of the page, which [redirect](../reference/outputs.md#redirects) to it.

## navbar, sidebar, aside, footer

- Type: `boolean`
- Default: `true`

Set any of these to `false` to hide that part of the layout on the page.

## outline

- Type: `number | [number, number] | "deep" | false`

The heading levels shown in "On this page": one level, a range, `"deep"` for 2 through 6, or `false` to hide it. The site-wide default is [`outline`](../reference/config.md#outline).

## editLink, lastUpdated

- Type: `boolean`

Set to `false` to hide the [edit link](../reference/config.md#editlink) or the [last updated](../reference/config.md#lastupdated) time on the page.

## updated {% badge "DouzePress" %} {#updated}

- Type: `date`

Sets the page's last updated time instead of the date of its last commit. It's also the sitemap's `lastmod`.

## prev and next

- Type: `string | false | { text?: string; link?: string; rel?: string; target?: string }`

Overrides the previous and next links in the doc footer, which otherwise follow the sidebar. A string replaces the text, an object can change the link too, and `false` hides it.

```yaml
prev: false
next:
  text: Set up the home page
  link: /writing/home-page/
```

## pageClass

- Type: `string`

A class added to the layout's root element, for page-specific styles.

## search, sitemap

- Type: `boolean`

Set to `false` to leave the page out of [local search](../reference/outputs.md#local-search), or of the [sitemap](../reference/outputs.md#sitemap). Pages out of the sitemap are also marked `noindex`. `sitemap` is a DouzePress extra.

## Home page keys

`hero`, `features`, and `homeSections` (a DouzePress extra) build the home page. See [Home Page](home-page.md).
