<p align="center"><a href="https://docs.phalcon.io" target="_blank">
    <img src="https://assets.phalcon.io/phalcon/images/svg/phalcon-logo-transparent-black.svg" height="100" alt="Phalcon"/>
</a></p>

Official [Phalcon][0] documentation website.

## Documentation
* Official documentation is [located here][1]

## How it is built

The site is an [Astro](https://astro.build) project using [nimbus-docs](https://nimbus-docs.com). Every documentation version is a content collection of its own. v5 and v6 have one collection each for all their minors (`5` and `6`):

| Path | Purpose |
|---|---|
| `src/content/docs-<version>/` | The pages of a version (MDX) |
| `src/sidebar/<version>.mjs` | The navigation of a version |
| `src/redirects/<version>.mjs` | The redirects of a version (old URLs) |
| `src/pages/<version>/` | The routes of a version (generated, do not edit) |
| `src/versions.generated.mjs`, `src/content.config.ts` | Generated registry of the versions (do not edit) |
| `src/lib/site.mjs` | Stable releases, pre-releases, deprecated versions, analytics |
| `src/components/`, `src/components.ts` | Astro components. `components.ts` is the registry that makes one usable in MDX with no import |
| `src/styles/` | The stylesheets. `BaseLayout.astro` imports all of them |
| `src/data/releases.ts` | The release history, shared by the `releases` page of every version |
| `public/assets/images/` | Images, shared by all versions |
| `resources/nimbus/` | Converter from the former MkDocs sources, templates, tests |

All tooling runs in Docker; nothing needs to be installed on the host.

### Local preview

```bash
./serve            # http://localhost:4321 (builds the image and installs on first run)
```

Stop the preview before a build: both use the `.astro/` cache.

### Build, lint, test

```bash
docker run --rm -v "$PWD":/docs phalcon-docs pnpm build        # dist/
docker run --rm -v "$PWD":/docs phalcon-docs pnpm lint:docs    # links and anchors
docker run --rm -v "$PWD":/docs phalcon-docs pnpm test
```

### Start a new version

A minor of v5 or v6 has no folder of its own. Add its text to `src/content/docs-5/` or `src/content/docs-6/`, with a marker that shows the version that the text needs: `<Since v="5.21" />`. The rules are in `AGENTS.md`, "Version markers".

`scripts/new-version.sh` is only for a new major. Use only the number of the major:

```bash
scripts/new-version.sh 6 7
```

Then delete the v6 markers from `src/content/docs-7/`, with their sentences about the older minors ("In 6.0,", "Before 6.2,"): `pnpm test` fails for a marker of a different major. Set `STABLE_VERSIONS` (or `PRERELEASES`) in `src/lib/site.mjs` when the version is published. The first entry of `STABLE_VERSIONS` is where `/` and `/latest/` lead. When the changelog of the major has a release with a date, add the major to `CHANGELOG` in the same file, then run `pnpm run update-changelog` to write its changelog page. Until then, take the link to the changelog out of `introduction.mdx` of the new folder.

### Publish a release

The `releases` page of every version reads `src/data/releases.ts`, so one entry serves all of them. Take the date from the changelog, not from the git tag: some tags are a day away from the release, and some releases have no tag.

```bash
grep -m1 '5\.21\.0' ../cphalcon/CHANGELOG-5.0.md    # 5.x
grep -m1 '6\.1\.0'  ../phalcon/CHANGELOG.md         # 6.x
```

For a new minor of v5 or v6, 5.26 or 6.2 for example:

1. Add the release to the end of `src/data/releases.ts`. If a 5.x and a 6.x release have the same date, the 5.x release comes last: the page shows the last entry as the latest release
2. Move `status: "maintained"` to the newest 5.x release that is not the last entry
3. Merge the text for the minor, with its markers, into `src/content/docs-5/` or `src/content/docs-6/`. The markers need the entry of step 1, or `pnpm test` fails
4. Add the section "Upgrading from v5.25 to v5.26" (or "Upgrading from v6.1 to v6.2") to `upgrade.mdx` of the same folder. In `docs-5`, correct also the link to the newest section at the top of the page
5. For a minor of v6, correct the line "**Phalcon v6** currently" in `tutorial-invo.mdx` and `tutorial-vokuro.mdx`, in `docs-5` and in `docs-6`

`STABLE_VERSIONS` does not change, and `scripts/new-version.sh` is not necessary.

For a major that leaves pre-release, 7.0 for example:

1. Add `{ version: "7.0", date: "...", php: "..." }` to `src/data/releases.ts`
2. Add `"7"` to `STABLE_VERSIONS` and delete it from `PRERELEASES`

The 7.0 previews then leave the page on their own: a preview is shown only while its major version has no stable release. Their entries can stay in the file or go, and the page is the same either way.

### Convert a MkDocs version

Every version is converted; the converter is kept for a version that is still in MkDocs form. Point it at a checkout of that branch:

```bash
docker build -t phalcon-docs-converter resources/docker/converter
docker run --rm -v "$PWD":/docs phalcon-docs-converter resources/nimbus/convert.py \
    --version 4.2 --source <checkout>/docs --nav <checkout>/mkdocs.yml --skip-locale-redirects
docker run --rm -v "$PWD":/docs phalcon-docs-converter resources/nimbus/convert.py --register
```

`--skip-locale-redirects` drops the redirects of the translations of the old multilingual site (one per page per language, one file each in the build).

### Deployment

A push to `master` builds the site and publishes `dist/` to the branch named by `DEPLOY_BRANCH` in the workflow (`production`), which Cloudflare Pages serves. The `gh-pages` branch holds the last MkDocs deployment as the rollback: to roll back, point the Cloudflare Pages production branch at `gh-pages`. The build writes `dist/_redirects` (the `cloudflare-redirects` hook in `astro.config.ts`): `/`, `/latest` and `/latest/*` lead to the first entry of `STABLE_VERSIONS`, so a deploy moves them with no Cloudflare rule and no secret. The workflow needs no secret other than the `GITHUB_TOKEN` of the run.

### Social cards

Every page has a social card (`og:image`, `twitter:image`): one card for each page name, the same for every version, at `/og/<slug>.png`, and the site card at `/og.png`. The layout is the one of the social cards of [phalcon/assets](https://github.com/phalcon/assets) (`resources/og/card.html`, on the design tokens and the falcon). The title of a card comes from the stable version, or from the newest version that has the page. After `pnpm build`, the deploy renders the cards into `dist/` with `scripts/render-og-cards.mjs` in the Puppeteer image, then `scripts/check-og.mjs` checks that the card of every page is a file of `dist/`. Locally, after a build:

```bash
docker run --rm --shm-size=2g -u "$(id -u):$(id -g)" -e HOME=/docs/node_modules/.cache/og \
    -e TMPDIR=/docs/node_modules/.cache/og -e PUPPETEER_CACHE_DIR=/home/pptruser/.cache/puppeteer \
    -v "$PWD":/docs -w /docs ghcr.io/puppeteer/puppeteer:25.12.0 node scripts/render-og-cards.mjs
docker run --rm -v "$PWD":/docs phalcon-docs node scripts/check-og.mjs
```

A card keeps its address from build to build: a platform (Discord, X, LinkedIn) keeps a preview image by its address, so a new layout, a new title or a new token shows there only for the pages that it did not see before. To make the platforms fetch the new cards, add a version to the card address in `resources/nimbus/templates/slug.astro.tpl` (for example `/og/${entry.id}.png?v=2`) and run `convert.py --register`; the check accepts a query.

### Colors and fonts

The colors and the fonts come from `phalcon/css/tokens.css` in [phalcon/assets](https://github.com/phalcon/assets): the design tokens that every Phalcon site uses. The code theme comes from `phalcon/css/code-theme.json` there, and the shared nav and footer of the Phalcon sites from `phalcon/css/common.css`, `phalcon/footer.json` and `phalcon/repositories.json` (the GitHub stars). `src/styles/tokens.css`, `src/styles/code-theme.json`, `src/styles/common.css`, `src/footer.json` and `src/repositories.json` are copies. Every deploy downloads the five files again before the tests and the build. When a download fails, or when a file is not correct (for example, a token that the docs use is missing or has no value, or the theme uses a code role that `globals.css` does not map), the deploy keeps that committed copy and shows a warning.

- To change a color, change `tokens.css` in phalcon/assets. The docs get it on their next deploy.
- To get the new files now, for a local preview or to commit them: `docker run --rm -v "$PWD":/docs phalcon-docs node scripts/update-tokens.mjs`. To read them from a local phalcon/assets: `--from ../assets/public/phalcon` (mount the folder).
- The checks and the refresh are the shared design tools of phalcon/assets: `src/lib/design-checks.mjs`, `src/lib/design-refresh.mjs` and `src/lib/stars.mjs` (the star count of the nav) are copies of `phalcon/tools/` there, and every deploy gets them again first. Change them in phalcon/assets, not here.
- The icons (`public/favicon.ico`, `public/favicon.svg`, `public/apple-touch-icon.png`, `public/android-chrome-192x192.png` and `public/android-chrome-512x512.png`) are copies of `phalcon/favicons/` in phalcon/assets, the icons of every Phalcon site. Every deploy downloads them again. Change them in phalcon/assets, not here. nimbus writes the SVG icon tag from `public/favicon.svg`; `iconHead()` in `src/lib/site.mjs` gives the other tags.
- `src/styles/globals.css` maps the nimbus tokens (`--nb-*`) to the design tokens: `--ph-light-*` in the light theme, `--ph-dark-*` in the dark theme. Use a color through a token: `var(--nb-…)` or `var(--ph-…)`. `pnpm test` fails on a typed color (`#…`, `rgb(…)`, `oklch(…)` or a color of Tailwind's palette) in `src/` (not in the copy of `common.css`).
- The nav (`src/components/Header.astro`) and the footer (`src/components/Footer.astro`) are the shared nav and footer of the Phalcon sites, with the classes of `common.css` (in the Tailwind layer `components`, `globals.css`). The links come from `src/lib/site-nav.mjs`. The nav shows them from 84rem; below 84rem the drawer of the docs navigation has them (`src/components/SiteLinks.astro`), and below 40rem the nav has no Discord icon.
- Code blocks use the code theme (set in `astro.config.ts`): the rules of GitHub's dark theme with `--code-<role>` variables. `globals.css` gives them the syntax tokens of each theme.

## Community
* Follow us on [GitHub][3], [Facebook][4], [Twitter][5] or [Gab.ai][6]
* Get Phalcon support on [Discord][7] and [Official Discussions][8]

## Contributing

This work is an open source, community-driven project. See [CONTRIBUTING.md][9] for details about contributions to this repository.


## Sponsors

Become a sponsor and get your logo on our README on GitHub with a link to your site. [[Become a sponsor](https://opencollective.com/phalcon#sponsor)]

<a href="https://opencollective.com/phalcon/#contributors">
<img src="https://opencollective.com/phalcon/tiers/sponsors.svg?avatarHeight=48&width=800">
</a>

## Backers

Support us with a monthly donation and help us continue our activities. [[Become a backer](https://opencollective.com/phalcon#backer)]

<a href="https://opencollective.com/phalcon/#contributors">
<img src="https://opencollective.com/phalcon/tiers/backers.svg?avatarHeight=48&width=800&height=200">
</a>


## License

This work licensed under the New BSD License. See the [LICENSE][10] file for more information.

[0]: https://phalcon.io
[1]: https://docs.phalcon.io
[3]: https://github.com/phalcon/cphalcon
[4]: https://phalcon.io/fb
[5]: https://phalcon.io/t
[6]: https://phalcon.io/gab
[7]: https://phalcon.io/discord
[8]: https://phalcon.io/discussions
[9]: https://github.com/phalcon/cphalcon/blob/master/CONTRIBUTING.md
[10]: https://github.com/phalcon/cphalcon/blob/master/LICENSE.txt
