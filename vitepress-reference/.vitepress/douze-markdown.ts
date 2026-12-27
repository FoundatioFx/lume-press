import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

// Turns the fence options and shortcodes that the docs use, which are Douze's,
// into VitePress's Markdown syntax for the same thing, and leaves out tabs and
// diagrams, which VitePress lacks. It covers what `_content` uses, not all of
// Douze.

const root = new URL("../../", import.meta.url);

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
      if (language !== "mermaid") {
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
    const snippet = /^{% snippet "([^"]+)"(.*) %}$/.exec(line);
    if (snippet) {
      const [, file, options] = snippet;
      output.push(
        ...codeBlock(snippetLines(file, /region: "(\w+)"/.exec(options)?.[1]), {
          marks: "```",
          language: file.split(".").at(-1)!,
          meta: /meta: '([^']+)'/.exec(options)?.[1] ?? "",
          inGroup,
        }),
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
    if (/^{% (end)?code_group %}$/.test(line)) {
      inGroup = !line.includes("end");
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

function snippetLines(file: string, region?: string): string[] {
  const lines = read(`_snippets/${file}`).trimEnd().split("\n");
  if (!region) {
    return lines;
  }
  const start = lines.findIndex((line) => line.includes(`#region ${region}`));
  const end = lines.findIndex((line) => line.includes("#endregion"));
  const part = lines.slice(start + 1, end);
  const indent = part[0].length - part[0].trimStart().length;
  return part.map((line) => line.slice(indent));
}

function read(path: string): string {
  for (const name of [path, `${path}.txt`]) {
    try {
      return readFileSync(new URL(name, root), "utf8");
    } catch {}
  }
  throw new Error(`${path} doesn't exist`);
}
