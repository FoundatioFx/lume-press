---
title: Commands
description: The commands that serve and build a site, and what to do when a build fails.
nav:
  order: 4
---

# Commands

## Serve

```sh
$ douze serve
```

Serves the site at `http://localhost:8080` with live reload. It shows [drafts](../writing/frontmatter.md#draft), which builds leave out.

| Option        | What it does                                                            |
| ------------- | ----------------------------------------------------------------------- |
| `--port 3000` | Uses another port                                                       |
| `--host '*'`  | Lets other devices open the site, or a browser outside of a container   |
| `--no-drafts` | Shows what will be published                                            |

## Build

```sh
$ douze
```

Writes the site to `_site/`, and exits with `1` when something is wrong.

| Option                        | What it does                                               |
| ----------------------------- | ---------------------------------------------------------- |
| `-s docs`                     | Builds the site in another folder                          |
| `-o public`                   | Writes to another folder                                   |
| `--var search=false`          | Sets a [switch](config.md#switches) for this build         |
| `--drafts`                    | Includes drafts                                            |
| `--keep-going`                | Reports every error of a step, not only the first ones     |
| `--warnings-as-errors`        | Fails on warnings, too                                     |

`douze serve` takes these as well. `douze --help` lists the rest, and `douze doctor` checks that everything the build needs is there.

## When a build fails

An error names the step, the file, and the line. These are the common ones:

### A broken link

```txt
error: check-links: /guide/index.html (/_content/guide/index.md): broken link 'instal.md' (line 5)
```

Link to the source file, relative to the page: `[Install](install.md)`. For a missing anchor, check the heading, or give it [one of its own](../writing/markdown.md#custom-anchors) that stays when the text changes. Links to a page that you deleted or moved can also be in `_data/topnav.yml` and `_data/redirects.yml`.

### Liquid in the text

```txt
error: render: /guide/index.md(2,11): Unknown tag 'mytag'
```

Pages are templates, so `{% raw %}{{{% endraw %}` and `{% raw %}{%{% endraw %}` mean something, except in code blocks. Put a `raw` tag around text that has them, or set `liquid: false` in the front matter of the page. The line in the error is counted from the end of the front matter.

### A code sample that doesn't parse

```txt
error: check-code: /guide/index.html: /_content/guide/index.md: json fence 1 ('{'): line 1, column 2: …
```

Fix the sample. If it's wrong on purpose, or only a part of a file, add `nocheck` after its language.

### A heading or an image

```txt
error: check-markdown: /guide/index.md: /_content/guide/index.md(5,1): '##Install' is not a heading: add a space after ## (heading-space)
```

Headings go down one level at a time, images need a text, and table rows need all of their cells.

### Two files with the same URL

```txt
error: llms: /guide/index.html: step 'llms' received '/guide/index.html' from both 'markdown' and 'mirrors'
```

`guide.md` and `guide/index.md` are both `/guide/`. Rename one, or set its [`permalink`](../writing/frontmatter.md#permalink).

### Wrong last updated times

Every page has the same date when a CI build fetched only the last commit. Fetch the whole history, as in [Deploy](../guides/deploy.md#github-pages).
