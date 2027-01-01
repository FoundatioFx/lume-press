---
title: VitePress Parity
description: How closely DouzePress matches VitePress, and how to bring in a new VitePress version.
nav:
  order: 5
---

# VitePress Parity

DouzePress aims to look exactly like VitePress's default theme in everything it supports. It currently tracks VitePress `2.0.0-alpha.21`.

The scripts on this page are for developing DouzePress. They need [Node.js](https://nodejs.org/) 24 and [Vite+](https://viteplus.dev/) (`vp`); building a site doesn't.

## Generated styles

`_content/assets/vitepress.css` isn't written by hand. `scripts/sync-vitepress.ts` builds it from the installed `vitepress` package:

- the theme's global stylesheets, in the order Vite would load them, and
- every component's `<style scoped>` block, with Vue's scoping attribute turned into selectors that match the component's markup, so rules keep their reach and specificity.

The same script copies VitePress's Inter fonts and writes the code themes in `_themes/`. Styles for what VitePress doesn't have, or what Douze writes with other markup, live separately in `_content/assets/site.css`.

## The reference site

`vitepress-reference/` is a VitePress site that builds these same docs: its `srcDir` is `_content`, and its config mirrors `_data/` and the sidebar. A small plugin there turns Douze's fence options and shortcodes into VitePress's syntax, and a custom theme adds the home sections that VitePress lacks. What only Douze has, such as tabs, diagrams, charts, and collapsed lines, is left out of the comparison. Snippets that VitePress can't import become plain code blocks.

## Comparing the two

`scripts/compare-vitepress.ts` builds both sites, opens every page in Chromium at desktop, tablet, and phone widths in light and dark mode, and compares the screenshots pixel by pixel. It also compares each page's text, and writes a report with images of every difference.

```sh
$ vp run compare:vitepress
```

### Known differences

- `[[toc]]` leaves out the badges of headings, as the outline does. VitePress shows them there.
- Indented code can differ by a fraction of a pixel, since Douze and Shiki split the spaces differently.
- Douze colors HTML comments in Markdown samples as comments. Shiki doesn't.
- On pages with a code group, the browser can smooth text slightly differently, since Douze's tabs aren't VitePress's hidden radio buttons.

## Upgrading VitePress

1. Bump `vitepress` in `package.json` and run `vp install`.
2. Run `vp run sync:vitepress` to regenerate the styles and fonts.
3. Run `vp run compare:vitepress` and fix what differs. Changes to VitePress's markup or client behavior show up here.
4. Read the VitePress changelog for new features worth porting, then add them to these docs so the comparison covers them.
