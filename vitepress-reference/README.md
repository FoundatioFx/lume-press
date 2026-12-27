# VitePress reference

A VitePress build of [`_content/`](../_content), used to check that DouzePress
renders the same pages as VitePress's default theme.

- `.vitepress/config.ts` mirrors the files of `_data/` and the sidebar. Keep the two in sync.
- `.vitepress/douze-markdown.ts` rewrites Douze's fence options and shortcodes
  as VitePress's Markdown extensions.
- `.vitepress/theme/` adds the home sections VitePress lacks. Tabs and Mermaid
  diagrams, which only Douze has, are left out.

```sh
vp run vitepress:dev        # serve it
vp run compare:vitepress    # compare it with the DouzePress build
```

See [VitePress Parity](../_content/reference/vitepress-parity.md).
