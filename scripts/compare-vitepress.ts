/**
 * Compares the Douze build of this site with the VitePress build in
 * `vitepress-reference/`: every page, at several widths, in light and dark
 * mode, by visible text and by pixels. Writes a report and diff images.
 *
 *   vp run compare:vitepress [--no-build] [--page /writing/markdown] [--out dir]
 *
 * Needs Chromium for Playwright: `vpx playwright install chromium`.
 */
import { execFile } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { once } from "node:events";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { availableParallelism, tmpdir } from "node:os";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { Worker } from "node:worker_threads";
import { chromium, type Page } from "playwright";
import type { Comparison, Difference } from "./compare-images.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const docsDir = join(root, "_content");
const douzeOut = join(root, "_site");
const vitepressDir = join(root, "vitepress-reference");
const vitepressOut = join(vitepressDir, ".vitepress", "dist");

const { values: args } = parseArgs({
  // `vp run compare:vitepress -- --flag` passes the `--` through.
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  options: {
    "no-build": { type: "boolean", default: false },
    page: { type: "string", multiple: true },
    out: {
      type: "string",
      default: join(process.env.TMPDIR ?? tmpdir(), "douzepress-compare"),
    },
  },
});

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 800, height: 1024 },
  { name: "phone", width: 390, height: 844 },
];
const schemes = ["light", "dark"] as const;
/** Visible text of each layout region, for a readable diff. */
const regions = [
  ".VPNav",
  ".VPSidebar",
  ".VPLocalNav",
  ".VPContent",
  ".VPFooter",
];

type Result = Difference & {
  page: string;
  view: string;
  text: string[];
  image?: string;
};

if (!args["no-build"]) {
  await Promise.all([
    run("Building DouzePress with Douze", process.env.DOUZE ?? "douze", []),
    run("Building the VitePress reference", process.execPath, [
      join(root, "node_modules", "vitepress", "bin", "vitepress.js"),
      "build",
      "vitepress-reference",
    ]),
  ]);
}

const pages = args.page?.length ? args.page : docsPages();
mkdirSync(args.out, { recursive: true });
rmSync(join(args.out, "images"), { recursive: true, force: true });
mkdirSync(join(args.out, "images"));

const [douzepress, vitepress] = await Promise.all([
  serve(douzeOut),
  serve(vitepressOut),
]);
const browser = await chromium.launch();
const views = pages.flatMap((page) =>
  viewports.flatMap((viewport) =>
    schemes.map((scheme) => ({ page, viewport, scheme })),
  ),
);
const results: Result[] = Array.from({ length: views.length });
try {
  // Views don't depend on each other, so several workers share the list.
  const pending = views.entries();
  await Promise.all(
    Array.from({ length: Math.ceil(availableParallelism() / 2) }, async () => {
      const worker = new Worker(new URL("compare-images.ts", import.meta.url));
      for (const [index, view] of pending) {
        results[index] = await comparePage(worker, view);
      }
      await worker.terminate();
    }),
  );
} finally {
  await browser.close();
  douzepress.close();
  vitepress.close();
}
for (const result of results) console.log(summary(result));

writeFileSync(join(args.out, "report.md"), report(results));
const differing = results.filter(
  (result) => result.text.length || result.sizes || (result.pixels ?? 0) > 0,
);
console.log(
  `\n${differing.length} of ${results.length} views differ. Report: ${join(args.out, "report.md")}`,
);

async function comparePage(
  worker: Worker,
  { page: path, viewport, scheme }: (typeof views)[number],
): Promise<Result> {
  const view = `${viewport.name}-${scheme}`;
  const capture = async (url: string) => {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      colorScheme: scheme,
    });
    try {
      const page = await context.newPage();
      await page.goto(url, { waitUntil: "networkidle" });
      await settle(page);
      return {
        image: await page.screenshot({ fullPage: true }),
        text: await page.evaluate((selectors) => {
          // Labels for screen readers, which the two sites mark up differently.
          document
            .querySelectorAll(".sr-only")
            .forEach((label) => label.remove());
          return selectors.flatMap((selector) => {
            const element = document.querySelector<HTMLElement>(selector);
            // `innerText` of an element that isn't rendered is all of its text.
            return element?.checkVisibility()
              ? [`# ${selector}`, ...element.innerText.split("\n")]
              : [];
          });
        }, regions),
      };
    } finally {
      await context.close();
    }
  };

  // DouzePress pages live at pretty URLs (`/writing/page/`), VitePress's at clean ones.
  const [expected, actual] = await Promise.all([
    capture(vitepress.url + path),
    capture(path === "/" ? douzepress.url : `${douzepress.url}${path}/`),
  ]);
  const image = `images/${slug(path)}-${view}`;
  worker.postMessage({
    expected: expected.image,
    actual: actual.image,
    path: join(args.out, image),
  } satisfies Comparison);
  const [difference] = (await once(worker, "message")) as [Difference];
  return {
    ...difference,
    page: path,
    view,
    text: textDiff(expected.text, actual.text),
    image: difference.pixels ? `${image}-diff.png` : undefined,
  };
}

/** Waits for web fonts and transitions, and hides what only Douze has. */
async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content:
      [
        "figure:is(.diagram, .chart)",
        ".douze-tabs:not(.douze-tabs--code)",
        ".vp-doc :is(dl, .math, p:has(> math, > [data-theme]))",
        '.vp-doc div[class*="language-"]:has(mark, ins, details, .wrap)',
      ].join() + " { display: none !important }",
  });
  await page.waitForTimeout(300);
}

/** Lines only one side has, marked `-` for VitePress and `+` for DouzePress. */
function textDiff(expected: string[], actual: string[]): string[] {
  const counts = new Map<string, number>();
  for (const line of expected) counts.set(line, (counts.get(line) ?? 0) + 1);
  for (const line of actual) counts.set(line, (counts.get(line) ?? 0) - 1);
  return [
    ...expected
      .filter((line) => (counts.get(line) ?? 0) > 0)
      .map((line) => `- ${line}`),
    ...actual
      .filter((line) => (counts.get(line) ?? 0) < 0)
      .map((line) => `+ ${line}`),
  ].filter((line, index, lines) => lines.indexOf(line) === index);
}

function summary(result: Result) {
  const pixels =
    result.sizes ??
    (result.pixels
      ? `${result.pixels} px (${result.percent!.toFixed(2)}%)`
      : "identical");
  const text = result.text.length
    ? `, ${result.text.length} text lines differ`
    : "";
  return `${result.page.padEnd(32)} ${result.view.padEnd(14)} ${pixels}${text}`;
}

function report(results: Result[]) {
  const sections = results
    .filter((result) => result.text.length || result.sizes || result.pixels)
    .map((result) =>
      [
        `## ${result.page} (${result.view})`,
        result.sizes
          ? `Page size differs: ${result.sizes}.`
          : `${result.pixels} pixels differ (${result.percent!.toFixed(2)}%).`,
        result.image ? `![diff](${result.image})` : "",
        result.text.length ? ["```diff", ...result.text, "```"].join("\n") : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    );
  return `# DouzePress vs VitePress\n\n${sections.length ? sections.join("\n\n") : "Every view matches."}\n`;
}

/** Every page in `_content/`, as a URL path. */
function docsPages(): string[] {
  return (readdirSync(docsDir, { recursive: true }) as string[])
    .map((file) => file.replaceAll("\\", "/"))
    .filter(
      (file) =>
        file.endsWith(".md") &&
        !file.split("/").some((part) => part.startsWith("_")),
    )
    .map(
      (file) =>
        `/${file.replace(/(?:^|\/)index\.md$/, "").replace(/\.md$/, "")}`,
    )
    .sort();
}

/** A static server for a built site, resolving clean URLs like both hosts do. */
function serve(dir: string): Promise<{ url: string; close: () => void }> {
  if (!existsSync(dir)) {
    throw new Error(
      `${relative(root, dir)} doesn't exist; build without --no-build first.`,
    );
  }
  const types: Record<string, string> = {
    ".css": "text/css",
    ".html": "text/html",
    ".js": "text/javascript",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".woff2": "font/woff2",
  };
  const server: Server = createServer((request, response) => {
    const path = decodeURIComponent(
      new URL(request.url ?? "/", "http://x").pathname,
    );
    const file = [path, `${path}.html`, join(path, "index.html")]
      .map((candidate) => join(dir, candidate))
      .find(
        (candidate) =>
          candidate.startsWith(dir) &&
          existsSync(candidate) &&
          statSync(candidate).isFile(),
      );
    response.writeHead(file ? 200 : 404, {
      "content-type":
        types[extname(file ?? ".html")] ?? "application/octet-stream",
    });
    const notFound = join(dir, "404.html");
    response.end(
      file
        ? readFileSync(file)
        : existsSync(notFound)
          ? readFileSync(notFound)
          : "Not found",
    );
  });
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () =>
      resolve({
        url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
        close: () => server.close(),
      }),
    ),
  );
}

async function run(label: string, command: string, commandArgs: string[]) {
  console.log(`${label}...`);
  try {
    await promisify(execFile)(command, commandArgs, { cwd: root });
  } catch (error) {
    const { stdout, stderr } = error as { stdout?: string; stderr?: string };
    throw new Error(
      `${label} failed:\n${stdout ?? ""}\n${stderr ?? String(error)}`,
    );
  }
}

function slug(path: string) {
  return path.replace(/^\/|\/$/g, "").replaceAll("/", "-") || "home";
}
