import { defineConfig } from "vitepress";
import { douzeMarkdown } from "./douze-markdown.ts";

// A VitePress build of the DouzePress docs, to compare the two themes page by
// page (see _content/guide/vitepress-parity.md). This mirrors _data/: keep the
// two in sync.

const reference = "(?:config|navigation|outputs|vitepress-parity)";
const badge = (text: string, type: string) =>
  `<span class="VPBadge ${type}" dir="auto">${text}</span>`;

export default defineConfig({
  srcDir: "../_content",
  srcExclude: ["**/_*.md"],
  // DouzePress generates these; VitePress doesn't.
  ignoreDeadLinks: [/^\/llms(?:-full)?\.txt$/, /^\/guide\/outputs$/],
  title: "DouzePress",
  description: "The VitePress default theme, for Douze",
  cleanUrls: true,
  lastUpdated: true,
  head: [
    [
      "link",
      {
        rel: "icon",
        href: "https://raw.githubusercontent.com/FoundatioFx/Foundatio/main/media/foundatio-icon.png",
      },
    ],
    ["meta", { name: "theme-color", content: "#3c8772" }],
  ],
  markdown: {
    config(md) {
      // Mermaid blocks, as DouzePress renders them; the theme draws them.
      const fence = md.renderer.rules.fence!;
      md.renderer.rules.fence = (tokens, index, ...rest) =>
        tokens[index].info.trim() === "mermaid"
          ? `<pre class="mermaid" v-pre>${md.utils.escapeHtml(tokens[index].content)}</pre>\n`
          : fence(tokens, index, ...rest);
    },
  },
  vite: {
    // The files of _content that VitePress would keep in a public folder.
    publicDir: "../_content",
    plugins: [douzeMarkdown()],
    // The CSS minifier rounds values (`rgba(…, 0.14)` becomes `#…24`, alpha
    // 0.1412), which shows up as pixel differences that aren't the theme's.
    build: { cssMinify: false },
    // So the dev server can be opened over Tailscale.
    server: { allowedHosts: [".ts.net"] },
  },
  themeConfig: {
    logo: {
      light:
        "https://raw.githubusercontent.com/FoundatioFx/Foundatio/main/media/foundatio.svg",
      dark: "https://raw.githubusercontent.com/FoundatioFx/Foundatio/main/media/foundatio-dark-bg.svg",
    },
    nav: [
      {
        text: "Guide",
        link: "/guide/what-is-douzepress",
        activeMatch: `^/guide/(?!${reference}\\b)`,
      },
      {
        text: "Reference",
        link: "/guide/config",
        activeMatch: `^/guide/${reference}\\b`,
      },
      {
        text: "Resources",
        items: [
          {
            text: "Built with",
            items: [
              { text: "Douze", link: "https://github.com/sebastienros/douze" },
              { text: "VitePress", link: "https://vitepress.dev/" },
            ],
          },
          {
            text: "Project",
            items: [
              {
                text: "Releases",
                link: "https://github.com/FoundatioFx/lume-press/releases",
              },
              {
                text: "Issues",
                link: "https://github.com/FoundatioFx/lume-press/issues",
              },
            ],
          },
        ],
      },
    ],
    sidebar: {
      "/guide/": [
        {
          text: "Introduction",
          items: [
            { text: "What is DouzePress?", link: "/guide/what-is-douzepress" },
            { text: "Getting Started", link: "/guide/getting-started" },
            {
              text: "Coming from VitePress",
              link: "/guide/coming-from-vitepress",
            },
          ],
        },
        {
          text: "Writing",
          items: [
            { text: "Markdown Extensions", link: "/guide/markdown" },
            { text: "Front Matter", link: "/guide/frontmatter" },
            { text: "Home Page", link: "/guide/home-page" },
          ],
        },
        {
          text: "Reference",
          items: [
            { text: "Site Config", link: "/guide/config" },
            { text: "Navigation", link: "/guide/navigation" },
            {
              text: `Generated Outputs ${badge("extra", "tip")}`,
              docFooterText: "Generated Outputs",
              link: "/guide/outputs",
            },
            { text: "VitePress Parity", link: "/guide/vitepress-parity" },
          ],
        },
      ],
    },
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/FoundatioFx/lume-press",
        ariaLabel: "GitHub",
      },
    ],
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright 2026 Foundatio",
    },
    editLink: {
      pattern:
        "https://github.com/FoundatioFx/lume-press/edit/main/_content/:path",
    },
    search: { provider: "local" },
  },
});
