---
title: Deploy
description: Publish your site with GitHub Pages, Netlify, Cloudflare Pages, or any other host.
nav:
  order: 4
---

# Deploy

`douze` writes the site to `_site/`. It's plain files, so any static host can serve it.

Set `site.url` in `douze.yml` to your address first. Canonical links, the sitemap, and the LLM files all use it:

```yaml title="douze.yml"
site:
  url: https://docs.example.com
```

To see what will be published, without drafts, run `douze serve --no-drafts`.

## GitHub Pages

The workflow that deploys this site comes with your copy. It builds and publishes each push to `main`:

<<< @/.github/workflows/deploy-docs.yml[.github/workflows/deploy-docs.yml]

It turns on GitHub Pages for the repository if it can. Otherwise, choose **GitHub Actions** as the source in **Settings > Pages**.

- `fetch-depth: 0` gets the whole history, which [last updated](../reference/config.md#lastupdated) times come from.
- The workflow always installs the latest Douze. To stay on a version, add `--version 0.8.0` after `--no-modify-path`.

For a domain of your own, set it in **Settings > Pages**.

### A project site

GitHub serves the site of a repository in a folder: `https://org.github.io/my-project/`. Set that address, and every link, the search, and the redirects get the folder in the build:

```yaml title="douze.yml"
site:
  url: https://org.github.io/my-project
```

Keep writing links without it, and upload `_site` as it is. `douze serve` uses the folder, too: `http://localhost:8080/my-project/`.

## Netlify, Cloudflare Pages, and others

Hosts that build from your repository need two settings:

- **Build command:** `curl -fsSL https://github.com/sebastienros/douze/releases/latest/download/install.sh | sh && ~/.douze/bin/douze`
- **Output directory:** `_site`

If every page has the same [last updated](../reference/config.md#lastupdated) time, the host fetched only the last commit. Add `git fetch --unshallow` to the build command, before `douze`. Or build in GitHub Actions, and upload `_site` with the host's own action.

### Real redirects

[Redirects](../reference/outputs.md#redirects) are pages that work on every host. Netlify and Cloudflare Pages can also send real ones, from a file that Douze writes:

```yaml title="douze.yml"
steps:
  redirects:
    needs: layout
    uses: redirects
    with:
      data: _data/redirects.yml
      lists:
        _redirects: true
```

On Netlify, add `stubs: false` next to `data`, since it prefers an existing page over a redirect.

## Your own server

Serve `_site` with `index.html` for folders, and `404.html` for what's missing. For nginx:

```nginx title="nginx.conf"
server {
  listen 80;
  root /srv/docs;
  index index.html;
  error_page 404 /404.html;

  location / {
    try_files $uri $uri/ =404;
  }

  location /assets/fonts/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
  }
}
```

Only the fonts are safe to cache for long. The names of the other assets don't change with their content, so let browsers check for new versions, as they do by default.

## Caching builds

A build takes well under a second for most sites, so caching it isn't worth the time. It is once you turn on [social images](../reference/outputs.md#social-images) for a large site. Keep `.douze` between builds:

```yaml title=".github/workflows/deploy-docs.yml"
- uses: actions/cache@v4
  with:
    path: .douze
    key: douze-${{ github.sha }}
    restore-keys: douze-
```
