/**
 * Regenerates `_content/assets/vitepress.css` from the installed `vitepress` package.
 *
 * VitePress styles its default theme with global stylesheets plus scoped
 * `<style>` blocks inside each Vue component. This theme renders the same
 * markup without Vue, so scoped rules are rewritten the way Vue's compiler
 * does it, using the component's root class instead of a `data-v-…`
 * attribute: `.title` in VPNavBarTitle becomes
 * `.title:is(.VPNavBarTitle, .VPNavBarTitle *)`. That matches the component's
 * elements and keeps Vue's specificity, so the cascade resolves the same way.
 *
 * It also renames the custom block classes and the highlighting variables to
 * Douze's, copies VitePress's Inter font subsets to `_content/assets/fonts/`, and writes
 * the code themes in `_themes/`: Shiki's, with VitePress's color replacements.
 *
 * Run with `vp run sync:vitepress` after bumping the `vitepress` dev dependency.
 */
import {
  cpSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative } from "node:path";
import postcss, { type AtRule, type Rule } from "postcss";

const require = createRequire(import.meta.url);
const packageDir = dirname(require.resolve("vitepress/package.json"));
const { version } = JSON.parse(
  readFileSync(join(packageDir, "package.json"), "utf8"),
) as { version: string };
const themeDir = join(packageDir, "dist/client/theme-default");
const outputPath = new URL("../_content/assets/vitepress.css", import.meta.url);

/** Stylesheets for features this theme doesn't have. */
const excludedStyles = new Set(["styles/components/vp-sponsor.css"]);

/** Components this theme never renders. */
const excludedComponents = new Set([
  "VPAlgoliaSearchBox",
  "VPCarbonAds",
  "VPDocAsideCarbonAds",
  "VPDocAsideSponsors",
  "VPHomeSponsors",
  "VPNavBarAskAiButton",
  "VPNavTranslations",
  "VPSponsors",
  "VPSponsorsGrid",
  "VPTeamMembers",
  "VPTeamMembersItem",
  "VPTeamPage",
  "VPTeamPageSection",
  "VPTeamPageTitle",
]);

/** Components whose root element class differs from the component name. */
const rootClassOverrides: Record<string, string> = {
  VPDocFooterLastUpdated: "VPLastUpdated",
  VPSidebarGroup: "group",
};

/**
 * Walks the theme entry the way Vite orders CSS: each module's imports first
 * (depth-first), then the module itself. Lazily imported components come last.
 */
function themeStyles(): string[] {
  const entry = join(themeDir, "index.js");
  const visited = new Set<string>();
  const sections: string[] = [];

  const visit = (file: string) => {
    if (visited.has(file) || excludedComponents.has(basename(file, ".vue"))) {
      return;
    }
    visited.add(file);
    const source = readFileSync(file, "utf8");
    for (const [, specifier] of source.matchAll(
      /^\s*import\s+(?:[^"']+\s+from\s+)?["'](\.{1,2}\/[^"']+\.(?:vue|css|js))["']/gm,
    )) {
      visit(join(dirname(file), specifier));
    }
    sections.push(...styleSections(file, source));
  };

  visit(entry);
  for (const [, specifier] of readFileSync(entry, "utf8").matchAll(
    /import\(["'](\.{1,2}\/[^"']+\.vue)["']\)/g,
  )) {
    visit(join(dirname(entry), specifier));
  }
  for (const file of readdirSync(join(themeDir, "components")).sort()) {
    if (file.endsWith(".vue")) {
      visit(join(themeDir, "components", file));
    }
  }
  return sections;
}

function styleSections(file: string, source: string): string[] {
  const label = relative(themeDir, file);
  if (file.endsWith(".js") || excludedStyles.has(label)) {
    return [];
  }
  if (label === "styles/fonts.css") {
    return [`/* ${label} */\n${fontStyles(source)}`];
  }
  if (file.endsWith(".css")) {
    return [`/* ${label} */\n${source.trim()}`];
  }

  const name = basename(file, ".vue");
  const scope = componentScope(name, source);
  return [...source.matchAll(/<style( scoped)?>([\s\S]*?)<\/style>/g)].map(
    ([, scoped, css]) =>
      `/* ${label} */\n${scoped ? scopeCss(css, scope) : css.trim()}`,
  );
}

const rootClass = (component: string) =>
  rootClassOverrides[component] ?? component;

/**
 * The selector suffix standing in for Vue's scope attribute: the component's
 * root and everything under it, minus the subtrees of child components that
 * render their own template. Children given default-slot content from this
 * component (like a `VPLink` wrapping text) stay in scope, as in Vue. The
 * boundary sits in `:where()` so it adds no specificity.
 */
function componentScope(name: string, source: string): string {
  const root = rootClass(name);
  const template =
    /<template>([\s\S]*)<\/template>\s*(?:<script|<style|$)/.exec(
      source,
    )?.[1] ?? "";
  const boundaries = new Set<string>();
  for (const [tag, child, , content] of template.matchAll(
    /<((?:VP[A-Za-z]+|NotFound))\b(?:[^>"']|"[^"]*"|'[^']*')*?(\/>|>([\s\S]*?)<\/\1>)/g,
  )) {
    const ownTemplate =
      tag.endsWith("/>") ||
      !content.replace(/<template\s+#[\s\S]*?<\/template>/g, "").trim();
    if (ownTemplate && child !== name && !excludedComponents.has(child)) {
      boundaries.add(`.${rootClass(child)} *`);
    }
  }

  const scope = `:is(.${root}, .${root} *)`;
  return boundaries.size
    ? `${scope}:not(:where(${[...boundaries].sort().join(", ")}))`
    : scope;
}

/**
 * VitePress's bundled Inter subsets. Production builds drop the Google Fonts
 * block between the webfont markers, so it's dropped here too.
 */
function fontStyles(source: string): string {
  return source
    .replace(
      /\/\* webfont-marker-begin \*\/[\s\S]*?\/\* webfont-marker-end \*\/\s*/,
      "",
    )
    .replaceAll("../fonts/", "fonts/")
    .trim();
}

function copyFonts() {
  const target = new URL("../_content/assets/fonts/", import.meta.url);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(themeDir, "fonts"), target, { recursive: true });
}

/** The colors VitePress replaces in Shiki's GitHub themes, for contrast. */
const colorReplacements: Record<string, Record<string, string>> = {
  "github-light": {
    "#959da5": "#6c676f",
    "#28a745": "#0e790b",
    "#b08800": "#846312",
    "#e36209": "#c13617",
    "#3192aa": "#05728b",
    "#d73a49": "#c62739",
    "#22863a": "#11782a",
    "#6a737d": "#62687b",
    "#1b7c83": "#06747a",
    "#0366d6": "#0663d0",
    "#cb2431": "#c82430",
  },
  "github-dark": {
    "#586069": "#5b93a3",
    "#6a737d": "#818e99",
    "#ea4a5a": "#ef5564",
    "#2188ff": "#268bf9",
  },
};

/** Writes Shiki's GitHub themes as VitePress shows them, for Douze's highlight step. */
async function writeCodeThemes() {
  for (const [name, colors] of Object.entries(colorReplacements)) {
    const { default: theme } = (await import(`@shikijs/themes/${name}`)) as {
      default: unknown;
    };
    const json = JSON.stringify(theme, null, 2).replace(
      /#[0-9a-f]{6}\b/gi,
      (color) => colors[color.toLowerCase()] ?? color,
    );
    writeFileSync(
      new URL(`../_themes/${name}.json`, import.meta.url),
      `${json}\n`,
    );
  }
}

/** Douze's highlight step writes a token's light color as `--0` and its dark one as `--1`, where Shiki has `--shiki-light` and `--shiki-dark`. */
const douzeTokens = (css: string) =>
  css.replace(
    /--shiki-(light|dark)(-font-weight|-text-decoration)?\b(?!-)/g,
    (_, scheme: string, property = "") =>
      `--${scheme === "light" ? 0 : 1}${{ "-font-weight": "fw", "-text-decoration": "td" }[property as string] ?? ""}`,
  );

/** Douze writes `custom-block custom-block--tip` and `custom-block__title` where VitePress writes `tip custom-block` and `custom-block-title`. */
const douzeAsides = (css: string) =>
  css
    .replaceAll(
      /\.custom-block\.(info|note|tip|important|warning|caution|danger|details)\b/g,
      ".custom-block.custom-block--$1",
    )
    .replaceAll(".custom-block-title", ".custom-block__title");

function scopeCss(css: string, scope: string): string {
  const root = postcss.parse(css);
  root.walkRules((rule: Rule) => {
    const parent = rule.parent as AtRule | undefined;
    if (parent?.type === "atrule" && parent.name.endsWith("keyframes")) {
      return;
    }
    rule.selectors = rule.selectors.map((selector) =>
      scopeSelector(selector, scope),
    );
  });
  return root.toString().trim();
}

/**
 * Adds `scope` where Vue adds its scope attribute: on the compound before
 * `:deep(…)`, otherwise on the last compound, ahead of any pseudo-element.
 */
function scopeSelector(selector: string, scope: string): string {
  const deep = /:deep\(((?:[^()]|\([^()]*\))*)\)/.exec(selector);
  if (deep) {
    // Like Vue: `.a > :deep(b)` becomes `.a[scope] > b`.
    const [, compound, combinator] = /^(.*?)\s*([>+~]?)\s*$/.exec(
      selector.slice(0, deep.index),
    )!;
    return `${compound}${scope} ${combinator ? `${combinator} ` : ""}${deep[1]}${selector.slice(deep.index + deep[0].length)}`;
  }

  const pseudoElement = selector.search(/::[\w-]+(\([^)]*\))?$/);
  return pseudoElement === -1
    ? `${selector}${scope}`
    : `${selector.slice(0, pseudoElement)}${scope}${selector.slice(pseudoElement)}`;
}

const sections = themeStyles();

copyFonts();
await writeCodeThemes();
writeFileSync(
  outputPath,
  `/*
 * Generated by scripts/sync-vitepress.ts from vitepress@${version}. Do not edit.
 * VitePress is MIT licensed: Copyright (c) 2019-present Evan You & VitePress contributors.
 */

${douzeTokens(douzeAsides(sections.join("\n\n")))}
`,
);

console.log(`Wrote ${outputPath.pathname} from vitepress@${version}`);
