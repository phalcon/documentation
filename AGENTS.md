# The Phalcon documentation site

The site is in `docs/`. It is built with the Phalcon docs kit ([`@phalcon/docs-kit`](https://github.com/phalcon/assets/tree/master/docs-kit), a folder of phalcon/assets), on Astro and [nimbus-docs](https://nimbus-docs.com). The kit has the components, the layouts, the styles, the shared routes, the scripts and the `docs-kit` command. This repository has the pages, the sidebars, the values of the site and the parts that only this site has. Read the README of the kit before a change that is not in a page: it lists the files of a site, the values, the extension file and the commands.

This site replaced a MkDocs site. Two properties of that site are kept and must stay kept:

- **URLs.** Every page lives at `/<version>/<slug>/`, as before.
- **Heading anchors.** `docs/src/lib/mkdocs-heading-ids.mjs` gives each heading the id that Python-Markdown gave it. Change the text of a heading and its anchor changes with it, which breaks every link that points to it.

`README.md` is the description for people. This file is the description for agents.

## No tooling on the host

Every command runs in the `phalcon-docs` image. `docs/serve` builds the image if it does not exist, installs the packages and starts the dev server at http://localhost:4321. The other commands, from the root of the repository:

```bash
docker run --rm -v "$PWD":/repo -w /repo/docs -e TMPDIR=/repo/docs/.tmp phalcon-docs pnpm <command>
```

| Command | Does |
|---|---|
| `pnpm install` | Installs the packages. Run it one time after a clone, and after a change of the kit version. |
| `pnpm build` | Builds `docs/dist/`, in about 100 seconds. It gets the changelog files from GitHub. |
| `pnpm lint:docs` | The frontmatter and the internal links. It does not check anchors. |
| `pnpm test` | The checks of the kit, and the tests in `docs/src/lib/`. |
| `pnpm typecheck` | `astro check`. |
| `pnpm exec docs-kit nimbus check` | The preflight of nimbus, with no build. |

Stop `docs/serve` before a build: both use the `docs/.astro/` cache. After you rename or delete a content file, remove the old content cache first: `rm -rf docs/.astro docs/node_modules/.astro`.

## One collection per version

There is no shared content. Each documentation version is a content collection of its own, and a correction applies only to the version whose file you edit. v5 and v6 have one collection each for all their minors, `docs-5` and `docs-6`, with [version markers](#version-markers). The primary `docs` collection stays empty (one `draft: true` placeholder) so that no page lives at an unversioned URL.

These files are edited here:

```
docs/
├── package.json                    # the version of the kit, mermaid, the port
├── public/assets/images/           # images, shared by all versions, referenced as /assets/images/...
└── src/
    ├── content/docs-<version>/     # the pages of a version (6, 5, 4.2, 3.4)
    ├── sidebar/<version>.mjs       # the navigation of a version
    ├── redirects/<version>.mjs     # the old addresses of a version, and their pages of today
    ├── data/releases.ts            # the release history: a version marker needs its minor here
    ├── components/api/             # the components of the API pages
    ├── components/release-history/ # the table of the `releases` pages
    ├── scripts/mermaid.ts          # draws the ```mermaid diagrams in the browser
    ├── styles/                     # api.css, mermaid.css, releases.css
    └── lib/
        ├── site.mjs                # the values: the versions, the texts, the changelog files
        ├── extend.mjs              # the extension: it gives the parts of this list to the kit
        ├── redirects.mjs           # the rules of `_redirects` that only this site has
        ├── api-item.mjs, api-item-markdown.mjs   # the API rows, in the pages and in the Markdown copies
        ├── mkdocs-heading-ids.mjs  # the MkDocs heading ids
        ├── mermaid-fence.ts, slashless-links.ts   # the ```mermaid fences, the links with no end slash
        ├── update-nfr.mjs          # the feature request page
        └── *.test.mjs              # the tests of these files
```

All other files of `docs/` are not edited here. The README of the kit has the full list:

- **Synced files** (`astro.config.ts`, `nimbus.json`, `pnpm-workspace.yaml`, `serve`, `tsconfig.json`): `docs-kit sync` writes them.
- **Copies of phalcon/assets** (`tokens.css`, `code-theme.json`, `common.css`, `footer.json`, `repositories.json`, `sponsors.json`, `fanart.html`, `design-checks.mjs`, `design-refresh.mjs`, `stars.mjs`, and in `public/` the icons and `falcon.svg`): change them in phalcon/assets. Each deploy gets them again.
- **Generated files** (`src/components.ts`, `src/content.config.ts`, `src/versions.generated.mjs`, `src/pages/`, the two `changelog.md`): git ignores them. `docs-kit register` and `docs-kit changelog` write them before each build.

A change of a component, a layout, a style or a script of the kit goes into the kit. A part that only this site needs goes into this repository, and into `extend.mjs`.

## Writing docs

Only `title` is required in the frontmatter.

```mdx
---
title: My page
description: One-line summary.
---

Content. The H1 of the page comes from `title` - do not repeat it in the body.

## Section heading
```

Rules:

- **A component in `.mdx` needs no import, but the site must know it.** The components are the ones of the kit (`Aside`, `Card`, `CardGrid`, `PackageManagers`, `Render`, `Since`, `Sponsors`, `Step`, `Steps`, `TabItem`, `Tabs`) and the ones in `components` of `extend.mjs` (the `Api*` components and `SourceLink` for the API pages, `ReleaseHistory`). `docs-kit nimbus check` reports an unknown component with a "did you mean" hint.
- **`:::info` / `:::warning` / `:::danger` / `:::tip` / `:::note` / `:::caution` admonitions work in `.mdx` only.** nimbus does not rewrite them in `.md`.
- **Escape a bare `<`.** In MDX, `<` before an uppercase letter or a word that is not an HTML tag starts a component: write `&lt;`.
- **Partials go through `<Render file="<slug>" />`** and live in `docs/src/content/partials/`. Never import an `.mdx` file directly.
- **Link inside the same version.** `/5/di/` from a v5 page. A link to another version is almost always a mistake; the linter suggests them, so read its suggestions before you apply one.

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
- **A text for a minor that is not released stays off `master`:** a push to `master` publishes it. `pnpm test` fails for a marker with a version that is not in `docs/src/data/releases.ts`.

The component, the text of the marker and its Markdown form for `/<version>/<slug>/index.md` are in the kit. The test that each marker names a released minor is in `docs/src/lib/site-files.test.mjs`.

`CONSOLIDATED` in `docs/src/lib/redirects.mjs` lists the old minors of `docs-5` and `docs-6`, and `consolidatedRedirects()` sends their addresses to `/5/` and `/6/`. The git tag `docs-all-minors` has the old folders of the minors.

## Doing things

| Goal | Action |
|---|---|
| Correct a page | Edit `docs/src/content/docs-<version>/<slug>.mdx`. Nothing is shared: if v5 and v6 have the same error, edit `docs-5` and `docs-6`. |
| Add a page | Create `docs/src/content/docs-<version>/<slug>.mdx` **and** add it to `docs/src/sidebar/<version>.mjs`. A page that no sidebar lists is built but never linked. |
| Move or delete a page | Add its old address to `docs/src/redirects/<version>.mjs`. |
| Add an image | Put it in `docs/public/assets/images/content/` and reference `/assets/images/content/<file>`. |
| Add a partial | Create `docs/src/content/partials/<slug>.mdx`, use `<Render file="<slug>" />`. |
| Add a component, a style or a script of this site | Create the file in `docs/src/components/`, `docs/src/styles/` or `docs/src/scripts/`, and name it in `docs/src/lib/extend.mjs`. |
| Start a new version | A minor has no folder: add the text to `docs-5` or `docs-6` with [version markers](#version-markers), and follow "Publish a release" in `README.md`. For a new major, follow "Start a new version" in `README.md`. |
| Publish a version | `STABLE_VERSIONS[0]` in `docs/src/lib/site.mjs` is where `/` and `/latest/` lead and carries the "latest" tag. Stable versions show no banner; a version in `DEPRECATED` gets the deprecation banner; every other version gets the caution banner. |
| Refresh the feature request page | `pnpm run update-nfr` (writes it in every version that has it). The build of a deploy also does it, and commits nothing. |
| Change the kit version | Set the address of the new release in `docs/package.json`, run `pnpm install` and `pnpm exec docs-kit sync`, and set the commit and the version of the same tag in `.github/workflows/docs.yml`. `pnpm test` checks that the two versions are the same. Compare the build with the build before the change. |

## Verify before you claim

`lint:docs` and `test` are cheap and catch most of it; `pnpm build` is the real check. A change to content needs at least `pnpm lint:docs` and `pnpm test`. Only `test` finds a wrong version marker.

The site compiles MDX with `satteri` (through `@astrojs/mdx`), not with `@mdx-js/mdx`. `lint:docs` parses each page with `satteri` in seconds: a page that does not parse gives the error `nimbus/mdx-syntax`, with the line and the column in the message. It shows only the first error of a page, so run it again after a correction.

## The changelog pages

`docs-kit changelog` writes `changelog.md` in `docs-5` and `docs-6` before each build. git ignores the two pages. The sources are in `CHANGELOG` in `docs/src/lib/site.mjs`: `CHANGELOG-5.0.md` of cphalcon (branch `master`, which has only released versions) for 5, and `CHANGELOG-6.0.md` of phalcon (branch `v6.0.x`) for 6. 4.2 and 3.4 have no changelog page.

- To change an entry, change the changelog of cphalcon or phalcon. The next deploy shows it: a push to `master`, a run by hand, or the run of each Monday.
- A release that is not out is not shown: a release named `Unreleased`, or a heading with no date, for example `(2026-xx-xx)`.
- When GitHub does not give a file, or a file has no release, the deploy stops and the live site stays. On a computer that has the pages of an earlier run, the build keeps them and gives a warning.
- When the changelog of a new major has a release with a date, add the major to `CHANGELOG`. Do not add it before: the build stops for a file with no release.

## Deployment

A push to `master` that changes `docs/` runs `.github/workflows/docs.yml`. It calls the shared docs workflow of phalcon/assets, which gets the live copies, runs the checks and the tests, builds the site, renders the social cards, and publishes `dist/` to the branch `production`, which Cloudflare Pages serves. A pull request runs the same steps, but does not publish. The workflow also runs each Monday, for the changelog pages and the feature request page. The `gh-pages` branch holds the last MkDocs deployment as the rollback: point the Pages production branch back at it.

## Don't

- Edit a synced file, a generated file or a copy of phalcon/assets.
- Move a page or reword a heading without a reason: both break links that already exist.
- Import an `.mdx` file directly - use `<Render file="..." />`.
- Import a generated file in `extend.mjs` or in a file that it imports: `docs-kit register` reads them before it writes the generated files.
- Run a build while `docs/serve` is running.
- Type a color in `docs/src/`: use a token (`var(--nb-…)`, `var(--ph-…)`, `var(--code-…)`). `pnpm test` fails on a typed color.
