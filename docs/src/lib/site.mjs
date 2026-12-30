/**
 * The values of the site. The docs kit reads them (the nimbus config, the
 * banners, the version picker, the web app manifest, the social cards and
 * their checks, the changelog pages). This file has values only. The parts
 * that only this site has are in extend.mjs.
 */

/** The name of the docs (the nimbus `title`). */
export const SITE_TITLE = "Phalcon Documentation";

/** The name in the nav. */
export const SITE_NAV_TITLE = "Phalcon Docs";

/** The name of the software: the version banners, the changelog pages and the version markers use it. */
export const PRODUCT_NAME = "Phalcon";

/** The description of the docs (the nimbus `description`). A page can have its own. */
export const SITE_DESCRIPTION =
  "Phalcon Framework. A full-stack PHP framework delivered as a PHP extension, offering lower resource consumption and high performance.";

/** The name of the web app manifest: the site part only, so that a home screen does not cut it. */
export const SITE_SHORT_NAME = "Docs";

/** The address of the site. */
export const SITE_URL = "https://docs.phalcon.io";

/** The repository of the site: the GitHub link of the nav and the address of the social cards. */
export const REPOSITORY = "https://github.com/phalcon/documentation";

/** The alternative text of the social image. */
export const SOCIAL_IMAGE_ALT = "Phalcon documentation preview";

/** A GA4 measurement id, or empty for no analytics. */
export const GOOGLE_ANALYTICS_ID = "G-JR4REKBKH3";

/** The texts of the social cards; the title and the tagline are the ones of the site card (og.png). */
export const CARD = {
  kicker: "Phalcon · Documentation",
  pills: ["docs.phalcon.io", "v5 · v6"],
  text: "The official documentation of the Phalcon Framework.",
  title: "documentation",
  tagline: "learn and build with Phalcon.",
};

/**
 * The stable releases, newest first. It is a decision, not the newest
 * number: a pre-release (7.0 RC) is newer but not stable. Stable versions
 * show no banner; the first one is where `/` and `/latest/` lead and gets
 * the "latest" tag in the picker, the others get "stable". When 7.0 is
 * released: add "7", and remove it from PRERELEASES.
 */
export const STABLE_VERSIONS = ["5", "6"];

/** Versions that are published but not stable yet, with their tag. */
export const PRERELEASES = {};

/**
 * Versions that are no longer maintained. They are kept as a reference for
 * finished applications, not as documentation for active development.
 */
export const DEPRECATED = ["4.2", "3.4"];

/**
 * The changelog files, one for each major version. `docs-kit changelog` gets them from GitHub and writes the changelog
 * page of each folder of a major. A major with no file (4.2, 3.4) has no changelog page.
 */
export const CHANGELOG = [
  { major: "5", repository: "https://github.com/phalcon/cphalcon", branch: "master", file: "CHANGELOG-5.0.md" },
  { major: "6", repository: "https://github.com/phalcon/phalcon", branch: "v6.0.x", file: "CHANGELOG-6.0.md" },
];
