---
title: Markdown Extensions
description: Every Markdown extension DouzePress supports, with its input and rendered output.
outline: deep
---

# Markdown Extensions

DouzePress has VitePress's Markdown extensions. Some keep VitePress's syntax, and the others use Douze's fence options and shortcodes. Each section below shows what you write and what it renders, live, on this page.

## Header Anchors

Headings get anchor links automatically. Hover a heading on this page to see its `#` permalink.

### Custom Anchors

To set a heading's anchor yourself instead of generating it from the text, add a suffix:

```md
# Using custom anchors {#my-anchor}
```

This links to `#my-anchor` instead of the default `#using-custom-anchors`.

## Links

### Internal Links

Link to the `.md` file of another page. The link also works in your editor and on GitHub, and becomes the page's clean URL on the site:

**Input**

```md
[Getting Started](getting-started.md) <!-- a page in this folder -->
[Navigation](navigation.md#sidebar) <!-- a heading on another page -->
[Home](/) <!-- a URL of the site -->
```

**Output**

[Getting Started](getting-started.md), [Navigation](navigation.md#sidebar), and [Home](/).

Links are checked when the site builds, so a broken link or a missing anchor fails the build instead of shipping.

### External Links

External links open in a new tab: [Douze](https://github.com/sebastienros/douze), [VitePress](https://vitepress.dev/).

## GitHub-Style Tables

**Input**

```md
| Tables        |      Are      |  Cool |
| ------------- | :-----------: | ----: |
| col 3 is      | right-aligned | $1600 |
| col 2 is      |   centered    |   $12 |
| zebra stripes |   are neat    |    $1 |
```

**Output**

| Tables        |      Are      |  Cool |
| ------------- | :-----------: | ----: |
| col 3 is      | right-aligned | $1600 |
| col 2 is      |   centered    |   $12 |
| zebra stripes |   are neat    |    $1 |

## Task Lists

**Input**

```md
- [ ] Write the press release
- [x] Update the website
```

**Output**

- [ ] Write the press release
- [x] Update the website

## Footnotes

**Input**

```md
Footnotes are supported[^1].

[^1]: Definitions can contain **markdown** and are rendered at the end of the page.
```

**Output**

Footnotes are supported[^1].

[^1]: Definitions can contain **markdown** and are rendered at the end of the page.

## Emoji :tada:

**Input**

```md
:tada: :100: :rocket:
```

**Output**

:tada: :100: :rocket:

## Table of Contents

**Input**

```md
[[toc]]
```

**Output**

[[toc]]

## Custom Containers

Custom containers are written with `:::` fences and a type: `info`, `note`, `tip`, `important`, `warning`, `caution`, or `danger`.

### Default Title

**Input**

```md
::: info
This is an info box.
:::

::: tip
This is a tip.
:::

::: warning
This is a warning.
:::

::: danger
This is a dangerous warning.
:::
```

**Output**

::: info
This is an info box.
:::

::: tip
This is a tip.
:::

::: warning
This is a warning.
:::

::: danger
This is a dangerous warning.
:::

### Custom Title

Add text after the type to set the title:

**Input**

```md
::: danger STOP
Danger zone, do not proceed
:::
```

**Output**

::: danger STOP
Danger zone, do not proceed
:::

The default titles are in [`douze.yml`](config.md#containers).

### Details

A `details` shortcode makes a block that opens and closes. Its title may contain Markdown, and `open: true` makes it start open:

**Input**

````md
{% details "Click me to toggle the code" %}
```js
console.log("Hello, DouzePress!");
```
{% enddetails %}

{% details "This one starts open", open: true %}
It has a `title` and `open: true`.
{% enddetails %}
````

**Output**

{% details "Click me to toggle the code" %}
```js
console.log("Hello, DouzePress!");
```
{% enddetails %}

{% details "This one starts open", open: true %}
It has a `title` and `open: true`.
{% enddetails %}

### Nesting

A container is closed only by a fence at least as long as the one that opened it. To nest containers, make the outer fence longer:

**Input**

````md
:::: info Outer container
This box contains another container.

::: warning Inner container
And this is the inner one.
:::
::::
````

**Output**

:::: info Outer container
This box contains another container.

::: warning Inner container
And this is the inner one.
:::
::::

## GitHub-flavored Alerts

[GitHub's alert syntax](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#alerts) renders as custom containers, so a README and the docs can share content.

**Input**

```md
> [!NOTE]
> Highlights information that users should take into account, even when skimming.

> [!TIP]
> Optional information to help a user be more successful.

> [!IMPORTANT]
> Crucial information necessary for users to succeed.

> [!WARNING]
> Critical content demanding immediate user attention due to potential risks.

> [!CAUTION]
> Negative potential consequences of an action.
```

**Output**

> [!NOTE]
> Highlights information that users should take into account, even when skimming.

> [!TIP]
> Optional information to help a user be more successful.

> [!IMPORTANT]
> Crucial information necessary for users to succeed.

> [!WARNING]
> Critical content demanding immediate user attention due to potential risks.

> [!CAUTION]
> Negative potential consequences of an action.

## Badges

Badges add a status to headings and text. The `type` is `info`, `tip` (the default), `warning`, or `danger`.

**Input**

```md
### Title {% badge "default", type: "info" %}
### Title {% badge "^1.9.0" %}
### Title {% badge "beta", type: "warning" %}
### Title {% badge "caution", type: "danger" %}
```

**Output**

### Title {% badge "default", type: "info" %}

### Title {% badge "^1.9.0" %}

### Title {% badge "beta", type: "warning" %}

### Title {% badge "caution", type: "danger" %}

A badge is part of the heading's anchor, so give the heading [its own](#custom-anchors). The sidebar can show badges, too: see [Sidebar](navigation.md#sidebar).

## Syntax Highlighting in Code Blocks

Code blocks are highlighted when the site builds, with VS Code's grammars, in light and dark themes, with a copy button and a language label.

**Input**

````md
```ts
interface User {
  name: string;
  email: string;
}
```
````

**Output**

```ts
interface User {
  name: string;
  email: string;
}
```

## Line Highlighting in Code Blocks

**Input**

````md
```js {4}
export default {
  data() {
    return {
      msg: "Highlighted!",
    };
  },
};
```
````

**Output**

```js {4}
export default {
  data() {
    return {
      msg: "Highlighted!",
    };
  },
};
```

Ranges and lists work too, like `{5-8}`, `{3,10}`, or `{1,4,6-8}`.

**Input**

````md
```js {1,4,6-8}
export default { // Highlighted
  data() {
    return {
      msg: `Highlighted!
      This line isn't highlighted,
      but this and the next 2 are.`,
      motd: "DouzePress is awesome",
      lorem: "ipsum",
    };
  },
};
```
````

**Output**

```js {1,4,6-8}
export default { // Highlighted
  data() {
    return {
      msg: `Highlighted!
      This line isn't highlighted,
      but this and the next 2 are.`,
      motd: "DouzePress is awesome",
      lorem: "ipsum",
    };
  },
};
```

## Focus in Code Blocks

`focus` blurs the other lines until the block is hovered.

**Input**

````md
```js focus={4}
export default {
  data() {
    return {
      msg: "Focused!",
    };
  },
};
```
````

**Output**

```js focus={4}
export default {
  data() {
    return {
      msg: "Focused!",
    };
  },
};
```

## Colored Diffs in Code Blocks

`del` and `ins` mark removed and added lines.

**Input**

````md
```js del={4} ins={5}
export default {
  data() {
    return {
      msg: "Removed",
      msg: "Added",
    };
  },
};
```
````

**Output**

```js del={4} ins={5}
export default {
  data() {
    return {
      msg: "Removed",
      msg: "Added",
    };
  },
};
```

## Errors and Warnings in Code Blocks

**Input**

````md
```js error={4} warning={5}
export default {
  data() {
    return {
      msg: "Error",
      msg: "Warning",
    };
  },
};
```
````

**Output**

```js error={4} warning={5}
export default {
  data() {
    return {
      msg: "Error",
      msg: "Warning",
    };
  },
};
```

## Line Numbers

`showLineNumbers` turns on line numbers for a block, and `startLineNumber` sets the first one. The [`highlight` step](config.md#code-themes) can show them on every block.

**Input**

````md
```ts
// line numbers are off by default
const line2 = "This is line 2";
const line3 = "This is line 3";
```

```ts showLineNumbers
// line numbers are on
const line2 = "This is line 2";
const line3 = "This is line 3";
```

```ts showLineNumbers startLineNumber=2
// line numbers start at 2
const line3 = "This is line 3";
const line4 = "This is line 4";
```
````

**Output**

```ts
// line numbers are off by default
const line2 = "This is line 2";
const line3 = "This is line 3";
```

```ts showLineNumbers
// line numbers are on
const line2 = "This is line 2";
const line3 = "This is line 3";
```

```ts showLineNumbers startLineNumber=2
// line numbers start at 2
const line3 = "This is line 3";
const line4 = "This is line 4";
```

## Titles in Code Blocks

**Input**

````md
```json title="package.json"
{ "name": "my-docs" }
```
````

**Output**

```json title="package.json"
{ "name": "my-docs" }
```

The title gets an icon for its file type.

## Code Snippets

The `snippet` shortcode shows a file of `_snippets/`, so examples stay in sync with real code.

**Input**

```md
{% snippet "greeting.cs" %}
```

**Output**

{% snippet "greeting.cs" %}

`region` shows only the part of the file between its `#region` and `#endregion` lines, and `meta` takes the options that a code block has after its language:

**Input**

```md
{% snippet "snippet.js", region: "snippet", meta: '{2} title="snippet.js"' %}
```

**Code file**

{% snippet "snippet.js" %}

**Output**

{% snippet "snippet.js", region: "snippet", meta: '{2} title="snippet.js"' %}

The language is the file's extension. `lang: "ts"` changes it.

Douze reads web file types, like `.js`, `.ts`, `.css`, `.json`, `.yml`, and `.html`, as text. Add `.txt` to the names of other files: `greeting.cs` above is the file `_snippets/greeting.cs.txt`.

## Code Groups

The `code_group` shortcode puts code blocks in tabs, named after their titles. Snippets work inside code groups too.

**Input**

````md
{% code_group %}
```sh title="npm"
$ npm install
```

```sh title="pnpm"
$ pnpm install
```

{% snippet "greeting.cs", meta: 'title="Greeting.cs"' %}
{% endcode_group %}
````

**Output**

{% code_group %}
```sh title="npm"
$ npm install
```

```sh title="pnpm"
$ pnpm install
```

{% snippet "greeting.cs", meta: 'title="Greeting.cs"' %}
{% endcode_group %}

## Markdown File Inclusion

`include_markdown` includes another Markdown file. Paths that start with `./` or `../` are relative to the page.

**Input**

```md
{% include_markdown "./_basics.md" %}
```

**Included file** (`_basics.md`)

```md
---
permalink: false
---

Some getting started stuff.

### Configuration

Can be created using `_data/site.yml`.
```

**Output**

{% include_markdown "./_basics.md" %}

`permalink: false` keeps the file from being a page of its own.

## Mermaid Diagrams {% badge "DouzePress" %} {#mermaid-diagrams}

`mermaid` code blocks render as diagrams. Mermaid loads only on pages that have one, and diagrams redraw when the appearance changes.

**Input**

````md
```mermaid
flowchart LR
  Markdown[Markdown pages] --> Douze[Douze build]
  Layouts[DouzePress layouts] --> Douze
  Douze --> Site[Static site]
  Douze --> Search[Search index]
  Douze --> LLMs[LLM files]
```
````

**Output**

```mermaid
flowchart LR
  Markdown[Markdown pages] --> Douze[Douze build]
  Layouts[DouzePress layouts] --> Douze
  Douze --> Site[Static site]
  Douze --> Search[Search index]
  Douze --> LLMs[LLM files]
```
