#!/bin/bash
# Build the documentation of swisseph3 (Node.js binding of Swiss Ephemeris 3)
# for https://www.astro.com/swisseph/bindings/node/ with TypeDoc, from
# index.d.ts and the guide pages in docs/ (configuration docs/typedoc.json).
#
# Usage: tools/build-docs.sh OUTDIR [SRCDIR]
#   OUTDIR  output folder, e.g. /wwd/swisseph/bindings/node; it must be
#           missing, empty, or hold an earlier build of this script
#   SRCDIR  the release clone at a release tag (default: the folder above
#           this script); refused if HEAD is not exactly at a tag or has
#           local changes, unless FORCE=1 (a preview of an unreleased state,
#           marked as such in the title of every page)
#
# The pages use only relative links, plus the absolute link /swisseph/bindings/
# (overview of all bindings), so they work under the base path
# /swisseph/bindings/node/ on wwi.astro.ch and www.astro.com.
# TypeDoc is installed with npm into a temporary folder, in the versions
# below, so the source folder stays unchanged. Needs node, npm and git.
set -e
TYPEDOC_VERSION=0.28.19
TYPESCRIPT_VERSION=5.9.3
MAX_MB=15
OUT="$1"
SRC="${2:-$(cd "$(dirname "$0")/.." && pwd)}"
if [ -z "$OUT" ]; then
  echo "usage: $0 OUTDIR [SRCDIR]" >&2
  exit 1
fi
SRC=$(cd "$SRC" && pwd)
if [ ! -f "$SRC/index.d.ts" ] || [ ! -f "$SRC/docs/typedoc.json" ]; then
  echo "$SRC is not a swisseph3 source folder (no index.d.ts or docs/typedoc.json)" >&2
  exit 1
fi
# only a released state, unless FORCE=1
NAME="Node.js Swisseph3"
TAG=$(git -C "$SRC" describe --exact-match --tags HEAD 2>/dev/null || true)
DIRTY=$(git -C "$SRC" status --porcelain --untracked-files=no)
if [ -z "$TAG" ] || [ -n "$DIRTY" ]; then
  if [ "$FORCE" != "1" ]; then
    echo "$SRC is not exactly at a release tag, or has local changes:" >&2
    git -C "$SRC" status --short --untracked-files=no >&2
    echo "only released states are published; FORCE=1 builds a preview" >&2
    exit 1
  fi
  NAME="Node.js Swisseph3 (preview, not released)"
  echo "FORCE=1: preview of an unreleased state"
else
  echo "building from tag $TAG"
fi
# the Swiss Ephemeris version named on the start page must be the one built in
SEVER=$(sed -n 's/^#define SE_VERSION *"\([0-9.]*\)".*/\1/p' "$SRC/swisseph3/sweph.h")
if [ -z "$SEVER" ] || ! grep -q "Swiss Ephemeris $SEVER C library" "$SRC/docs/start.md"; then
  echo "docs/start.md does not name Swiss Ephemeris ${SEVER:-?} (SE_VERSION in swisseph3/sweph.h)" >&2
  exit 1
fi
# the output folder: missing, empty, or an earlier build (TypeDoc empties it)
if [ -e "$OUT" ]; then
  if [ -n "$(ls -A "$OUT")" ] && ! grep -qs "Node.js Swisseph3" "$OUT/index.htm"; then
    echo "$OUT is not empty and holds no earlier build of this script; refusing to overwrite it" >&2
    exit 1
  fi
fi
mkdir -p "$OUT"
OUT=$(cd "$OUT" && pwd)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
echo "installing TypeDoc $TYPEDOC_VERSION, TypeScript $TYPESCRIPT_VERSION into $TMP"
(cd "$TMP" && npm init -y >/dev/null && npm install --silent --no-audit --no-fund \
  "typedoc@$TYPEDOC_VERSION" "typescript@$TYPESCRIPT_VERSION")
(cd "$SRC/docs" && "$TMP/node_modules/.bin/typedoc" --options typedoc.json \
  --name "$NAME" --treatWarningsAsErrors --out "$OUT")
# the top address shows a page (index.htm, the first DirectoryIndex on astro.com)
cat > "$OUT/index.htm" <<EOF
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=index.html">
<title>$NAME - Node.js binding for Swiss Ephemeris 3</title>
</head>
<body>
<p>$NAME, Node.js binding for Swiss Ephemeris 3: <a href="index.html">documentation of the npm package swisseph3</a>.</p>
</body>
</html>
EOF
printf 'DirectoryIndex index.htm index.html\n' > "$OUT/.htaccess"
SIZE_KB=$(du -sk --apparent-size "$OUT" | cut -f1)
FILES=$(find "$OUT" -type f | wc -l)
echo "built $OUT: $((SIZE_KB / 1024)) MB ($SIZE_KB KB), $FILES files"
if [ "$SIZE_KB" -gt $((MAX_MB * 1024)) ]; then
  echo "larger than $MAX_MB MB" >&2
  exit 1
fi
