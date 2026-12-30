<p align="center"><a href="https://docs.phalcon.io" target="_blank">
    <img src="https://assets.phalcon.io/phalcon/images/svg/phalcon-logo-transparent-black.svg" height="100" alt="Phalcon"/>
</a></p>

Official [Phalcon][0] documentation website.

## Documentation
* Official documentation is [located here][1]

## How it is built

The site is in `docs/`. It is built with the [Phalcon docs kit](https://github.com/phalcon/assets/tree/master/docs-kit), the shared base of the Phalcon documentation sites, on [Astro](https://astro.build) and [nimbus-docs](https://nimbus-docs.com). The kit has the components, the layouts, the styles and the scripts. Its README lists the files of a site and the `docs-kit` commands. Every documentation version is a content collection of its own. v5 and v6 have one collection each for all their minors (`5` and `6`):

| Path in `docs/` | Purpose |
|---|---|
| `src/content/docs-<version>/` | The pages of a version (MDX) |
| `src/sidebar/<version>.mjs` | The navigation of a version |
| `src/redirects/<version>.mjs` | The redirects of a version (old URLs) |
| `src/lib/site.mjs` | The values of the site: stable releases, pre-releases, deprecated versions, the changelog files, analytics |
| `src/lib/extend.mjs` | The parts that only this site has: the components of the API pages, the release history, the diagrams, the redirects |
| `src/data/releases.ts` | The release history, shared by the `releases` page of every version |
| `public/assets/images/` | Images, shared by all versions |

All tooling runs in Docker; nothing needs to be installed on the host.

### Local preview

```bash
docs/serve            # http://localhost:4321 (builds the image and installs on first run)
```

Stop the preview before a build: both use the `docs/.astro/` cache.

### Build, lint, test

From the root of the repository:

```bash
docker run --rm -v "$PWD":/repo -w /repo/docs -e TMPDIR=/repo/docs/.tmp phalcon-docs pnpm install
docker run --rm -v "$PWD":/repo -w /repo/docs -e TMPDIR=/repo/docs/.tmp phalcon-docs pnpm build        # docs/dist/
docker run --rm -v "$PWD":/repo -w /repo/docs -e TMPDIR=/repo/docs/.tmp phalcon-docs pnpm lint:docs    # links and frontmatter
docker run --rm -v "$PWD":/repo -w /repo/docs -e TMPDIR=/repo/docs/.tmp phalcon-docs pnpm test
```

### Start a new version

A minor of v5 or v6 has no folder of its own. Add its text to `docs/src/content/docs-5/` or `docs/src/content/docs-6/`, with a marker that shows the version that the text needs: `<Since v="5.21" />`. The rules are in `AGENTS.md`, "Version markers".

`docs-kit new-version` is only for a new major. Use only the number of the major:

```bash
docker run --rm -v "$PWD":/repo -w /repo/docs -e TMPDIR=/repo/docs/.tmp phalcon-docs pnpm exec docs-kit new-version 6 7
```

Then, for the new folder `docs/src/content/docs-7/`:

1. Delete `changelog.md`: it is a copy of the page of v6, and git ignores it. Take the link to the changelog out of `introduction.mdx`
2. Delete the v6 markers, with their sentences about the older minors ("In 6.0,", "Before 6.2,"): `pnpm test` fails for a marker of a different major
3. Set `STABLE_VERSIONS` (or `PRERELEASES`) in `docs/src/lib/site.mjs` when the version is published. The first entry of `STABLE_VERSIONS` is where `/` and `/latest/` lead
4. When the changelog of the major has a release with a date, add the major to `CHANGELOG` in the same file, and put the link back into `introduction.mdx`. The build then writes the changelog page

### Publish a release

The `releases` page of every version reads `docs/src/data/releases.ts`, so one entry serves all of them. Take the date from the changelog, not from the git tag: some tags are a day away from the release, and some releases have no tag.

```bash
grep -m1 '5\.21\.0' ../cphalcon/CHANGELOG-5.0.md    # 5.x
grep -m1 '6\.1\.0'  ../phalcon/CHANGELOG-6.0.md     # 6.x
```

For a new minor of v5 or v6, 5.26 or 6.2 for example:

1. Add the release to the end of `docs/src/data/releases.ts`. If a 5.x and a 6.x release have the same date, the 5.x release comes last: the page shows the last entry as the latest release
2. Move `status: "maintained"` to the newest 5.x release that is not the last entry
3. Merge the text for the minor, with its markers, into `docs/src/content/docs-5/` or `docs/src/content/docs-6/`. The markers need the entry of step 1, or `pnpm test` fails
4. Add the section "Upgrading from v5.25 to v5.26" (or "Upgrading from v6.1 to v6.2") to `upgrade.mdx` of the same folder. In `docs-5`, correct also the link to the newest section at the top of the page
5. For a minor of v6, correct the line "**Phalcon v6** currently" in `tutorial-invo.mdx` and `tutorial-vokuro.mdx`, in `docs-5` and in `docs-6`

`STABLE_VERSIONS` does not change, and `docs-kit new-version` is not necessary.

For a major that leaves pre-release, 7.0 for example:

1. Add `{ version: "7.0", date: "...", php: "..." }` to `docs/src/data/releases.ts`
2. Add `"7"` to `STABLE_VERSIONS` and delete it from `PRERELEASES`, in `docs/src/lib/site.mjs`

The 7.0 previews then leave the page on their own: a preview is shown only while its major version has no stable release. Their entries can stay in the file or go, and the page is the same either way.

### Deployment

A push to `master` that changes `docs/` builds the site and publishes it to the branch `production`, which Cloudflare Pages serves. `.github/workflows/docs.yml` calls the shared docs workflow of [phalcon/assets](https://github.com/phalcon/assets). The workflow also runs each Monday: it gets the changelog files of cphalcon and phalcon and the feature request list again. The workflow needs no secret other than the `GITHUB_TOKEN` of the run.

The `gh-pages` branch holds the last MkDocs deployment as the rollback: to roll back, point the Cloudflare Pages production branch at `gh-pages`.

The build writes `_redirects`: `/`, `/latest` and `/latest/*` lead to the first entry of `STABLE_VERSIONS`, so a deploy moves them with no Cloudflare rule and no secret. The rules that only this site has are in `docs/src/lib/redirects.mjs`.

### Colors, nav, footer and social cards

These parts come from the docs kit and from [phalcon/assets](https://github.com/phalcon/assets), the same as on the other Phalcon sites. See the [README of the kit](https://github.com/phalcon/assets/tree/master/docs-kit). Each deploy gets the current files. Use a color through a token: `var(--nb-…)` or `var(--ph-…)`. `pnpm test` fails on a typed color.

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
