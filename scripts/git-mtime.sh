#!/bin/sh
# Sets the modification time of every page to the date of its last commit, for "Last updated" and the sitemap. A fresh
# clone, such as a CI checkout, gives every file the time of the clone. It needs the history (`fetch-depth: 0`).
set -eu
git ls-files -z _content | xargs -0 -n 1 sh -c '
  date=$(TZ=UTC git log -1 --format=%cd --date=format-local:%Y-%m-%dT%H:%M:%SZ -- "$1")
  [ -z "$date" ] || touch -d "$date" "$1"
' sh
