#!/bin/bash

# Start the documentation of a new major from an existing one. A minor has
# no folder of its own: see "Start a new version" in README.md.
#
#   scripts/new-version.sh 6 7
#
# Copies the content, the sidebar and the redirects of the source version,
# rewrites the version prefix of internal links, and registers the routes
# (resources/nimbus/convert.py --register, run in the converter image).
#
# Afterwards: edit the new content, and update STABLE_VERSIONS or
# PRERELEASES in src/lib/site.mjs when the version is published.

set -e

FROM="$1"
TO="$2"
if [[ -z "${FROM}" || -z "${TO}" ]]; then
    echo "Usage: ${0} <from-version> <to-version>" >&2
    exit 1
fi

cd "$(dirname "$0")/.."

if [[ ! -d "src/content/docs-${FROM}" ]]; then
    echo "src/content/docs-${FROM} does not exist" >&2
    exit 1
fi
if [[ -e "src/content/docs-${TO}" ]]; then
    echo "src/content/docs-${TO} exists already" >&2
    exit 1
fi

cp -R "src/content/docs-${FROM}" "src/content/docs-${TO}"
# The changelog page is generated for each version. The copy has the releases of the old version.
rm -f "src/content/docs-${TO}/changelog.md"
cp "src/sidebar/${FROM}.mjs" "src/sidebar/${TO}.mjs"
cp "src/redirects/${FROM}.mjs" "src/redirects/${TO}.mjs"

# Internal links and redirects carry the version as URL prefix.
grep -rl "/${FROM}/" "src/content/docs-${TO}" "src/sidebar/${TO}.mjs" "src/redirects/${TO}.mjs" \
    | xargs sed -i "s|/${FROM}/|/${TO}/|g"
sed -i "s|version ${FROM}\.|version ${TO}.|" "src/sidebar/${TO}.mjs" "src/redirects/${TO}.mjs"

docker image inspect phalcon-docs-converter > /dev/null 2>&1 \
    || docker build -t phalcon-docs-converter resources/docker/converter
docker run --rm -v "$PWD":/docs phalcon-docs-converter resources/nimbus/convert.py --register

echo "Version ${TO} created from ${FROM}: src/content/docs-${TO}, src/sidebar/${TO}.mjs, src/redirects/${TO}.mjs, src/pages/${TO}"
echo "Don't forget to update STABLE_VERSIONS or PRERELEASES in src/lib/site.mjs"
echo "When the changelog of ${TO} has a release, add ${TO} to CHANGELOG in src/lib/site.mjs, then run 'pnpm run update-changelog' to write src/content/docs-${TO}/changelog.md"
