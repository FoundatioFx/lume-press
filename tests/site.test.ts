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
    const html = site.read("guide/config/index.html")!;
    expect(html).toContain("<title>Site Config | DouzePress</title>");
    expect(html).toContain('<div class="VPDoc has-sidebar has-aside">');
    expect(html).toContain('href="#titletemplate"');
    expect(html).toContain(
      'href="https://github.com/FoundatioFx/lume-press/edit/main/_content/guide/config.md"',
    );
  });

  test("have mirrors in Markdown, without the output of the HTML shortcodes", () => {
    const markdown = site.read("guide/markdown.md")!;
    const outside = markdown.replace(/^(`{3,})[\s\S]*?^\1$/gm, "");
    expect(markdown).not.toContain("\u001d");
    expect(markdown).not.toContain("\u001e");
    expect(markdown).not.toContain("&NewLine;");
    expect(outside).not.toMatch(/<(div|pre|details|span)|{%/);
    expect(markdown).toContain('```cs title="Greeting.cs"\npublic sealed');
    expect(site.read("llms-full.txt")).toContain(markdown.trim());
  });

  test("are listed in llms.txt in the order of the sidebar", () => {
    const links = [
      ...site.read("llms.txt")!.matchAll(/^- \[(.+?)\]\(.*?\/guide\/(.+?)\)/gm),
    ].map(([, , path]) => path);
    expect(links).toHaveLength(10);
    expect(links.slice(0, 2)).toEqual([
      "what-is-douzepress.md",
      "getting-started.md",
    ]);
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
      "_data/nav.yml": `
- { label: First, link: /a/, sections: [One] }
- { label: Second, link: /c/, sections: [Two] }
- { label: Away, link: "https://example.com/" }
`,
      "_data/redirects.yml": "/old/: https://example.com/new",
      "_content/index.md": page("layout: home\nhero: { name: Hi }"),
      "_content/a.md": page("", "# Page\n\n## Two\n\n### Three\n\n#### Four"),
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

{% code_group %}
\`\`\`sh
one
\`\`\`
\`\`\`sh title="Two"
two
\`\`\`
{% snippet "snippet.js", region: "snippet", meta: 'title="Three"' %}
{% endcode_group %}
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
    const tabs = html("code")
      .split('<div class="tabs">')
      .slice(1)
      .map((group) =>
        [...group.matchAll(/<label data-title="(.*?)"/g)].map(
          ([, name]) => name,
        ),
      );
    expect(tabs).toEqual([["package.json"], ["sh", "Two", "Three"]]);
    expect(html("code").match(/class="language-\w+ active"/g)).toHaveLength(2);
  });

  test("the sitemap and search leave pages out", () => {
    const sitemap = site.read("sitemap.xml")!;
    expect(sitemap).toContain("<loc>https://theme.foundatio.dev/a/</loc>");
    expect(sitemap).not.toMatch(/bare|404|old/);
    const { documents } = JSON.parse(
      site.read("assets/search/index.json")!,
    ) as {
      documents: { url: string }[];
    };
    const urls = documents.map(({ url }) => url);
    expect(urls).toContain("/a/#two");
    expect(urls.filter((url) => /bare|404|old/.test(url))).toEqual([]);
  });

  test("redirects cover redirects.yml and .html URLs", () => {
    expect(site.read("old/index.html")).toContain(
      'url=https://example.com/new"',
    );
    expect(site.read("a.html")).toContain('url=/a/"');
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
  test("is written whole into its folder, as the docs describe", async () => {
    const root = new URL("../", import.meta.url);
    const read = (path: string) => readFileSync(new URL(path, root), "utf8");
    const site = await build(
      {
        "_data/site.yml": read("_data/site.yml").replace(
          /^base: \/.*$/m,
          "base: /my-project/",
        ),
        "douze.yml": read("douze.yml")
          .replace("/assets/search/", "/my-project/assets/search/")
          .replace(/url: https.*/, "url: https://org.github.io"),
        "_content/my-project/index.md": page("", "[a](a.md)"),
        "_content/my-project/a.md": page("description: About"),
        "_data/sidebar.yml":
          "[{ label: Docs, items: [/my-project/, /my-project/a/] }]",
      },
      { base: "my-project/" },
    );
    expect(site.ok, site.log).toBe(true);
    expect(site.read("my-project/index.html")).toContain(
      '<a href="/my-project/a/">a</a>',
    );
    expect(site.read("my-project/404.html")).toContain('href="/my-project/"');
    expect(site.read("my-project/assets/search/index.json")).toContain(
      "/my-project/a/",
    );
    expect(site.read("my-project/robots.txt")).toContain(
      "https://org.github.io/my-project/sitemap.xml",
    );
    expect(site.read("my-project/llms.txt")).toContain(
      "(https://org.github.io/my-project/a.md): About",
    );
    expect(site.read("my-project/llms.txt")).toContain(
      "(https://org.github.io/my-project/)",
    );
  });
});

describe("mistakes fail the build", () => {
  test.each([
    ["a missing page", "[x](/nowhere/)", "broken link '/nowhere/'"],
    ["a missing anchor", "[x](#nowhere)", "missing anchor '#nowhere'"],
    ["a missing snippet", '{% snippet "no.js" %}', "no file _snippets/no.js"],
    [
      "a missing region",
      '{% snippet "snippet.js", region: "no" %}',
      "no region 'no' in snippet.js",
    ],
    [
      "a snippet that isn't text",
      '{% snippet "binary.cs" %}',
      "add .txt to the name of _snippets/binary.cs",
    ],
    ["a sample that doesn't parse", "```json\n{\n```", "check-code"],
  ])("%s", async (_, body, message) => {
    const site = await build({
      "_content/a.md": page("", body),
      "_data/sidebar.yml": "[/a/]",
      "_snippets/binary.cs": "class A;",
    });
    expect(site.ok).toBe(false);
    expect(site.log).toContain(message);
  });
});
