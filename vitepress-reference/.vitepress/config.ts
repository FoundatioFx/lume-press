import { defineConfig } from "vitepress";
import { douzeMarkdown } from "./douze-markdown.ts";

// A VitePress build of the DouzePress docs, to compare the two themes page by
// page (see _content/reference/vitepress-parity.md). This mirrors _data/ and the
// sidebar: keep them in sync.

const badge = (text: string, type: string) =>
  `<span class="VPBadge ${type}" dir="auto">${text}</span>`;

export default defineConfig({
  srcDir: "../_content",
  srcExclude: ["**/_*.md"],
  // DouzePress generates these; VitePress doesn't.
  ignoreDeadLinks: [/^\/llms(?:-full)?\.txt$/, /^\/reference\/outputs$/],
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
        link: "/introduction/what-is-douzepress",
        activeMatch: "^/(?:introduction|writing|guides)/",
      },
      {
        text: "Reference",
        link: "/reference/config",
        activeMatch: "^/reference/",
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
    sidebar: [
      {
        text: "Introduction",
        items: [
          {
            text: "What is DouzePress?",
            link: "/introduction/what-is-douzepress",
          },
          { text: "Getting Started", link: "/introduction/getting-started" },
          {
            text: "Coming from VitePress",
            link: "/introduction/coming-from-vitepress",
          },
        ],
      },
      {
        text: "Writing",
        items: [
          { text: "Markdown Extensions", link: "/writing/markdown" },
          { text: "Front Matter", link: "/writing/frontmatter" },
          { text: "Home Page", link: "/writing/home-page" },
        ],
      },
      {
        text: "Guides",
        items: [
          {
            text: "Docs in a Code Repository",
            link: "/guides/repository-docs",
          },
          { text: "Customize the Theme", link: "/guides/customize" },
          { text: ".NET API Reference", link: "/guides/api-reference" },
          { text: "Deploy", link: "/guides/deploy" },
        ],
      },
      {
        text: "Reference",
        items: [
          { text: "Site Config", link: "/reference/config" },
          { text: "Navigation", link: "/reference/navigation" },
          {
            text: `Generated Outputs ${badge("extra", "tip")}`,
            docFooterText: "Generated Outputs",
            link: "/reference/outputs",
          },
          { text: "Commands", link: "/reference/commands" },
          { text: "VitePress Parity", link: "/reference/vitepress-parity" },
        ],
      },
    ],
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
