import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, test } from "vite-plus/test";
import { build, cleanUp, type Site } from "./build.ts";

afterAll(cleanUp);

const page = (frontMatter: string, body = "") =>
  `---\ntitle: Page\n${frontMatter}\n---\n${body}\n`;

describe("the docs", () => {
  let site: Site;
  beforeAll(async () => {
    site = await build({}, { docs: true });
  });

  test("build without errors or warnings", () => {
    expect(site.log).not.toMatch(/\bwarn/);
    expect(site.ok, site.log).toBe(true);
  });

  test("have the docs layout", () => {
    const html = site.read("reference/config/index.html")!;
    expect(html).toContain("<title>Site Config | DouzePress</title>");
    expect(html).toContain('<div class="VPDoc has-sidebar has-aside">');
    expect(html).toContain('href="#titletemplate"');
    expect(html).toContain(
      'href="https://github.com/FoundatioFx/lume-press/edit/main/_content/reference/config.md"',
    );
  });

  test("have mirrors in Markdown, without the output of the HTML shortcodes", () => {
    const markdown = site.read("writing/markdown.md")!;
    const outside = markdown.replace(/^(`{3,})[\s\S]*?^\1$/gm, "");
    expect(markdown).not.toContain("\u001d");
    expect(markdown).not.toContain("\u001e");
    expect(outside).not.toMatch(/<(div|pre|details|span)|{%/);
    expect(markdown).toContain('```cs title="Greeting.cs"\npublic sealed');
    expect(site.read("llms-full.txt")).toContain(markdown.trim());
  });

  test("have mirrors whose links lead to the other mirrors", () => {
    const links = [
      ...site
        .read("llms-full.txt")!
        .replace(/^(`{3,})[\s\S]*?^\1$/gm, "")
        .matchAll(/(?<!`)\[[^\]]+\]\(([^)]+)\)/g),
    ].map(([, link]) => link);
    expect(links).toContain(
      "https://theme.foundatio.dev/reference/navigation.md#sidebar",
    );
    for (const link of links.filter((link) => !/^(https?:|#)/.test(link))) {
      expect(site.read(link.slice(1)), link).toBeDefined();
    }
  });

  test("are listed in llms.txt in the order of the sidebar", () => {
    const links = [
      ...site
        .read("llms.txt")!
        .matchAll(/^- \[.+?\]\(https:\/\/.*?\/(.+?)\)/gm),
    ].map(([, path]) => path);
    expect(links).toEqual([
      "introduction/what-is-douzepress.md",
      "introduction/getting-started.md",
      "introduction/coming-from-vitepress.md",
      "writing/markdown.md",
      "writing/frontmatter.md",
      "writing/home-page.md",
      "reference/config.md",
      "reference/navigation.md",
      "reference/outputs.md",
      "reference/vitepress-parity.md",
    ]);
  });

  test("leave badges out of the outline", () => {
    const html = site.read("writing/frontmatter/index.html")!;
    expect(html).toContain('href="#permalink" title="permalink"');
  });
});

describe("pages", () => {
  let site: Site;
  const html = (name: string) => site.read(`${name}/index.html`)!;
  beforeAll(async () => {
    site = await build({
      "_data/sidebar.yml": `
- label: One
  items: [/a/, /b/]
- label: Two
  collapsed: true
  items:
    - { label: Renamed, link: /c/, badge: new }
- label: Three
  collapsed: true
  items: [/bare/]
`,
      "_data/topnav.yml": `
- { label: First, link: /a/, sections: [One] }
- { label: Second, link: /c/, sections: [Two] }
- { label: Away, link: "https://example.com/" }
`,
      "_data/redirects.yml": "/old/: https://example.com/new",
      "_content/index.md": page("layout: home\nhero: { name: Hi }"),
      "_content/a.md": page(
        "aliases: [/before/]",
        "# Page\n\n## Two\n\n### Three\n\n#### Four",
      ),
      "_content/b.md": page(
        "outline: [3, 4]\nprev: false\nnext: Onward\ntitleTemplate: ':title!'",
        "## Two\n\n### Three\n\n#### Four\n\n##### Five",
      ),
      "_content/c.md": page(
        "outline: false\nnext: { text: Out, link: 'https://example.com/' }\ntitleTemplate: false\neditLink: false\nlastUpdated: false",
        "## Two",
      ),
      "_content/bare.md": page(
        "layout: ''\nsearch: false\nsitemap: false",
        "Bare",
      ),
      "_content/own/own.yml": "sidebar: [{ label: Own, items: [/own/] }]",
      "_content/own/index.md": page("", "Own"),
      "_content/alone.md": page("sidebar: false\naside: false", "Alone"),
      "_content/markdown.md": page(
        "",
        `
[out](https://example.com) and [in](a.md#two)

| a |
|---|
| b |

[[toc]]

::: warning
Careful
:::

> [!IMPORTANT]
> Read this

{% details "With \`code\`", open: true %}
**Body**
{% enddetails %}

{% badge "beta", type: "warning" %}

\`\`\`mermaid
flowchart LR
  A --> B
\`\`\`
`,
      ),
      "_content/code.md": page(
        "",
        `
\`\`\`js {1} ins={2} focus={2-3} error={4} showLineNumbers startLineNumber=7
a

c
d
\`\`\`

\`\`\`json title="package.json"
{}
\`\`\`

::: code-group
\`\`\`sh
one
\`\`\`
\`\`\`sh title="Two"
two
\`\`\`
<<< @/_snippets/snippet.js#snippet[Three]
:::
`,
      ),
    });
    expect(site.ok, site.log).toBe(true);
  });

  const outline = (name: string) => {
    const [, nav] = /<ul class="VPDocOutlineItem root">([\s\S]*?)<\/nav>/.exec(
      html(name),
    ) ?? [undefined, ""];
    return [...nav.matchAll(/title="(\w+)"/g)].map(([, title]) => title);
  };
  const pager = (name: string) =>
    [
      ...html(name).matchAll(
        /pager-link (prev|next)" href="([^"]+)".*?class="title"><bdi>(.*?)</g,
      ),
    ].map(([, kind, link, text]) => `${kind} ${link} ${text}`);

  test("outline follows front matter, then the site", () => {
    expect(outline("a")).toEqual(["Two"]);
    expect(outline("b")).toEqual(["Three", "Four"]);
    expect(html("c")).not.toContain("VPDocAsideOutline");
  });

  test("prev and next follow the sidebar across groups, then front matter", () => {
    expect(pager("a")).toEqual(["next /b/ Page"]);
    expect(pager("b")).toEqual(["next /c/ Onward"]);
    expect(pager("c")).toEqual([
      "prev /b/ Page",
      "next https://example.com/ Out",
    ]);
  });

  test("titles follow titleTemplate", () => {
    expect(html("a")).toContain("<title>Page | DouzePress</title>");
    expect(html("b")).toContain("<title>Page!</title>");
    expect(html("c")).toContain("<title>Page</title>");
  });

  test("the doc footer can be hidden", () => {
    expect(html("a")).toContain("VPLastUpdated");
    expect(html("a")).toContain("edit-link-button");
    expect(html("c")).not.toContain("VPLastUpdated");
    expect(html("c")).not.toContain("edit-link-button");
  });

  test("the sidebar marks the page and opens its group", () => {
    const sidebar = html("c");
    expect(sidebar).toContain("VPSidebarItem level-0 collapsible has-active");
    expect(sidebar).toContain("VPSidebarItem level-0 collapsible collapsed");
    expect(sidebar).toMatch(
      /is-active has-active">[\s\S]*?Renamed <span class="VPBadge tip" dir="auto">new</,
    );
    expect(html("own")).toContain(">Own</bdi>");
    expect(html("own")).not.toContain(">One</bdi>");
    expect(html("alone")).not.toMatch(/VPSidebar|has-sidebar|has-aside/);
  });

  test("the nav bar marks the section of the page", () => {
    const active = (name: string) =>
      /VPNavBarMenuLink active" href="([^"]+)"/.exec(html(name))?.[1];
    expect(active("a")).toBe("/a/");
    expect(active("b")).toBe("/a/");
    expect(active("c")).toBe("/c/");
    expect(html("a")).toContain(
      'href="https://example.com/" target="_blank" rel="noreferrer"',
    );
  });

  test("an empty layout writes the page alone", () => {
    expect(html("bare").trim()).toBe("<p>Bare</p>");
  });

  test("Markdown renders with VitePress's markup", () => {
    const markdown = html("markdown");
    expect(markdown).toContain(
      '<a target="_blank" rel="noreferrer" href="https://example.com">out</a>',
    );
    expect(markdown).toContain('<a href="/a/#two">in</a>');
    expect(markdown).toContain('<table tabindex="0">');
    expect(markdown).toContain('class="table-of-contents"');
    expect(markdown).toContain("custom-block custom-block--warning");
    expect(markdown).toContain(">IMPORTANT</p>");
    expect(markdown).toContain(
      '<details class="custom-block custom-block--details" open><summary>With <code>code</code></summary>\n<p><strong>Body</strong></p>',
    );
    expect(markdown).toContain(
      '<span class="VPBadge warning" dir="auto">beta</span>',
    );
    expect(markdown).toMatch(/<figure class="diagram">[\s\S]*?<svg/);
  });

  test("code blocks mark lines, and keep each on its own line", () => {
    const [, code] = /<code>([\s\S]*?)<\/code>/.exec(html("code"))!;
    expect(
      code.split("\n").map((line) => /^<span class="(.*?)">/.exec(line)?.[1]),
    ).toEqual([
      "line highlighted",
      "line diff add has-focus",
      "line has-focus",
      "line highlighted error",
    ]);
    expect(html("code")).toContain('<span class="line-number">10</span>');
  });

  test("titles are tabs, alone and in code groups", () => {
    const labels = (pattern: RegExp) =>
      [...html("code").matchAll(pattern)].map(([, name]) => name);
    expect(labels(/<label data-title="(.*?)"/g)).toEqual(["package.json"]);
    expect(labels(/<div class="douze-tabs__label">(.*?)</g)).toEqual([
      "sh",
      "Two",
      "Three",
    ]);
    expect(html("code").match(/class="language-\w+ active"/g)).toHaveLength(1);
  });

  test("the sitemap and search leave pages out", () => {
    const sitemap = site.read("sitemap.xml")!;
    expect(sitemap).toContain("<loc>https://theme.foundatio.dev/a/</loc>");
    expect(sitemap).not.toMatch(/bare|404|old|before|\.html/);
    const { documents } = JSON.parse(
      site.read("assets/search/index.json")!,
    ) as {
      documents: { url: string }[];
    };
    const urls = documents.map(({ url }) => url);
    expect(urls).toContain("/a/#two");
    expect(urls.filter((url) => /bare|404|old|before/.test(url))).toEqual([]);
  });

  test("redirects cover redirects.yml and .html URLs", () => {
    expect(site.read("old/index.html")).toContain(
      'url=https://example.com/new"',
    );
    expect(site.read("a.html")).toContain('url=/a/"');
    expect(site.read("before/index.html")).toContain('url=../a/"');
  });
});

test("the links of mirrors lead to HTML when a page has no mirror", async () => {
  const site = await build({
    "_content/index.md": page("layout: home\nhero: { name: Hi }"),
    "_content/a.md": page(
      "",
      "[b](b.md#two) [c](more/c.md) [folder](more/index.md) [home](index.md) `[b](b.md)`",
    ),
    "_content/b.md": page("", "## Two"),
    "_content/more/more.yml": "layout: page",
    "_content/more/c.md": page("", "C"),
    "_content/more/index.md": page("layout: doc", "More"),
    "_data/sidebar.yml": "[/a/, /b/, /more/]",
  });
  expect(site.ok, site.log).toBe(true);
  const url = "https://theme.foundatio.dev";
  expect(site.read("a.md")!.trim()).toBe(
    `[b](${url}/b.md#two) [c](${url}/more/c/) [folder](${url}/more.md) [home](${url}/) \`[b](b.md)\``,
  );
  expect(site.read("b.md")).toBeDefined();
  expect(site.read("more.md")).toBeDefined();
  expect(site.read("more/c.md")).toBeUndefined();
});

describe("the sidebar of the folders", () => {
  const pages = {
    "_content/index.md": page("layout: home\nnav: { hidden: true }"),
    "_content/changes.md": "---\ntitle: Changes\n---\n",
    "_content/basics/basics.yml": "nav: { label: The Basics, order: 1 }",
    "_content/basics/a.md":
      "---\ntitle: Last\nnav: { order: 2, badge: new }\n---\n",
    "_content/basics/b.md": "---\ntitle: First\nnav: { order: 1 }\n---\n",
    "_content/extra/extra.yml": "nav: { collapsed: true }",
    "_content/extra/index.md": "---\ntitle: Extra\n---\n",
    "_content/extra/c.md": "---\ntitle: More\n---\n",
    "_data/topnav.yml":
      "[{ label: Basics, link: /basics/b/, sections: [The Basics] }]",
  };
  const labels = (html: string) => {
    const [sidebar] = /<aside class="VPSidebar">[\s\S]*?<\/aside>/.exec(html)!;
    return [...sidebar.matchAll(/level-(\d)[\s\S]*?<bdi>(.*?)</g)].map(
      ([, level, label]) => `${level} ${label.trim()}`,
    );
  };

  test("has a group per folder, described by front matter", async () => {
    const site = await build(pages);
    expect(site.ok, site.log).toBe(true);
    const html = site.read("basics/a/index.html")!;
    expect(labels(html)).toEqual([
      "0 The Basics",
      "1 First",
      "1 Last",
      "0 Changes",
      "0 Extra",
      "1 More",
    ]);
    expect(html).toContain('Last <span class="VPBadge tip" dir="auto">new<');
    expect(html).toContain("VPSidebarItem level-0 collapsible collapsed");
    expect(html).toMatch(/VPNavBarMenuLink active" href="\/basics\/b\/"/);
    expect(html).toMatch(/pager-link next" href="\/changes\/"/);
    expect(site.read("changes/index.html")).toMatch(
      /pager-link next" href="\/extra\/"/,
    );
    expect(site.read("extra/index.html")).toMatch(
      /pager-link next" href="\/extra\/c\/"/,
    );
    expect(site.read("llms.txt")).toMatch(
      /## The Basics\n\n- \[First\][^\n]*\n- \[Last\][^\n]*\n[\s\S]*\[Changes\][\s\S]*## Extra\n\n- \[Extra\][^\n]*\n- \[More\]/,
    );
  });

  test("can be part of a written one", async () => {
    const site = await build({
      ...pages,
      "_data/sidebar.yml": `
- label: Start here
  items:
    - /changes/
    - { label: Examples, link: "https://example.com/examples" }
- { label: Learn, folder: /basics/ }
`,
      "_content/extra/extra.yml":
        "sidebar: [{ label: Reference, folder: /extra/ }]",
    });
    expect(site.ok, site.log).toBe(true);
    expect(labels(site.read("changes/index.html")!)).toEqual([
      "0 Start here",
      "1 Changes",
      "1 Examples",
      "0 Learn",
      "1 First",
      "1 Last",
    ]);
    expect(labels(site.read("extra/c/index.html")!)).toContain("0 Reference");
    expect(labels(site.read("extra/c/index.html")!)).toContain("1 More");
  });
});

describe("switches", () => {
  test("leave out what they turn off", async () => {
    const site = await build(
      { "_content/a.md": page("", "# Page"), "_data/sidebar.yml": "[/a/]" },
      {
        args: ["search=false", "llms=false", "html-urls=false"].flatMap(
          (value) => ["--var", value],
        ),
      },
    );
    expect(site.ok, site.log).toBe(true);
    expect(site.read("a/index.html")).not.toContain("VPNavBarSearch");
    for (const path of [
      "assets/search/index.json",
      "llms.txt",
      "llms-full.txt",
      "a.md",
      "a.html",
    ]) {
      expect(site.read(path), path).toBeUndefined();
    }
  });
});

describe("a site under a path", () => {
  test("only needs the path in site.url, as the docs describe", async () => {
    const config = readFileSync(
      new URL("../douze.yml", import.meta.url),
      "utf8",
    );
    const site = await build({
      "douze.yml": config.replace(
        /url: https.*/,
        "url: https://org.github.io/my-project",
      ),
      "_content/index.md": page(
        "layout: home\nhero: { name: Hi, image: /icons/logo.svg, actions: [{ text: Go, link: /docs/a/ }] }",
        "[a](docs/a.md)",
      ),
      "_content/icons/logo.svg": "<svg/>",
      "_content/docs/a.md": page("description: About"),
      "_data/redirects.yml": "/old/: /docs/a/",
    });
    expect(site.ok, site.log).toBe(true);
    const home = site.read("index.html")!;
    expect(home).toContain('<a href="/my-project/docs/a/">a</a>');
    expect(home).toContain('src="/my-project/icons/logo.svg"');
    expect(home).toContain('base:"/my-project/"');
    const urls = [...home.matchAll(/(?:href|src)="(\/[^"]*)"/g)];
    expect(urls.filter(([, url]) => !url.startsWith("/my-project/"))).toEqual(
      [],
    );
    expect(home).not.toContain("/my-project/my-project/");
    expect(site.read("404.html")).toContain('href="/my-project/"');
    expect(site.read("docs/a/index.html")).toContain(
      'rel="canonical" href="https://org.github.io/my-project/docs/a/"',
    );
    expect(site.read("docs/a.html")).toContain('url=/my-project/docs/a/"');
    expect(site.read("old/index.html")).toContain('url=../docs/a/"');
    expect(site.read("sitemap.xml")).toContain(
      "<loc>https://org.github.io/my-project/docs/a/</loc>",
    );
    expect(site.read("llms.txt")).toContain(
      "(https://org.github.io/my-project/docs/a.md): About",
    );
  });
});

describe("mistakes fail the build", () => {
  test.each([
    ["a missing page", "[x](/nowhere/)", "broken link '/nowhere/'"],
    ["a missing anchor", "[x](#nowhere)", "missing anchor '#nowhere'"],
    ["a missing snippet", "<<< @/no.js", "'@/no.js' does not exist"],
    [
      "a missing region",
      "<<< @/_snippets/snippet.js#no",
      "'@/_snippets/snippet.js' has no region 'no'",
    ],
    [
      "a snippet from outside",
      "<<< ../../code.js",
      "outside the folder of 'site.code'",
    ],
    ["a mistake in Markdown", "##Title", "heading-space"],
    ["a sample that doesn't parse", "```json\n{\n```", "check-code"],
  ])("%s", async (_, body, message) => {
    const site = await build({
      "_content/a.md": page("", body),
      "_data/sidebar.yml": "[/a/]",
    });
    expect(site.ok).toBe(false);
    expect(site.log).toContain(message);
  });
});
