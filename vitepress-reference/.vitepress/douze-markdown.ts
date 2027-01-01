import { readFileSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

// Turns the fence options and shortcodes that the docs use, which are Douze's,
// into VitePress's Markdown syntax for the same thing, and leaves out what
// VitePress lacks: tabs, diagrams, charts, formulas (an optional dependency of
// it), definition lists, pictures for light and dark mode, and blocks with
// marked text or collapsed or wrapped lines. It covers what `_content` uses, not all of
// Douze.

const root = fileURLToPath(new URL("../../", import.meta.url));

/** A Vite plugin. */
export function douzeMarkdown() {
  return {
    name: "douze-markdown",
    enforce: "pre" as const,
    transform(code: string, id: string) {
      if (id.endsWith(".md")) {
        return toVitePress(code, dirname(id));
      }
    },
  };
}

function toVitePress(markdown: string, folder: string): string {
  const output: string[] = [];
  const lines = markdown.split("\n");
  let inGroup = false;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const fence = /^(`{3,})(\w*) ?(.*)$/.exec(line);
    if (fence) {
      const [, marks, language, meta] = fence;
      const end = lines.indexOf(marks, index + 1);
      if (
        !["mermaid", "chart"].includes(language) &&
        !/^(?:"|collapse=|wrap)/.test(meta)
      ) {
        output.push(
          ...codeBlock(lines.slice(index + 1, end), {
            marks,
            language,
            meta,
            inGroup,
          }),
        );
      }
      index = end;
      continue;
    }
    if (line.startsWith("::::tabs")) {
      index = lines.indexOf("::::", index + 1);
      continue;
    }
    if (line === "$$") {
      index = lines.indexOf("$$", index + 1);
      continue;
    }
    // Pictures, and paragraphs with a formula.
    if (/^{% image |\$[a-z].*\$/.test(line.replace(/`[^`]*`/g, ""))) {
      continue;
    }
    if (lines[index + 1]?.startsWith(": ")) {
      index++;
      continue;
    }
    const snippet = /^<<< @\/([^[]+)(\[.+\])?$/.exec(line);
    if (snippet) {
      const [, path, title = ""] = snippet;
      const code = joinedCode(path);
      if (code) {
        output.push(
          ...codeBlock(code, {
            marks: "```",
            language: extname(path.split(/[#+]/)[0]).slice(1),
            meta: title && `title="${title.slice(1, -1)}"`,
            inGroup,
          }),
        );
        continue;
      }
      // VitePress's `@/` is `_content`.
      const block = `<<< ${relative(folder, join(root, path))}${title}`;
      output.push(
        ...(title && !inGroup ? ["::: code-group", block, ":::"] : [block]),
      );
      continue;
    }
    const include = /^{% include_markdown "\.\/([^"]+)" %}$/.exec(line);
    if (include) {
      output.push(
        readFileSync(join(folder, include[1]), "utf8").replace(
          /^---\n[\s\S]*?\n---\n/,
          "",
        ),
      );
      continue;
    }
    if (line.startsWith("::: code-group") || (inGroup && line === ":::")) {
      inGroup = !inGroup;
      // VitePress's groups have no name.
      output.push(inGroup ? "::: code-group\n" : "\n:::");
      continue;
    }
    output.push(
      line
        // Tags shown as text.
        .replace(/`([^`]+)`/g, (code, text: string) =>
          /{% raw %}|^<!--/.test(text)
            ? `<code>${escapeHtml(text.replace(/{% (?:end)?raw %}/g, ""))}</code>`
            : code,
        )
        .replace(
          /^{% details "([^"]+)"(, open: true)? %}$/,
          (_, title: string, open?: string) =>
            `::: details ${title}${open ? " {open}" : ""}`,
        )
        .replace(/^{% enddetails %}$/, ":::")
        .replace(
          /{% badge "([^"]+)"(?:, type: "(\w+)")? %}/g,
          (_, text: string, type = "tip") =>
            `<Badge type="${type}" text="${text}" />`,
        ),
    );
  }
  return output.join("\n");
}

/**
 * The code of an import that VitePress lacks: `begin-snippet` comments, and
 * regions or files joined with `+`.
 */
function joinedCode(path: string): string[] | undefined {
  let file = "";
  let joined = path.includes("+");
  const parts = `@/${path}`.split("+").map((part) => {
    const [name, region] = part.startsWith("@/")
      ? part.slice(2).split("#")
      : [file, part];
    file = name;
    const source = readFileSync(join(root, file), "utf8").trimEnd();
    if (!region) return source;
    const snippet = new RegExp(
      `// begin-snippet: ${region}\\n([\\s\\S]*?)\\n// end-snippet`,
    ).exec(source);
    joined ||= snippet !== null;
    return snippet?.[1] ?? "";
  });
  return joined ? parts.join("\n\n").split("\n") : undefined;
}

/** As entities, so that neither this plugin nor VitePress finds markup in it. */
function escapeHtml(text: string): string {
  return text.replace(/[<>&{}@"]/g, (char) => `&#${char.charCodeAt(0)};`);
}

type Block = {
  marks: string;
  language: string;
  meta: string;
  inGroup: boolean;
};

function codeBlock(
  code: string[],
  { marks, language, meta, inGroup }: Block,
): string[] {
  const option = (name: string) =>
    new RegExp(`(?:^| )${name}={?"?([^"}]+)`).exec(meta)?.[1];
  const lines = [...code];
  for (const [name, notation] of [
    ["ins", "++"],
    ["del", "--"],
    ["focus", "focus"],
    ["error", "error"],
    ["warning", "warning"],
  ]) {
    const line = Number(option(name));
    if (line) {
      lines[line - 1] += ` // [!code ${notation}]`;
    }
  }
  const title = option("title");
  const start = option("startLineNumber");
  const numbers = meta.includes("showLineNumbers")
    ? `:line-numbers${start ? `=${start}` : ""}`
    : "";
  const highlighted = /(?:^| ){([\d,-]+)}/.exec(meta)?.[1];
  const block = [
    `${marks}${language}${numbers}${highlighted ? `{${highlighted}}` : ""}${title ? ` [${title}]` : ""}`,
    ...lines,
    marks,
  ];
  // DouzePress shows a block's title as a code group with one tab.
  return title && !inGroup ? ["::: code-group", ...block, ":::"] : block;
}
