/**
 * Site settings that are not part of the nimbus config schema.
 *
 * - `googleAnalytics(id)` returns the `<head>` elements for a Google
 *   Analytics 4 property; add them to `head` in astro.config.ts, or leave
 *   the id empty to disable analytics.
 * - `iconHead(themeColor)` returns the `<head>` elements of the icons of
 *   phalcon/assets (copies in public/); add them to `head` in astro.config.ts.
 * - `SITE_TITLE` and `SITE_DESCRIPTION` are the name and the description of
 *   the docs: the nimbus config, the web app manifest and its check use them.
 * - `versionBanner(version, latest)` returns the banner shown on every page
 *   of a documentation version.
 * - `versionTag(version)` returns the tag of a version in the version picker.
 * - `indexedVersions(versions, groups)` and `llmsVersions(versions)` give the
 *   versions of the root /llms.txt and their labels.
 */

/** The name of the docs (the nimbus `title`). */
export const SITE_TITLE = "Phalcon Documentation";

/** The description of the docs (the nimbus `description`). A page can have its own. */
export const SITE_DESCRIPTION =
  "Phalcon Framework. A full-stack PHP framework delivered as a PHP extension, offering lower resource consumption and high performance.";

/**
 * The changelog files of the site, one for each major version. `scripts/changelog.mjs` writes the changelog page of
 * each folder of a major from its file. A major with no file (4.2, 3.4) has no changelog page.
 */
export const CHANGELOG = [
  { major: "5", repository: "https://github.com/phalcon/cphalcon", branch: "master", file: "CHANGELOG-5.0.md" },
  { major: "6", repository: "https://github.com/phalcon/phalcon", branch: "v6.0.x", file: "CHANGELOG.md" },
];

/** @param {string} id - A GA4 measurement id such as `G-XXXXXXXXXX`. */
export function googleAnalytics(id) {
  if (!id) return [];
  return [
    {
      tag: "script",
      attrs: { async: "true", src: `https://www.googletagmanager.com/gtag/js?id=${id}` },
    },
    {
      tag: "script",
      content:
        "window.dataLayer = window.dataLayer || [];" +
        "function gtag(){dataLayer.push(arguments);}" +
        "gtag('js', new Date());" +
        `gtag('config', '${id}');`,
    },
  ];
}

/**
 * The `<head>` elements of the icons of phalcon/assets (copies in public/): the
 * ICO, the apple-touch icon, the web app manifest and the browser bar color.
 * nimbus writes the SVG icon itself, from public/favicon.svg, before these. The
 * ICO has sizes="32x32", so that Chrome takes the SVG when it can.
 *
 * @param {string | null} themeColor - The value of --ph-dark-bg in the tokens.
 */
export function iconHead(themeColor) {
  if (!themeColor) {
    throw new Error("the tokens have no value for --ph-dark-bg");
  }

  return [
    { tag: "link", attrs: { rel: "icon", href: "/favicon.ico", sizes: "32x32" } },
    { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
    { tag: "link", attrs: { rel: "manifest", href: "/site.webmanifest" } },
    { tag: "meta", attrs: { name: "theme-color", content: themeColor } },
  ];
}

/**
 * The stable releases, newest first. It is a decision, not the newest
 * number: a pre-release (7.0 RC) is newer but not stable. Stable versions
 * show no banner; the first one is where `/` and `/latest/` lead and gets
 * the "latest" tag in the picker, the others get "stable". When 7.0 is
 * released: add "7", and remove it from PRERELEASES.
 */
export const STABLE_VERSIONS = ["5", "6"];

/** The version that `/` and `/latest/` lead to. */
export const STABLE_VERSION = STABLE_VERSIONS[0];

/** Versions that are published but not stable yet, with their tag. */
export const PRERELEASES = { };

/**
 * Versions that are no longer maintained. They are kept as a reference for
 * finished applications, not as documentation for active development.
 * nimbus (`versions.deprecated` in astro.config.ts) gives them the
 * deprecation banner, a sidebar badge and the Pagefind `status:deprecated`
 * facet, so `versionBanner()` adds nothing for them.
 */
export const DEPRECATED = ["4.2", "3.4"];

/** The documentation site of the package phalcon/migrations. */
export const MIGRATIONS_SITE = "https://migrations.phalcon.io";

/**
 * The lines of `dist/_redirects` that send the migrations page of each
 * version to the site of the package. The versions have no page of their
 * own. 3.4 keeps its page: it describes the migrations of DevTools, not the
 * package. The old links have a trailing slash, so each version has both
 * forms.
 *
 * @param {string[]} versions - The published versions, newest first.
 * @returns {string[]}
 */
export function migrationsRedirects(versions) {
  return versions
    .filter((version) => version !== "3.4")
    .flatMap((version) => [
      `/${version}/db-migrations   ${MIGRATIONS_SITE}  301`,
      `/${version}/db-migrations/  ${MIGRATIONS_SITE}  301`,
    ]);
}

/** The documentation site of crest. */
export const CREST_SITE = "https://crest.phalcon.io";

/**
 * The lines of `dist/_redirects` that send the crest page to the site of
 * crest. v5 and v6 had the page. The old links have a trailing slash, so
 * each version has both forms.
 *
 * @param {string[]} versions - The published versions, newest first.
 * @returns {string[]}
 */
export function crestRedirects(versions) {
  return versions
    .filter((version) => ["6", "5"].includes(version))
    .flatMap((version) => [
      `/${version}/crest   ${CREST_SITE}  301`,
      `/${version}/crest/  ${CREST_SITE}  301`,
    ]);
}

/** The documentation site of talon. */
export const TALON_SITE = "https://talon.phalcon.io";

/**
 * The lines of `dist/_redirects` that send the talon page to the site of
 * talon. v5 and v6 had the page. The old links have a trailing slash, so
 * each version has both forms.
 *
 * @param {string[]} versions - The published versions, newest first.
 * @returns {string[]}
 */
export function talonRedirects(versions) {
  return versions
    .filter((version) => ["6", "5"].includes(version))
    .flatMap((version) => [
      `/${version}/talon   ${TALON_SITE}  301`,
      `/${version}/talon/  ${TALON_SITE}  301`,
    ]);
}

/**
 * The majors that have one set of documentation for all their minors, with
 * the minors whose old links go to that set, newest first. Some v5 minors
 * never had a set of their own. The text of each set is in the git tag
 * `docs-all-minors`.
 */
export const CONSOLIDATED = {
  "6": ["6.1", "6.0"],
  "5": [
    "5.25", "5.24", "5.23", "5.22", "5.21", "5.20", "5.19", "5.18", "5.17", "5.16", "5.15", "5.14", "5.13",
    "5.12", "5.11", "5.10", "5.9", "5.8", "5.7", "5.6", "5.5", "5.4", "5.3", "5.2", "5.1", "5.0",
  ],
};

/**
 * The lines of `dist/_redirects` for the old pages of v5 with no page of the
 * same name in the set of v5. An old language address of a minor needs two
 * redirects: `/5.9/en/acl/` goes first to `/5/en/acl/`, then to `/5/acl/`.
 */
export const V5_REDIRECTS = [
  "/5/environments-nanobox   /5/environments-docker   302",
  "/5/environments-nanobox/  /5/environments-docker/  302",
  "/5/en                     /5/introduction          302",
  "/5/en/                    /5/introduction          302",
  "/5/en/*                   /5/:splat                302",
];

/**
 * The lines of `dist/_redirects` that send each old minor to the set of its
 * major. The status is temporary (302) while the structure is a trial:
 * browsers keep a permanent redirect (301).
 *
 * @param {Record<string, string[]>} groups - The old minors by major.
 * @param {number} status - The HTTP status of the redirects.
 * @returns {string[]}
 */
export function consolidatedRedirects(groups = CONSOLIDATED, status = 302) {
  return Object.entries(groups).flatMap(([major, minors]) =>
    minors.flatMap((minor) => [
      `/${minor}    /${major}/introduction  ${status}`,
      `/${minor}/   /${major}/introduction  ${status}`,
      `/${minor}/*  /${major}/:splat        ${status}`,
    ]),
  );
}

/**
 * The rules of `_redirects` with no `*` in their "from" part, then the others, each group in its present order.
 * Cloudflare Pages counts each rule after the first rule with a `*` as dynamic, and it reads only 100 dynamic rules.
 *
 * @param {string[]} rules - Lines of `_redirects`.
 * @returns {string[]}
 */
export function staticFirst(rules) {
  const dynamic = (rule) => rule.split(/\s+/)[0].includes("*");

  return [...rules.filter((rule) => !dynamic(rule)), ...rules.filter(dynamic)];
}

/**
 * All the rules of `dist/_redirects`, in the order of the file. The first rule that matches wins, and
 * `staticFirst()` puts the exact paths before the wildcards.
 *
 * Bare `/latest` needs its own rule: the Cloudflare rule this replaces matched `/latest/*`, which never covered
 * it, and it 404s. `/latest/` is listed too, or the wildcard sends it to `/${STABLE_VERSION}/`, which is only a
 * meta-refresh stub and costs an extra hop.
 *
 * @param {string[]} versions - The published versions, newest first.
 * @returns {string[]}
 */
export function redirectRules(versions) {
  return staticFirst([
    `/          /${STABLE_VERSION}/introduction  301`,
    `/latest    /${STABLE_VERSION}/introduction  301`,
    `/latest/   /${STABLE_VERSION}/introduction  301`,
    `/latest/*  /${STABLE_VERSION}/:splat        301`,
    // The migrations page of each version goes to the site of the package.
    ...migrationsRedirects(versions),
    // The crest page of 5 and 6 goes to the site of crest.
    ...crestRedirects(versions),
    // The talon page of 5 and 6 goes to the site of talon.
    ...talonRedirects(versions),
    // The minors of a major that has one set go to that set.
    ...consolidatedRedirects(),
    // The old pages of v5 with no page of the same name.
    ...V5_REDIRECTS,
  ]);
}

/** The picker tag of a version, or undefined. */
export function versionTag(version, stable = STABLE_VERSIONS, prereleases = PRERELEASES) {
  if (version === stable[0]) return "latest";
  if (stable.includes(version)) return "stable";
  return prereleases[version];
}

/**
 * The versions that have a /<version>/llms.txt, in the order of `versions`:
 * each has a group of the kind "version" in `getIndexedTopLevel()` that is
 * not hidden ([section]/llms.txt.ts skips the hidden groups).
 *
 * @param {string[]} versions - The published versions, newest first.
 * @param {{ slug: string, kind: string, hidden: boolean }[]} groups - The groups of getIndexedTopLevel().
 * @returns {string[]}
 */
export function indexedVersions(versions, groups) {
  const indexed = new Set(groups.filter((group) => group.kind === "version" && !group.hidden).map((group) => group.slug));
  return versions.filter((version) => indexed.has(version));
}

/**
 * The versions of the root /llms.txt, in its order: the first stable
 * version, then the others in the order of `versions` (the newest first).
 * The label has the picker tag of the version, or "deprecated".
 *
 * @param {string[]} versions - The versions that have a /<version>/llms.txt, newest first.
 * @param {string[]} stable - The stable releases, newest first.
 * @param {Record<string, string>} prereleases - Pre-release tags by version.
 * @param {string[]} deprecated - The versions that are no longer maintained.
 * @returns {{ version: string, label: string }[]}
 */
export function llmsVersions(versions, stable = STABLE_VERSIONS, prereleases = PRERELEASES, deprecated = DEPRECATED) {
  const ordered = [
    ...versions.filter((version) => version === stable[0]),
    ...versions.filter((version) => version !== stable[0]),
  ];

  return ordered.map((version) => {
    const tag = deprecated.includes(version) ? "deprecated" : versionTag(version, stable, prereleases);
    return { version, label: tag ? `${version} (${tag})` : version };
  });
}

/**
 * The banner of a page of `version`, or null for a stable or a deprecated
 * version.
 *
 * An older version points to the stable release of its own major line
 * when there is one (5.19 → 5.20), otherwise to the newest stable. A
 * deprecated version gets nimbus's own deprecation banner instead, which
 * links the same page of the current version.
 *
 * @param {string} version - The version of the page, e.g. `5.20`.
 * @param {string[]} stable - The stable releases, newest first.
 * @param {Record<string, string>} prereleases - Pre-release tags by version.
 * @param {string[]} deprecated - The versions that are no longer maintained.
 * @returns {{ content: string, type: "note" | "tip" | "caution" | "danger" } | null}
 */
export function versionBanner(
  version,
  stable = STABLE_VERSIONS,
  prereleases = PRERELEASES,
  deprecated = DEPRECATED
) {
  if (stable.includes(version) || deprecated.includes(version)) return null;
  const major = version.split(".")[0];
  const target = stable.find((v) => v.split(".")[0] === major) ?? stable[0];
  // Slashless, like every other URL the site hands out; the version root
  // redirects to that version's introduction (`redirects` in astro.config.ts).
  const link = `<a href="/${target}">${target}</a>`;
  if (prereleases[version]) {
    return {
      content:
        `You are reading the documentation for Phalcon <strong>${version}</strong> (${prereleases[version]}). ` +
        `${link} remains the current stable release.`,
      type: "caution",
    };
  }
  return {
    content:
      `You are reading the documentation for Phalcon <strong>${version}</strong>. ` +
      `The current stable release is ${link}.`,
    type: "caution",
  };
}
