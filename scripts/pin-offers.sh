#!/bin/sh
# Pin the offers helper release this package builds: fetch the PUBLIC helper repository (lijox-lnd-offers) at one
# commit and write offers-release.sha256 (the files the image runs, sha256sum -c format). The Dockerfile refuses to
# build when the commit's files differ from this list. Run from the repository root:
#   scripts/pin-offers.sh v0.4.1 7632352a8237bbcb54dca769c17e5163f087ac9d
# The commit, not the tag, is what is fetched: a tag can be moved. The version must equal the commit's package.json,
# and the core's two built files must pass the helper's own core/SHA256SUMS. Then set OFFERS_VERSION and OFFERS_COMMIT
# in the Dockerfile to the same two values.
set -eu
VERSION="${1:?usage: scripts/pin-offers.sh vX.Y.Z <commit>}"
COMMIT="${2:?usage: scripts/pin-offers.sh vX.Y.Z <commit>}"
ROOT="$(pwd)"
DIR="$(mktemp -d)"
trap 'rm -rf "$DIR"' EXIT
git init -q "$DIR/a"
git -C "$DIR/a" fetch -q --depth 1 https://github.com/dav1dpgit/lijox-lnd-offers "$COMMIT"
git -C "$DIR/a" -c advice.detachedHead=false checkout -q FETCH_HEAD
cd "$DIR/a"
HAVE="v$(node -p 'require("./package.json").version')"
[ "$HAVE" = "$VERSION" ] || { echo "the commit's package.json says $HAVE, not $VERSION" >&2; exit 1; }
(cd core && sha256sum -c SHA256SUMS >/dev/null) || { echo "the core's files do not pass core/SHA256SUMS" >&2; exit 1; }
# what the image runs: the helper's four files, its package.json and the built core. Its tests, tools, check and
# documents stay out of the image.
FILES="answerer.js helper.js lnd.js package.json store.js"
{
  echo "# $VERSION $COMMIT"
  for f in $FILES; do sha256sum "$f"; done
  for f in $(find core -type f | sort); do sha256sum "$f"; done
} > "$ROOT/offers-release.sha256"
echo "pinned $VERSION ($COMMIT): $(grep -vc '^#' "$ROOT/offers-release.sha256") files -> offers-release.sha256"
