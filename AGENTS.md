# The Phalcon documentation site

Astro + [nimbus-docs](https://nimbus-docs.com). The `@cloudflare/nimbus-docs` package supplies the content schemas, the sidebar/TOC/breadcrumb helpers, the MDX→markdown route, the build hooks and the `nimbus-docs` CLI. Everything in `src/` belongs to this repository.

This site replaces a MkDocs site. Two properties of that site are kept and must stay kept:

- **URLs.** Every page lives at `/<version>/<slug>/`, as before.
- **Heading anchors.** `src/lib/mkdocs-heading-ids.mjs` gives each heading the id that Python-Markdown gave it. Change the text of a heading and its anchor changes with it, which breaks every link that points to it.

`README.md` is the description for people. This file is the description for agents.

## No tooling on the host

Every command runs in the `phalcon-docs` image (node 26, pnpm 10, `WORKDIR /docs`). Build it with `docker build -t phalcon-docs resources/docker` if it does not exist. The converter has its own image: `docker build -t phalcon-docs-converter resources/docker/converter`.

```bash
./serve                                                        # dev server, http://localhost:4321
docker run --rm -v "$PWD":/docs phalcon-docs pnpm build         # dist/, about 80 seconds
docker run --rm -v "$PWD":/docs phalcon-docs pnpm lint:docs     # frontmatter + internal links
docker run --rm -v "$PWD":/docs phalcon-docs pnpm test          # unit tests of src/lib and scripts
docker run --rm -v "$PWD":/docs phalcon-docs pnpm typecheck     # astro check
docker run --rm -v "$PWD":/docs phalcon-docs pnpm exec nimbus-docs check   # build-free preflight
docker run --rm -v "$PWD":/docs phalcon-docs-converter -m unittest resources/nimbus/test_convert.py
```

Stop `./serve` before a build: both use the `.astro/` cache. After renaming or deleting content files, remove the stale content-layer cache first: `rm -rf .astro node_modules/.astro`.

## One collection per version

There is no shared content. Each documentation version is a content collection of its own, and a correction applies only to the version whose file you edit. v5 and v6 have one collection each for all their minors, `docs-5` and `docs-6`, with [version markers](#version-markers). The primary `docs` collection stays empty (one `draft: true` placeholder) so that no page lives at an unversioned URL.

```
src/
├── components.ts               # MDX globals registry - a component used in .mdx must be listed here
├── components/                 # AgentDirective, Header (the shared nav), Footer (the shared footer), SiteLinks (the links of the nav in the drawer), Since (the version markers), Render + ui/<slug>/ (registry components)
├── content/
│   ├── docs/index.mdx          # placeholder only - the primary collection is empty on purpose
│   ├── docs-<version>/*.mdx    # the pages of a version (6, 5, 4.2, 3.4)
│   └── partials/*.mdx          # referenced with <Render file="..." />
├── data/releases.ts            # the release history: a version marker needs its minor here
├── content.config.ts           # GENERATED - registers docs-<version> collections
├── versions.generated.mjs      # GENERATED - the sidebar/redirect registry
├── sidebar/<version>.mjs       # from the conversion of that version's mkdocs.yml nav, edit by hand
├── redirects/<version>.mjs     # from the conversion of that version's redirect stubs and redirect_maps, edit by hand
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
│   ├── since.mjs               # the version markers: the text, the Markdown form, the check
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

**Do not edit a generated file.** `src/content.config.ts`, `src/versions.generated.mjs` and `src/pages/<version>/*` are written by `resources/nimbus/convert.py`; the route files come from `resources/nimbus/templates/*.tpl`. Change the template or the converter, then run `convert.py --register` again:

```bash
docker run --rm -v "$PWD":/docs phalcon-docs-converter resources/nimbus/convert.py --register
```

`--register` does not write `src/sidebar/<version>.mjs` and `src/redirects/<version>.mjs`. They came from the conversion of the MkDocs versions: edit them by hand, although their first line says "Do not edit".

## Writing docs

Frontmatter validates against `docsSchema` from `@cloudflare/nimbus-docs/schemas`. Only `title` is required.

```mdx
---
title: My page
description: One-line summary.
---

Content. The H1 of the page comes from `title` - do not repeat it in the body.

## Section heading
```

Rules:

- **A component in `.mdx` must be PascalCase and listed in `src/components.ts`.** The `Api*` components and `SourceLink` are for the API pages. `nimbus-docs check` reports an unresolved component with a "did you mean" hint.
- **`:::info` / `:::warning` / `:::danger` / `:::tip` / `:::note` / `:::caution` admonitions work in `.mdx` only.** nimbus does not rewrite them in `.md`.
- **Escape a bare `<`.** In MDX, `<` before an uppercase letter or a word that is not an HTML tag starts a component: write `&lt;`.
- **Partials go through `<Render file="<slug>" />`** and live in `src/content/partials/`. Never import an `.mdx` file directly.
- **Icons come from nimbus**: `<Icon name="ph:<glyph>" class="w-4 h-4" />`, imported from `@cloudflare/nimbus-docs/components/Icon.astro`. The set is Phosphor (`@iconify-json/ph`); glyphs: [phosphoricons.com](https://phosphoricons.com). `astro-icon` is not installed here.
- **Link inside the same version.** `/5/di/` from a v5 page. A link to another version is almost always a mistake; the linter suggests them, so read its suggestions before you apply one.
- **Keep `<AgentDirective />` in `BaseLayout.astro`.** It points agents at the markdown twin and at `/llms.txt`.

## Version markers

`docs-5` covers all the minors of v5, from 5.0, and `docs-6` all the minors of v6. A text with no marker is correct for all of them. When a text needs a minor, start it with a marker:

| Marker | Shows | Use it for |
|---|---|---|
| `<Since v="6.1" />` | `6.1+` | A new class, method, option or section |
| `<Since v="6.1" type="changed" />` | `Changed in 6.1` | A behavior that gives a different result from the earlier minors |

- **A marker applies to the text that it starts.** Put it alone on the first line of a page (the full page), alone on a line below a heading (the full section), at the start of a paragraph or a sentence, or in a table row or a list item directly after the name (the full row or item). At the start of a paragraph or a sentence, it ends with the paragraph and with the example, the list or the table that the paragraph introduces: put advice that is for all the minors into its own paragraph.
- **Use one marker for the largest text that needs it,** with no second marker inside for the same minor. A page or a section gets one marker only if all its contents need that minor. Do not put more than two markers in one paragraph. A feature that came in one minor and changed in a later one has two markers: `5.13+` at the section, and `Changed in 5.21` at the sentence.
- **Do not put a marker in a heading.** The anchor comes from the text of the heading.
- **A "changed" text gives both behaviors:** first the new one, then one sentence for the old one. In v5, the sentence starts with "Before 5.21,". In v6, it starts with "In 6.0," for a change of 6.1, for example "In 6.0, only the first field decided.", and with "Before 6.2," for a change of 6.2. Before you write it, run the code of the newest release, and run or read the code of the old one.
- **"Before 5.21," is a statement about all the minors from 5.0 to 5.20.** If the old behavior is only in some of them, give the range: "Before 5.21 (5.4 to 5.20), ...". If the old behavior changed more than one time, write one sentence for each step: "Before 5.9 (5.5 to 5.8), ... Before 5.5, ...".
- **Do not write about a version with no marker,** for example with "previously", "now", "no longer" or "until now". If a reader can still meet a removed item, its text gets a "changed" marker.
- **The changelog and the source of the release tags decide the minor.** The source decides when the two do not agree. The marker names the minor also for a change in a patch release: 5.14.2 gives `5.14`. If a protection came in a patch release, the marker keeps the minor, and the text names the patch release from which the reader is protected. In cphalcon, the Zephir source of a tag (`phalcon/`), its C code (`ext/phalcon/`) and the published package can be different, for example for 5.7.0.
- **An interface that a reader implements can change its signature in a minor without a line in the changelog.** Compare the interface in the two tags: a class with the old signature can stop with a fatal error.
- **Search all the guides for the same class, method, option or event.** A change is often on more than one page, for example on `cache` and `storage`.
- **Run a changed example on the newest release as it is on the page.** If the example protects something (a login, a role, a token, an upload), run it also with the case that must be refused.
- **A marker is not a changelog.** Do not write when or why the change was made, and do not link the issue or the pull request.
- **A bug fix gets a marker only when the reader gets a different result** from code that worked before, or when the old behavior can surprise a reader of the older version.
- **The API pages, `upgrade.mdx` and `changelog.md` have no markers.**
- **A text for a minor that is not released stays off `master`:** a push to `master` publishes it. `pnpm test` fails for a marker with a version that is not in `src/data/releases.ts`.

The text of the marker, its Markdown form for `/<version>/<slug>/index.md` and the check are in `src/lib/since.mjs`. The component is `src/components/Since.astro`.

`CONSOLIDATED` in `src/lib/site.mjs` lists the old minors of `docs-5` and `docs-6`, and `consolidatedRedirects()` sends their addresses to `/5/` and `/6/`. The git tag `docs-all-minors` has the old folders of the minors.

## Doing things

| Goal | Action |
|---|---|
| Correct a page | Edit `src/content/docs-<version>/<slug>.mdx`. Nothing is shared: if v5 and v6 have the same error, edit `docs-5` and `docs-6`. |
| Add a page | Create `src/content/docs-<version>/<slug>.mdx` **and** add it to `src/sidebar/<version>.mjs`. A page that no sidebar lists is built but never linked. |
| Add an image | Put it in `public/assets/images/content/` and reference `/assets/images/content/<file>`. |
| Add a partial | Create `src/content/partials/<slug>.mdx`, use `<Render file="<slug>" />`. |
| Cut a new version | A minor has no folder: add the text to `docs-5` or `docs-6` with [version markers](#version-markers), and follow "Publish a release" in `README.md`. For a new major: `scripts/new-version.sh 6 7`, then delete the v6 markers from `docs-7`, and set `STABLE_VERSIONS` or `PRERELEASES` in `src/lib/site.mjs` when it is published. For its changelog page, see [The changelog pages](#the-changelog-pages). |
| Publish a version | `STABLE_VERSIONS[0]` in `src/lib/site.mjs` is where `/` and `/latest/` lead and carries the "latest" tag. Stable versions show no banner; a version in `DEPRECATED` gets nimbus's deprecation banner and the Pagefind `status:deprecated` facet; every other version gets the caution banner from `versionBanner()`. |
| Refresh the NFR page | `docker run --rm -v "$PWD":/docs phalcon-docs pnpm run update-nfr` (writes it in every version). |
| Refresh the changelog pages | `docker run --rm -v "$PWD":/docs phalcon-docs pnpm run update-changelog` (writes `changelog.md` in `docs-5` and `docs-6`). See [The changelog pages](#the-changelog-pages). |
| Convert a MkDocs version | `convert.py --version <v> --source <checkout>/docs --nav <checkout>/mkdocs.yml --skip-locale-redirects`, then `convert.py --register`. Every version is converted already; the converter stays for a branch still in MkDocs form. Replace a converted page by hand from `resources/nimbus/overrides/` (see its README). |
| Compare with the old site | `resources/nimbus/parity.sh <version>` - URLs and heading ids of `dist/<version>` against `gh-pages/<version>`. Only for 4.2 and 3.4: `gh-pages` has the minors of v5 and v6 in separate folders. |
| Install a registry component | `pnpm exec nimbus-docs add <slug>`, then register it in `src/components.ts` if `.mdx` uses it. |
| Upgrade nimbus | Set the version in `package.json` and install. `pnpm exec nimbus-docs migrate --dry-run` lists the reviews since the version in `nimbus.json`. Do each one that applies, then `pnpm exec nimbus-docs migrate --yes`: the build stops until `nimbus.json` records the new version. Compare the build with the build before the upgrade, also the Markdown copies (`/<version>/<slug>/index.md`). `pnpm exec nimbus-docs outdated`, `diff <file>`, `add <slug> --overwrite` for the starter files and the registry components. `outdated` shows `AGENT.md` as `deleted`, because our file is `AGENTS.md`. Do not add it again: `diff AGENT.md` shows the changes of the starter, and the parts that apply go into `AGENTS.md`. |

## Verify before you claim

`lint:docs` and `test` are cheap and catch most of it; `pnpm build` is the real check and takes about 80 seconds. A change to content needs at least these two commands. Only `test` finds a wrong version marker:

```bash
docker run --rm -v "$PWD":/docs phalcon-docs pnpm lint:docs
docker run --rm -v "$PWD":/docs phalcon-docs pnpm test
```

The site compiles MDX with `satteri` (through `@astrojs/mdx`), not with `@mdx-js/mdx`. `lint:docs` parses each page with `satteri` in seconds: a page that does not parse gives the error `nimbus/mdx-syntax`, with the line and the column in the message. It shows only the first error of a page, so run it again after a correction.

`pnpm exec nimbus-docs check --json` runs the environment, structural, authoring and type checks build-free and returns findings with fixes. Its notes about `head`, `versions` and `sidebar` are expected here: those config fields are computed, so only a build validates them.

## The changelog pages

`scripts/changelog.mjs` writes `changelog.md` in `src/content/docs-5` and `src/content/docs-6`. The sources are in `CHANGELOG` in `src/lib/site.mjs`: `CHANGELOG-5.0.md` of cphalcon (branch `master`, which has only released versions) for 5, and `CHANGELOG.md` of phalcon (branch `v6.0.x`) for 6. The script gets them from GitHub. When it cannot get one file, or a file has no release, it stops and changes no page. A release that is not out is not shown: a release named `Unreleased`, or a heading with no date, for example `(2026-xx-xx)`. 4.2 and 3.4 have no changelog page.

Each release goes to the folder of its major: `docs-5` gets all the 5.x releases, and `docs-6` all the 6.x releases. The parser and the page functions are the same as in the docs kit of phalcon/assets (`docs-kit/scripts/changelog.mjs`): make a fix in both. The tests are in `scripts/changelog.test.mjs`.

The pages are `.md`, not `.mdx`: a `<` or a `{` in an entry cannot break the build, and the nimbus lint does not read them. Do not edit a page: change the changelog of cphalcon or phalcon. The deploy workflow writes the pages again before each build, from the files on GitHub, and publishes them. It does not commit them. So the push to `master` after a release (for example the push that adds it to `src/data/releases.ts`) publishes the new release. The pages in git can be older than the live site: run the script (see [Doing things](#doing-things)) to see the new pages with `./serve`. `scripts/new-version.sh` deletes the page that it copies. When the changelog of the new major has a release with a date, add the major to `CHANGELOG` in `src/lib/site.mjs`, then run `pnpm run update-changelog`. Do not add it before: the script stops for a file with no release, and the deploy stops with it. Until then, take the link to the changelog out of `introduction.mdx` of the new folder. The sidebar item "Home → Changelog → All Versions" links `/<version>/changelog/`; the sidebar shows it only when the page exists.

## Deployment

A push to `master` runs `.github/workflows/deploy-documents.yml`: install → `update-nfr` → `update-changelog` (see [The changelog pages](#the-changelog-pages)) → get the shared design tools (`src/lib/design-checks.mjs`, `src/lib/design-refresh.mjs`, `src/lib/stars.mjs`) from `phalcon/assets` → refresh `src/styles/tokens.css`, `src/styles/code-theme.json`, `src/styles/common.css`, `src/footer.json`, `src/repositories.json` and the icons in `public/` from `phalcon/assets` (`scripts/update-tokens.mjs`) → `test` → refresh `src/fanart.html` and `src/sponsors.json` from `phalcon/assets` → `build` → render the social cards (`scripts/render-og-cards.mjs`) → check the social cards and the icons (`scripts/check-og.mjs`, `scripts/check-icons.mjs`) → publish `dist/` to the branch named by `DEPLOY_BRANCH` (`production`), which Cloudflare Pages serves. The build writes `dist/_redirects`, which sends `/latest/` to `STABLE_VERSION`. A pull request runs the same steps, but does not publish. The `gh-pages` branch holds the last MkDocs deployment as the rollback: point the Pages production branch back at it.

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
