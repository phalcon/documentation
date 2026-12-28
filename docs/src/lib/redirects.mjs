/**
 * The rules of `dist/_redirects` that only this site has: the pages that moved
 * to the site of a package, and the old minors of v5 and v6. The docs kit adds
 * its own rules before them (`/`, `/latest`) and writes the rules with no `*`
 * first (@phalcon/docs-kit/lib/redirects.mjs). The redirects of the old pages
 * are in src/redirects/<version>.mjs.
 */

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
 * The rules of this site, in the order of the file. The first rule that matches wins.
 *
 * @param {string[]} versions - The published versions, newest first.
 * @returns {string[]}
 */
export function redirectRules(versions) {
  return [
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
  ];
}
