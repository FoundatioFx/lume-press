---
layout: home
title: DouzePress
titleTemplate: The VitePress default theme, for Douze
description: A Douze theme that renders like VitePress's default theme, with local search, link checking, and LLM-ready outputs.
hero:
  name: DouzePress
  text: The VitePress look, built by Douze
  tagline: Markdown docs that render like VitePress's default theme, with local search, link checking, and LLM-ready outputs. No Vue, no Node, no build scripts.
  image:
    src: https://raw.githubusercontent.com/FoundatioFx/Foundatio/main/media/foundatio-icon.png
    alt: Foundatio logo
  actions:
    - theme: brand
      text: Get Started
      link: /guide/getting-started/
    - theme: alt
      text: What is DouzePress?
      link: /guide/what-is-douzepress/
    - theme: alt
      text: View on GitHub
      link: https://github.com/FoundatioFx/lume-press
features:
  - icon:
      src: /icons/vitepress.svg
      alt: VitePress logo
    title: Matches VitePress
    details: Same markup and styles as the VitePress default theme, generated from VitePress itself and checked against a VitePress build of these docs.
    link: /guide/vitepress-parity/
    linkText: How parity works
  - icon:
      light: /icons/markdown-light.svg
      dark: /icons/markdown-dark.svg
      alt: Markdown logo
      wrap: true
    title: Markdown extensions
    details: Custom containers, GitHub alerts, code groups, highlighting with focus and diffs, code snippets, and includes.
    link: /guide/markdown/
    linkText: See every extension
  - icon: 🧭
    title: Navigation as data
    details: The nav bar and sidebar are short YAML files. The active page, page titles, and prev/next links are worked out for you.
    link: /guide/navigation/
    linkText: Navigation reference
  - icon: 🔎
    title: Local search
    details: A section-level MiniSearch index with VitePress's search box, keyboard shortcuts, and detailed results.
  - icon:
      src: /icons/mermaid.svg
      alt: Mermaid logo
      wrap: true
    title: Mermaid diagrams
    details: Mermaid code blocks render as diagrams, loaded only on pages that use them and redrawn for dark mode.
  - icon: 🤖
    title: Ready for LLMs
    details: Every docs page is also published as Markdown, with llms.txt and llms-full.txt in the order of the sidebar.
    link: /guide/outputs/
    linkText: Generated outputs
homeSections:
  - title: Just a Douze site
    text: DouzePress is a <code>douze.yml</code>, a folder of Liquid templates, and some CSS. Copy it, change <code>_data/site.yml</code>, and write Markdown.
    links:
      - text: Start a site
        link: /guide/getting-started/
      - theme: alt
        text: Coming from VitePress
        link: /guide/coming-from-vitepress/
  - title: Built for more than docs
    text: Home page sections like these are a DouzePress extra, for project sites that outgrow a hero and a feature grid.
    features:
      - title: Home sections
        details: Titled blocks with text, buttons, and cards, written in front matter.
        link: /guide/home-page/#home-sections
        linkText: Add a section
      - title: Your own layouts
        details: Every template is a file in <code>_includes/</code>, so there is nothing to override or eject.
        link: /guide/config/#layouts
        linkText: Layouts
      - title: Redirects
        details: Redirect pages that keep the URL hash, plus old <code>.html</code> URLs redirected for free.
        link: /guide/outputs/#redirects
        linkText: Redirects
---

## This page is the demo

Everything above comes from this page's front matter: the hero, the six features (with image, light/dark, and emoji icons), and the two home sections. The [Home Page](guide/home-page.md) guide shows how each part is written.

Markdown after the front matter renders here, below the home page's sections, styled like any docs page.
