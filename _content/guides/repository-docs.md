---
title: Docs in a Code Repository
description: Keep the docs in a folder of the repository they describe, next to the code they show.
nav:
  order: 1
---

# Docs in a Code Repository

Docs are easiest to keep right when they live with the code: one pull request changes both, and the samples come from files that are built and tested. This guide puts a DouzePress site in the `docs` folder of a repository.

## Add the site

From the root of your repository:

```sh
$ git clone --depth 1 --branch feat/convert-douze-ssg https://github.com/FoundatioFx/lume-press docs
$ cd docs
$ rm -rf .git LICENSE README.md scripts tests vitepress-reference *.json *.yaml vite.config.ts _content/CNAME
$ cd ..
$ mkdir -p .github/workflows
$ mv docs/.github/workflows/deploy-docs.yml .github/workflows/
$ rm -rf docs/.github
```

Three settings depend on where the site is:

```yaml title="docs/douze.yml"
site:
  output: _site # in docs, wherever you run the build
  code: .. # where code snippets come from: the repository
```

```yaml title="docs/_data/site.yml"
editLink: https://github.com/org/repo/edit/main/docs/:path
```

The pages that came with DouzePress import code from `@/_snippets`, which is now `@/docs/_snippets`. Change that in `docs/_content/writing/markdown.md`, or delete the page. Then follow the rest of [Getting Started](../introduction/getting-started.md#make-it-yours).

## Build it

`-s` names the folder of the site, so you can stay at the root of the repository:

```sh
$ douze serve -s docs
```

## Show your own code

With `code: ..`, `@/` in a [code snippet](../writing/markdown.md#code-snippets) is the root of the repository. A page can show a region of a test:

```md
<<< @/tests/OrderTests.cs#create-order
```

The page is rebuilt when the test changes, and the build fails when the region is gone.

## Deploy it

In the [workflow](deploy.md#github-pages) you moved, build with `douze -s docs`, and upload `docs/_site`. To deploy only when the docs or their samples change, name their folders:

```yaml title=".github/workflows/deploy-docs.yml"
on:
  push:
    branches: [main]
    paths: ["docs/**", "src/**", "tests/**"]
```

Last updated times need nothing more: each page has the date of its own last commit.

Build the docs in pull requests as well. A renamed region or a deleted file [fails the build](../reference/outputs.md#checks), so the code can't change without its docs.
