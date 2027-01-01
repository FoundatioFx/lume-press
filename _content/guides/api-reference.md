---
title: .NET API Reference
description: Publish an API reference made from your assemblies and their XML comments, in the look of the docs.
nav:
  order: 3
---

# .NET API Reference

Douze reads .NET assemblies and their XML comments, and DouzePress shows them as docs: a page for each namespace and type, in the same layout, with their own sidebar and in the same search. It needs no extra tools, and adds a fraction of a second to the build.

## Turn it on

Have the compiler write the XML comments of your library to a file:

```xml title="src/MyLibrary/MyLibrary.csproj"
<PropertyGroup>
  <GenerateDocumentationFile>true</GenerateDocumentationFile>
</PropertyGroup>
```

Build the library, and copy the assembly, its comments, and its symbols to `_api`, next to `douze.yml`:

```sh
$ dotnet build src/MyLibrary -c Release
$ mkdir -p _api
$ cp src/MyLibrary/bin/Release/net10.0/MyLibrary.{dll,xml,pdb} _api/
```

Then turn on the switch:

```yaml title="douze.yml"
vars:
  api: true
```

The reference is at `/api/`. Add it to the [nav bar](../reference/navigation.md#nav-bar):

```yaml title="_data/topnav.yml"
- label: API
  link: /api/
```

::: tip
`_api` can hold several assemblies, which become one reference. Copy only one target framework of each, and add `_api/` to `.gitignore`, since the build makes those files.
:::

With [Source Link](https://learn.microsoft.com/en-us/dotnet/standard/library-guidance/sourcelink) in the symbols, each type and member links to its source code.

## Link to types

In Markdown, `api:` links to a type or a member by its full name. Without a text, the link is the short name, as code:

```md
Call [](api:MyLibrary.OrderClient.CreateAsync), or read about [the client](api:MyLibrary.OrderClient).
```

A name that doesn't exist fails the build, so renaming a type can't leave a broken link behind.

## Choose what's in it

The options of the `api` step in `douze.yml` leave out namespaces and types, or give each member a page of its own:

```yaml title="douze.yml"
steps:
  api:
    inputs: "_api/*.{dll,xml,pdb}"
    uses: dotnet-api
    enabled: vars.api
    with:
      exclude: ["*.Internal", "*.Generated"]
      member-pages: true
      protected: false # no protected members
```

The `title` option of the `api-pages` step names the reference. Douze's docs have [every option](https://github.com/sebastienros/douze/blob/main/docs/_content/douze/reference/steps/dotnet-api.md), and the [templates](https://github.com/sebastienros/douze/blob/main/docs/_content/douze/recipes/api-reference-templates.md) you can replace.

## Deploy it

Build the library before the docs in your [workflow](deploy.md#github-pages):

```yaml title=".github/workflows/deploy-docs.yml"
- name: Build the library
  run: |
    dotnet build src/MyLibrary -c Release
    mkdir -p _api
    cp src/MyLibrary/bin/Release/net10.0/MyLibrary.{dll,xml,pdb} _api/
```

## Other languages

The same pages work for any language that can write its API as [JSON](https://github.com/sebastienros/douze/blob/main/docs/_content/douze/reference/steps/api-pages.md#data-of-another-language). Douze has a [recipe for TypeScript](https://github.com/sebastienros/douze/blob/main/docs/_content/douze/recipes/typescript-api-reference.md).
