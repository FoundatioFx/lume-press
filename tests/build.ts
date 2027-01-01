import { execFile, execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

export type Site = {
  /** What the build printed, and whether it succeeded. */
  log: string;
  ok: boolean;
  /** The text of an output file, or undefined when the build didn't write it. */
  read: (path: string) => string | undefined;
};

const folders: string[] = [];

/** Builds the theme with Douze, with `files` written over a copy of this repository's site. */
export async function build(
  files: Record<string, string> = {},
  { docs = false, args = [] as string[] } = {},
): Promise<Site> {
  const folder = mkdtempSync(join(tmpdir(), "douzepress-test-"));
  folders.push(folder);
  const content = docs
    ? ["_content"]
    : ["_content/assets", "_content/404.html"];
  for (const path of [
    "douze.yml",
    "_data",
    "_includes",
    "_snippets",
    "_themes",
    ".github/workflows/deploy-docs.yml", // the docs import it
    "_content/llms.txt.liquid",
    "_content/llms-full.txt.liquid",
    ...content,
  ]) {
    cpSync(join(root, path), join(folder, path), { recursive: true });
  }
  const defaults = {
    "_content/index.md": "---\ntitle: Home\n---\n",
    "_data/topnav.yml": "[]",
    "_data/redirects.yml": "{}",
  };
  for (const [path, text] of Object.entries(
    docs ? files : { ...defaults, ...files },
  )) {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }

  // Page dates come from Git, which warns outside of a repository.
  execFileSync("git", ["init", "--quiet", folder]);
  const output = join(folder, "_site");
  const { log, ok } = await new Promise<Pick<Site, "log" | "ok">>((resolve) =>
    execFile(
      process.env.DOUZE ?? "douze",
      ["-s", folder, "-o", output, ...args],
      (error, stdout, stderr) =>
        resolve({
          ok: !error,
          log: `${stdout}${stderr}${error?.message ?? ""}`,
        }),
    ),
  );
  return {
    log,
    ok,
    read(path) {
      try {
        return readFileSync(join(output, path), "utf8");
      } catch {
        return undefined;
      }
    },
  };
}

export function cleanUp() {
  for (const folder of folders) {
    rmSync(folder, { recursive: true, force: true });
  }
}
