# The Phalcon documentation site

Astro + [nimbus-docs](https://nimbus-docs.com). The `nimbus-docs` package supplies the content schemas, the sidebar/TOC/breadcrumb helpers, the MDX→markdown route, the build hooks and the `nimbus-docs` CLI. Everything in `src/` belongs to this repository.

This site replaces a MkDocs site. Two properties of that site are kept and must stay kept:

- **URLs.** Every page lives at `/<version>/<slug>/`, as before.
- **Heading anchors.** `src/lib/mkdocs-heading-ids.mjs` gives each heading the id that Python-Markdown gave it. Change the text of a heading and its anchor changes with it, which breaks every link that points to it.

`README.md` is the description for people. This file is the description for agents.

## No tooling on the host

Every command runs in the `phalcon-docs` image (node 26, pnpm 10, `WORKDIR /docs`). Build it with `docker build -t phalcon-docs resources/docker` if it does not exist.

```bash
./serve                                                        # dev server, http://localhost:4321
docker run --rm -v "$PWD":/docs phalcon-docs pnpm build         # dist/, about seven minutes
docker run --rm -v "$PWD":/docs phalcon-docs pnpm lint:docs     # frontmatter + internal links
docker run --rm -v "$PWD":/docs phalcon-docs pnpm test          # unit tests of src/lib and scripts
docker run --rm -v "$PWD":/docs phalcon-docs pnpm typecheck     # astro check
docker run --rm -v "$PWD":/docs phalcon-docs pnpm exec nimbus-docs check   # build-free preflight
docker run --rm -v "$PWD":/docs phalcon-docs-converter -m unittest resources/nimbus/test_convert.py
```

Stop `./serve` before a build: both use the `.astro/` cache. After renaming or deleting content files, remove the stale content-layer cache first: `rm -rf .astro node_modules/.astro`.

## One collection per version

There is no shared content. Each documentation version is a content collection of its own, and a correction applies only to the version whose file you edit. v6 has one collection for all its minors, `docs-6`, with [version markers](#version-markers). Each minor of v5 has a collection of its own. The primary `docs` collection stays empty (one `draft: true` placeholder) so that no page lives at an unversioned URL.

```
src/
├── components.ts               # MDX globals registry - a component used in .mdx must be listed here
├── components/                 # AgentDirective, Header (the shared nav), Footer (the shared footer), SiteLinks (the links of the nav in the drawer), Render + ui/<slug>/ (registry components)
├── content/
│   ├── docs/index.mdx          # placeholder only - the primary collection is empty on purpose
│   ├── docs-<version>/*.mdx    # the pages of a version (6, 5.25 … 5.11, 5.9 … 5.4, 4.2, 3.4)
│   └── partials/*.mdx          # referenced with <Render file="..." />
├── content.config.ts           # GENERATED - registers docs-<version> collections
├── versions.generated.mjs      # GENERATED - the sidebar/redirect registry
├── sidebar/<version>.mjs       # GENERATED from that version's mkdocs.yml nav
├── redirects/<version>.mjs     # GENERATED from that version's redirect stubs and redirect_maps
├── pages/
│   ├── <version>/[...slug].astro       # GENERATED route of a version
│   ├── <version>/[...slug]/index.md.ts # GENERATED markdown twin, /<version>/<slug>/index.md
│   ├── [...slug].astro, [...slug]/     # the empty primary collection
│   ├── [section]/llms.txt.ts           # per-version agent index, /<version>/llms.txt
│   ├── llms.txt.ts                     # ours, not the nimbus starter: /llms.txt (and its copy /index.md), one link for each version; no llms-full.txt.ts, on purpose
│   ├── robots.txt.ts, 404.astro
│   ├── site.webmanifest.ts             # the web app manifest, /site.webmanifest (SITE_TITLE, SITE_DESCRIPTION and the tokens)
├── layouts/                    # BaseLayout (head, fan art, AgentDirective), DocsLayout
├── lib/
│   ├── site.mjs                # STABLE_VERSIONS, PRERELEASES, DEPRECATED, versionBanner, llmsVersions, analytics, SITE_TITLE, SITE_DESCRIPTION, iconHead (the icon tags of the head)
│   ├── mkdocs-heading-ids.mjs  # the MkDocs heading ids
│   ├── version-sidebar.mjs     # the rail of one version
│   ├── design-checks.mjs       # copy of phalcon/tools/ in phalcon/assets: checks the design files (tests, scripts/update-tokens.mjs)
│   ├── design-refresh.mjs      # copy of phalcon/tools/ in phalcon/assets: refreshes the design files (scripts/update-tokens.mjs)
│   ├── site-nav.mjs            # the links of the shared nav (Header.astro, SiteLinks.astro)
│   ├── stars.mjs               # copy of phalcon/tools/ in phalcon/assets: the star count of the nav
│   └── cn.ts                   # Tailwind className merger
├── styles/                     # globals.css, prose.css, api.css (port of the MkDocs API styles); tokens.css, code-theme.json and common.css (the shared nav and footer) are copies from phalcon/assets
├── fanart.html                 # <head> comment, refreshed by the deploy workflow
└── footer.json, repositories.json  # copies from phalcon/assets: the footer links, the GitHub stars of the nav

public/assets/images/           # images, shared by all versions, referenced as /assets/images/...
public/favicon.*, apple-touch-icon.png, android-chrome-*.png  # copies of phalcon/favicons/ in phalcon/assets: the icons (scripts/update-tokens.mjs); nimbus writes the SVG tag
resources/nimbus/               # convert.py, its tests, templates, per-version overrides, parity.sh
resources/og/card.html          # the layout of the social cards (the cards of phalcon/assets), see README.md
scripts/                        # new-version.sh, update-nfr.mjs, changelog.mjs (the changelog pages), update-tokens.mjs (the design files), token-sources.mjs (the tokens that src/ uses), og-cards.mjs, render-og-cards.mjs, check-og.mjs (the social cards), check-icons.mjs (the icons)
```

**Do not edit a generated file.** `src/content.config.ts`, `src/versions.generated.mjs`, `src/sidebar/*`, `src/redirects/*` and `src/pages/<version>/*` are written by `resources/nimbus/convert.py`; the route files come from `resources/nimbus/templates/*.tpl`. Change the template or the converter, then run `convert.py --register` again:

```bash
docker run --rm -v "$PWD":/docs phalcon-docs-converter resources/nimbus/convert.py --register
```

## Writing docs

Frontmatter validates against `docsSchema` from `nimbus-docs/schemas`. Only `title` is required.

```mdx
---
title: My page
description: One-line summary.
---

Content. The H1 of the page comes from `title` - do not repeat it in the body.

## Section heading
```

Rules:

- **A component in `.mdx` must be PascalCase and listed in `src/components.ts`.** Registered today: `Aside`, `Card`, `CardGrid`, `PackageManagers`, `Render`, `Since`, `Step`, `Steps`, `TabItem`, `Tabs`. `nimbus-docs check` reports an unresolved component with a "did you mean" hint.
- **`:::note` / `:::tip` / `:::caution` / `:::danger` admonitions work in `.mdx` only.** nimbus does not rewrite them in `.md`.
- **Escape a bare `<`.** In MDX, `<` before an uppercase letter or a word that is not an HTML tag starts a component: write `&lt;`.
- **Partials go through `<Render file="<slug>" />`** and live in `src/content/partials/`. Never import an `.mdx` file directly.
- **Icons come from nimbus**: `<Icon name="ph:<glyph>" class="w-4 h-4" />`, imported from `@cloudflare/nimbus-docs/components/Icon.astro`. The set is Phosphor (`@iconify-json/ph`); glyphs: [phosphoricons.com](https://phosphoricons.com). `astro-icon` is not installed here.
- **Link inside the same version.** `/5.20/di/` from a 5.20 page. A link to another version is almost always a mistake; the linter suggests them, so read its suggestions before you apply one.
- **Keep `<AgentDirective />` in `BaseLayout.astro`.** It points agents at the markdown twin and at `/llms.txt`.

## Version markers

`docs-6` covers all the minors of v6. A text with no marker is correct for all of them. When a text needs a minor, start it with a marker:

| Marker | Shows | Use it for |
|---|---|---|
| `<Since v="6.1" />` | `6.1+` | A new class, method, option or section |
| `<Since v="6.1" type="changed" />` | `Changed in 6.1` | A behavior that gives a different result from the earlier minors |

- **A marker applies to the text that it starts.** Put it alone on a line below a heading (the full section), at the start of a paragraph or a sentence, or in a table row after the name.
- **Do not put a marker in a heading.** The anchor comes from the text of the heading.
- **A "changed" text gives both behaviors:** first the new one, then one sentence for the old one, for example "In 6.0, only the first field decided." Run the code of both versions before you write it.
- **A marker is not a changelog.** Do not write when or why the change was made, and do not link the issue or the pull request.
- **A bug fix gets a marker only when the reader gets a different result** from code that worked before, or when the old behavior can surprise a reader of the older version.
- **The API pages have no markers.**
- **A text for a minor that is not released stays off `master`:** a push to `master` publishes it. `pnpm test` fails for a marker with a version that is not in `src/data/releases.ts`.

The text of the marker, its Markdown form for `/<version>/<slug>/index.md` and the check are in `src/lib/since.mjs`. The component is `src/components/Since.astro`.

`CONSOLIDATED` in `src/lib/site.mjs` lists the old minors of `docs-6`, and `consolidatedRedirects()` sends their addresses to `/6/`. The git tag `docs-all-minors` has the pages of 6.0 and 6.1.

## Doing things

| Goal | Action |
|---|---|
| Correct a page | Edit `src/content/docs-<version>/<slug>.mdx`. Repeat for each version of v5 - nothing is shared. For v6, edit `docs-6` once. |
| Add a page | Create `src/content/docs-<version>/<slug>.mdx` **and** add it to `src/sidebar/<version>.mjs`. A page that no sidebar lists is built but never linked. |
| Add an image | Put it in `public/assets/images/content/` and reference `/assets/images/content/<file>`. |
| Add a partial | Create `src/content/partials/<slug>.mdx`, use `<Render file="<slug>" />`. |
| Cut a new version | For a minor of v5: `scripts/new-version.sh 5.20 5.21`, then set `STABLE_VERSIONS` or `PRERELEASES` in `src/lib/site.mjs` when it is published. A minor of v6 has no folder: add the text to `docs-6` with [version markers](#version-markers), and follow "Publish a release" in `README.md`. For a new major: `scripts/new-version.sh 6 7`, then delete the v6 markers from `docs-7`. |
| Publish a version | `STABLE_VERSIONS[0]` in `src/lib/site.mjs` is where `/` and `/latest/` lead and carries the "latest" tag. Stable versions show no banner; a version in `DEPRECATED` gets nimbus's deprecation banner and the Pagefind `status:deprecated` facet; every other version gets the caution banner from `versionBanner()`. |
| Refresh the NFR page | `docker run --rm -v "$PWD":/docs phalcon-docs pnpm run update-nfr` (writes it in every version). |
| Refresh the changelog pages | `docker run --rm -v "$PWD":/docs phalcon-docs pnpm run update-changelog` (writes `changelog.md` in every 5.x version and in 6). See [The changelog pages](#the-changelog-pages). |
| Convert a MkDocs version | `convert.py --version <v> --source <checkout>/docs --nav <checkout>/mkdocs.yml --skip-locale-redirects`, then `convert.py --register`. Every version is converted already; the converter stays for a branch still in MkDocs form. Replace a converted page by hand from `resources/nimbus/overrides/` (see its README). |
| Compare with the old site | `resources/nimbus/parity.sh <version>` - URLs and heading ids of `dist/<version>` against `gh-pages/<version>`. |
| Install a registry component | `pnpm exec nimbus-docs add <slug>`, then register it in `src/components.ts` if `.mdx` uses it. |
| Upgrade nimbus | Set the version in `package.json` and install. `pnpm exec nimbus-docs migrate --dry-run` lists the reviews since the version in `nimbus.json`. Do each one that applies, then `pnpm exec nimbus-docs migrate --yes`: the build stops until `nimbus.json` records the new version. Compare the build with the build before the upgrade, also the Markdown copies (`/<version>/<slug>/index.md`). `pnpm exec nimbus-docs outdated`, `diff <file>`, `add <slug> --overwrite` for the starter files and the registry components. |

## Verify before you claim

`lint:docs` and `test` are cheap and catch most of it; `pnpm build` is the real check and takes about seven minutes. A change to content needs at least:

```bash
docker run --rm -v "$PWD":/docs phalcon-docs pnpm lint:docs
```

To compile-check MDX without a full build, run `@mdx-js/mdx`'s `compile()` over the files you touched (strip the frontmatter first) - it reports every error at once in seconds. `@mdx-js/mdx` is a transitive dependency, so import it from `node_modules/.pnpm/@mdx-js+mdx@<version>/...`.

`pnpm exec nimbus-docs check --json` runs the environment, structural, authoring and type checks build-free and returns findings with fixes. Its notes about `head`, `versions` and `sidebar` are expected here: those config fields are computed, so only a build validates them.

## The changelog pages

`scripts/changelog.mjs` writes `src/content/docs-<version>/changelog.md` for each 5.x version and for 6. The sources are in `CHANGELOG` in `src/lib/site.mjs`: `CHANGELOG-5.0.md` of cphalcon (branch `master`, which has only released versions) for 5.x, and `CHANGELOG.md` of phalcon (branch `v6.0.x`) for 6. The script gets them from GitHub. When it cannot get one file, or a file has no release, it stops and changes no page. A release that is not out is not shown: a release named `Unreleased`, or a heading with no date, for example `(2026-xx-xx)`. 4.2 and 3.4 have no changelog page.

Each release goes to one folder of its major: the newest folder that is not newer than the release, else the oldest folder of that major. So 5.0.0-5.3.x go to 5.4, 5.10.x goes to 5.9, and a 5.x release with no folder yet goes to the newest 5.x folder. `docs-6` is the only folder of v6, so it gets all the 6.x releases. The parser and the page functions are the same as in the docs of crest (`crest/docs/scripts/changelog.mjs`): make a fix in both. The tests are in `scripts/changelog.test.mjs`.

The pages are `.md`, not `.mdx`: a `<` or a `{` in an entry cannot break the build, and the nimbus lint does not read them. Do not edit a page: change the changelog of cphalcon or phalcon. The deploy workflow writes the pages again before each build, from the files on GitHub, and publishes them. It does not commit them. So the push to `master` after a release (for example the push that changes the versions in `src/lib/site.mjs`) publishes the new release. The pages in git can be older than the live site: run the script (see [Doing things](#doing-things)) to see the new pages with `./serve`. `scripts/new-version.sh` deletes the page that it copies: run `pnpm run update-changelog` to write the page of the new version. The sidebar item "Home → Changelog → Current Version" links `/<version>/changelog/`; the sidebar shows it only when the page exists.

## Deployment

A push to `master` runs `.github/workflows/deploy-documents.yml`: install → `update-nfr` → `update-changelog` (see [The changelog pages](#the-changelog-pages)) → get the shared design tools (`src/lib/design-checks.mjs`, `src/lib/design-refresh.mjs`, `src/lib/stars.mjs`) from `phalcon/assets` → refresh `src/styles/tokens.css`, `src/styles/code-theme.json`, `src/styles/common.css`, `src/footer.json`, `src/repositories.json` and the icons in `public/` from `phalcon/assets` (`scripts/update-tokens.mjs`) → `test` → refresh `src/fanart.html` from `phalcon/assets` → `build` → publish `dist/` to the branch named by `DEPLOY_BRANCH` (`production`), which Cloudflare Pages serves → point the `/latest/` redirect rule at `STABLE_VERSION`. The `gh-pages` branch holds the last MkDocs deployment as the rollback: point the Pages production branch back at it.

## Don't

- Edit a generated file - change the converter or the template and re-register.
- Move a page or reword a heading without a reason: both break links that already exist.
- Add a component under `src/components/ui/` by hand when the nimbus registry has it - use   `nimbus-docs add` so its dependencies resolve.
- Import an `.mdx` file directly - use `<Render file="..." />`.
- Attach remark/rehype plugins through `mdx({ remarkPlugins })`: Sätteri drops them silently.  Heading and table transforms go in `markdown.hastPlugins` in `astro.config.ts`.
- Remove `<AgentDirective />` unless asked.
- Use a component in `.mdx` without adding it to `src/components.ts`.
- Run a build while `./serve` is running.
- Type a color in `src/`: use a token (`var(--nb-…)`, `var(--ph-…)`, `var(--code-…)`). `pnpm test` fails on a typed color.
- Edit `src/styles/tokens.css`, `src/styles/code-theme.json`, `src/styles/common.css`, `src/footer.json`, `src/repositories.json`, `src/lib/stars.mjs` or the icons in `public/` (`favicon.*`, `apple-touch-icon.png`, `android-chrome-*.png`): they are copies; change them in phalcon/assets.
