import assert from "node:assert/strict";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { CHANGELOG } from "../src/lib/site.mjs";
import { changelogPage, fetchSource, folderOf, main, rawUrl, releases, sortVersions, sourcePages } from "./changelog.mjs";

const SITE = {
  name: "Phalcon Migrations",
  repository: "https://github.com/phalcon/migrations",
  branch: "master",
  files: ["CHANGELOG.md"],
};

/** The format of phalcon, cphalcon and crest. */
const FORMAT = [
  "# Changelog",
  "",
  "All notable changes are documented here. The format is based on [Keep a Changelog][keep_a_changelog].",
  "",
  "## [Unreleased]",
  "",
  "### Added",
  "",
  "- Added a dry run. [#9](https://github.com/phalcon/migrations/issues/9)",
  "",
  "## [6.0.0 RC 4](https://github.com/phalcon/phalcon/releases/tag/v6.0.0RC4) (2026-11-01)",
  "",
  "### Tools",
  "",
  "- Zephir 1.11.0",
  "",
  "### Changed",
  "",
  "### Upgrade Notes",
  "",
  "- Read the notes.",
  "",
  "## [6.0.0 alpha 1](https://github.com/phalcon/phalcon/releases/tag/v6.0.0alpha1) (2026-06-19)",
  "",
  "",
  "[keep_a_changelog]: https://keepachangelog.com/en/1.1.0/",
  "[Unreleased]: https://github.com/phalcon/crest/commits/master",
  "",
].join("\n");

/** The old format: migrations before #417, the old files of cphalcon. */
const OLD = [
  "# [Unreleased]",
  "",
  "## Added",
  "",
  "- Added a dry run ([#9](https://github.com/phalcon/migrations/issues/9))",
  "",
  "# [4.0.0](https://github.com/phalcon/cphalcon/releases/tag/v4.0.0) (2019-12-21)",
  "## Fixed",
  "- Fixed the log",
  "",
  "# 0.2.6",
  " - Added Phalcon_Cache with adapter File",
  "",
].join("\n");

/** The release names of the second-level headings of a page, in order. */
const headings = (page) => [...page.matchAll(/^## (?:\[([^\]]+)\]|([^\s(]+))/gm)].map((match) => match[1] ?? match[2]);

test("releases reads the format of phalcon, cphalcon and crest: the releases, their groups, and the link definitions", () => {
  const list = releases(FORMAT, "CHANGELOG.md");

  assert.deepEqual(list.map((release) => release.name), ["Unreleased", "6.0.0 RC 4", "6.0.0 alpha 1"]);
  assert.deepEqual(list.map((release) => release.file), ["CHANGELOG.md", "CHANGELOG.md", "CHANGELOG.md"]);
  assert.deepEqual(list[0].lines, [
    "## [Unreleased]",
    "",
    "### Added",
    "",
    "- Added a dry run. [#9](https://github.com/phalcon/migrations/issues/9)",
  ]);
  // A group with no entries ("### Changed") is not shown.
  assert.deepEqual(list[1].lines, [
    "## [6.0.0 RC 4](https://github.com/phalcon/phalcon/releases/tag/v6.0.0RC4) (2026-11-01)",
    "",
    "### Tools",
    "",
    "- Zephir 1.11.0",
    "",
    "### Upgrade Notes",
    "",
    "- Read the notes.",
  ]);
  assert.deepEqual(list[2].lines, ["## [6.0.0 alpha 1](https://github.com/phalcon/phalcon/releases/tag/v6.0.0alpha1) (2026-06-19)"]);
  assert.deepEqual(list[0].definitions, [
    "[keep_a_changelog]: https://keepachangelog.com/en/1.1.0/",
    "[Unreleased]: https://github.com/phalcon/crest/commits/master",
  ]);
});

test("releases reads the old format: a release of level 1, its groups of level 2, and a release with no brackets", () => {
  const list = releases(OLD, "resources/changelogs/CHANGELOG-4.0.md");

  assert.deepEqual(list.map((release) => release.name), ["Unreleased", "4.0.0", "0.2.6"]);
  // No link and no definition: the heading has no brackets.
  assert.deepEqual(list[0].lines, [
    "## Unreleased",
    "",
    "### Added",
    "",
    "- Added a dry run ([#9](https://github.com/phalcon/migrations/issues/9))",
  ]);
  assert.deepEqual(list[1].lines, ["## [4.0.0](https://github.com/phalcon/cphalcon/releases/tag/v4.0.0) (2019-12-21)", "### Fixed", "- Fixed the log"]);
  assert.deepEqual(list[2].lines, ["## 0.2.6", " - Added Phalcon_Cache with adapter File"]);
  assert.deepEqual(list[0].definitions, []);
});

test("releases gives level 3 to the groups of each release, also for a release of level 1 in a file of level 2 (cphalcon 5.0.1)", () => {
  const text = ["## [5.0.2](https://example.com/2) (2022-10-01)", "", "### Fixed", "", "- Fixed a", "", "# [5.0.1](https://example.com/1) (2022-09-23)", "", "### Added", "", "#### Details", "", "- Added b", ""].join("\n");
  const list = releases(text, "CHANGELOG-5.0.md");

  assert.deepEqual(list.map((release) => release.name), ["5.0.2", "5.0.1"]);
  assert.deepEqual(list[1].lines, ["## [5.0.1](https://example.com/1) (2022-09-23)", "", "### Added", "", "#### Details", "", "- Added b"]);
});

test("releases does not read a heading in a code block", () => {
  const text = ["## [1.0.0](https://example.com) (2026-01-01)", "", "```bash", "# 1.2.3 is a comment", "## Not a group", "```", ""].join("\n");
  const list = releases(text, "CHANGELOG.md");

  assert.deepEqual(list.map((release) => release.name), ["1.0.0"]);
  assert.deepEqual(list[0].lines.slice(2), ["```bash", "# 1.2.3 is a comment", "## Not a group", "```"]);
});

test("folderOf gives Unreleased to the newest folder, and a release to the newest folder that is not newer than it", () => {
  // A release older than every folder (1.x, 2.1, 0.2) goes to the oldest folder: the 2.2 page also covers 1.x.
  const folders = ["2.2", "6.0", "5.0", "4.0", "3.0"];
  const cases = {
    Unreleased: "6.0",
    "6.0.0": "6.0",
    "6.0.0 RC 4": "6.0",
    "6.0.0 alpha 1": "6.0",
    "5.0.0rc4": "5.0",
    "5.0.0": "5.0",
    "5.1.2": "5.0",
    "4.0.1": "4.0",
    "3.0.1": "3.0",
    "2.2.4": "2.2",
    "2.1.6": "2.2",
    "1.0.0": "2.2",
    "0.2.6": "2.2",
  };

  for (const [name, folder] of Object.entries(cases)) {
    assert.equal(folderOf(name, folders), folder, name);
  }

  assert.equal(folderOf("5.10.0", ["5.9", "5.10"]), "5.10");
});

test("a folder with only a major number gets all the releases of the major", () => {
  for (const release of ["6.1.0", "6.0.0", "6.0.0 RC 4", "Unreleased"]) {
    assert.equal(folderOf(release, ["6"]), "6", release);
  }
});

test("changelogPage has the frontmatter, the link to the changelog file, the releases, and the link definitions at the end", () => {
  const page = changelogPage("6.0", releases(FORMAT, "CHANGELOG.md").slice(0, 2), SITE);

  assert.ok(page.startsWith("---\n# Generated by scripts/changelog.mjs from the changelog of the repository. Do not edit.\n"), "header");
  assert.match(page, /\ntitle: "Changelog"\ndescription: "The changes of each release of Phalcon Migrations 6\.0\."\n---\n/);
  assert.ok(
    page.includes("The source is [`CHANGELOG.md`](https://github.com/phalcon/migrations/blob/master/CHANGELOG.md) of the repository."),
    "link",
  );
  assert.deepEqual(headings(page), ["Unreleased", "6.0.0 RC 4"]);
  assert.ok(page.includes("\n## [Unreleased]\n\n### Added\n\n- Added a dry run."), "Unreleased");
  assert.ok(
    page.endsWith(
      "- Read the notes.\n\n[keep_a_changelog]: https://keepachangelog.com/en/1.1.0/\n[Unreleased]: https://github.com/phalcon/crest/commits/master\n",
    ),
    "definitions",
  );
  assert.doesNotMatch(page.slice(page.indexOf("\n---\n") + 5), /^# /m, "a first-level heading in the body");
});

test("changelogPage names each file of its releases, and has the link definitions of each file once", () => {
  const list = [...releases(FORMAT, "CHANGELOG-5.0.md").slice(1, 2), ...releases(OLD, "resources/changelogs/CHANGELOG-4.0.md").slice(1)];
  const page = changelogPage("4.0", [...list, ...releases(FORMAT, "CHANGELOG-5.0.md").slice(2)], SITE);

  assert.ok(
    page.includes(
      "The sources are [`CHANGELOG-5.0.md`](https://github.com/phalcon/migrations/blob/master/CHANGELOG-5.0.md) and [`resources/changelogs/CHANGELOG-4.0.md`](https://github.com/phalcon/migrations/blob/master/resources/changelogs/CHANGELOG-4.0.md) of the repository.",
    ),
    "sources",
  );
  assert.equal(page.split("[keep_a_changelog]: ").length, 2, "one definition");
});

test("changelogPage says so when a version has no release yet, and links to the newest file", () => {
  const page = changelogPage("6.1", [], { ...SITE, files: ["CHANGELOG-5.0.md", "resources/changelogs/CHANGELOG-4.0.md"] });

  assert.ok(page.includes("The source is [`CHANGELOG-5.0.md`](https://github.com/phalcon/migrations/blob/master/CHANGELOG-5.0.md)"), "source");
  assert.match(page, /\nThis version has no release yet\.\n$/);
});

/** A changelog file with one entry for each release. */
const file = (names) => names.map((name) => `## [${name}](https://example.com/${name}) (2026-01-01)\n\n### Fixed\n\n- Fixed ${name}\n`).join("\n");

const FOLDERS = ["6.0", "5.24", "5.23", "5.12", "5.11", "5.9", "5.4", "4.2", "3.4"];
const FIVE = ["5.25.0", "5.24.2", "5.24.0", "5.12.1", "5.10.0", "5.3.1", "5.0.0", "5.0.0alpha1"];
const SIX = ["6.0.0", "6.0.0 RC 4", "6.0.0 alpha 1"];
const SOURCES = [
  { ...CHANGELOG[0], text: file(FIVE) },
  { ...CHANGELOG[1], text: file(SIX) },
];

/** A fetch that gives each source its text, or the status of the URL in `failures`. */
const fetchStub = (failures = {}) => async (url) => {
  const source = SOURCES.find((item) => rawUrl(item) === url);

  return failures[url] ? { ok: false, status: failures[url], text: async () => "" } : { ok: true, status: 200, text: async () => source.text };
};

test("CHANGELOG has the source of 5.x and of 6.x", () => {
  assert.deepEqual(CHANGELOG.map((source) => [source.major, source.repository, source.branch, source.file]), [
    ["5", "https://github.com/phalcon/cphalcon", "master", "CHANGELOG-5.0.md"],
    ["6", "https://github.com/phalcon/phalcon", "v6.0.x", "CHANGELOG.md"],
  ]);
});

test("sourcePages writes a page for each folder of a major with a source, and none for 4.2 and 3.4", () => {
  const pages = sourcePages(SOURCES, FOLDERS, "Phalcon Documentation");

  assert.deepEqual([...pages.keys()], ["6.0", "5.24", "5.23", "5.12", "5.11", "5.9", "5.4"]);
});

test("sourcePages puts each release on the newest folder of its major that is not newer than it", () => {
  const pages = sourcePages(SOURCES, FOLDERS, "Phalcon Documentation");

  assert.deepEqual(headings(pages.get("6.0")), ["6.0.0", "6.0.0 RC 4", "6.0.0 alpha 1"]);
  assert.deepEqual(headings(pages.get("5.24")), ["5.25.0", "5.24.2", "5.24.0"]);
  assert.deepEqual(headings(pages.get("5.12")), ["5.12.1"]);
  assert.deepEqual(headings(pages.get("5.9")), ["5.10.0"]);
  assert.deepEqual(headings(pages.get("5.4")), ["5.3.1", "5.0.0", "5.0.0alpha1"]);
});

test("sourcePages says so on a folder with no release", () => {
  const pages = sourcePages(SOURCES, FOLDERS, "Phalcon Documentation");

  for (const version of ["5.23", "5.11"]) {
    assert.deepEqual(headings(pages.get(version)), [], version);
    assert.ok(pages.get(version).endsWith("This version has no release yet.\n"), version);
  }
});

test("sourcePages links each page to the changelog file of its source", () => {
  const pages = sourcePages(SOURCES, FOLDERS, "Phalcon Documentation");

  assert.ok(pages.get("6.0").includes("(https://github.com/phalcon/phalcon/blob/v6.0.x/CHANGELOG.md)"), "6.0");
  assert.ok(pages.get("5.24").includes("(https://github.com/phalcon/cphalcon/blob/master/CHANGELOG-5.0.md)"), "5.24");
  assert.ok(pages.get("5.24").includes('description: "The changes of each release of Phalcon Documentation 5.24."'), "description");
});

test("sourcePages puts each release on exactly one page", () => {
  const pages = sourcePages(SOURCES, FOLDERS, "Phalcon Documentation");
  const all = [...pages.values()].flatMap((page) => headings(page));

  assert.equal(all.length, FIVE.length + SIX.length);
  assert.deepEqual([...all].sort(), [...FIVE, ...SIX].sort());
});

test("rawUrl gives the raw address of a source", () => {
  assert.equal(rawUrl(CHANGELOG[0]), "https://raw.githubusercontent.com/phalcon/cphalcon/master/CHANGELOG-5.0.md");
  assert.equal(rawUrl(CHANGELOG[1]), "https://raw.githubusercontent.com/phalcon/phalcon/v6.0.x/CHANGELOG.md");
});

test("fetchSource gives the text of a source", async () => {
  assert.equal(await fetchSource(CHANGELOG[1], fetchStub()), file(SIX));
});

test("fetchSource rejects on HTTP 404", async () => {
  const url = rawUrl(CHANGELOG[0]);

  await assert.rejects(fetchSource(CHANGELOG[0], fetchStub({ [url]: 404 })), (error) => error.message.includes(url) && error.message.includes("404"));
});

test("main writes nothing when one source fails", async () => {
  const dir = fileURLToPath(new URL("./fixtures/changelog-main/", import.meta.url));

  mkdirSync(join(dir, "docs-5.24"), { recursive: true });
  mkdirSync(join(dir, "docs-6.0"), { recursive: true });

  try {
    await assert.rejects(main(fetchStub({ [rawUrl(CHANGELOG[1])]: 500 }), dir), /500/);
    assert.equal(existsSync(join(dir, "docs-5.24", "changelog.md")), false, "5.24");
    assert.equal(existsSync(join(dir, "docs-6.0", "changelog.md")), false, "6.0");
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
});

test("sortVersions sorts newest first", () => {
  assert.deepEqual(sortVersions(["5.4", "6.0", "5.24", "5.9", "4.2"]), ["6.0", "5.24", "5.9", "5.4", "4.2"]);
});

test("sourcePages leaves out a release that is not out yet: Unreleased, or a heading with no date", () => {
  const text = [
    "## [Unreleased](https://github.com/phalcon/phalcon/releases/tag/vx.x.x) (2026-xx-xx)\n\n### Fixed\n\n- Fixed a\n",
    "## [6.0.1](https://github.com/phalcon/phalcon/releases/tag/v6.0.1) (2026-xx-xx)\n\n### Fixed\n\n- Fixed b\n",
    file(["6.0.0"]),
  ].join("\n");
  const pages = sourcePages([{ ...CHANGELOG[1], text }], FOLDERS, "Phalcon");

  assert.deepEqual(headings(pages.get("6.0")), ["6.0.0"]);
  assert.doesNotMatch(pages.get("6.0"), /vx\.x\.x|xx-xx/);
});

test("main writes nothing when a source has no release", async () => {
  const dir = fileURLToPath(new URL("./fixtures/changelog-main/", import.meta.url));
  const empty = async (url) => (url === rawUrl(CHANGELOG[1]) ? { ok: true, status: 200, text: async () => "<html>Error</html>" } : fetchStub()(url));

  mkdirSync(join(dir, "docs-5.24"), { recursive: true });
  mkdirSync(join(dir, "docs-6.0"), { recursive: true });

  try {
    await assert.rejects(main(empty, dir), (error) => error.message.includes(rawUrl(CHANGELOG[1])));
    assert.equal(existsSync(join(dir, "docs-5.24", "changelog.md")), false, "5.24");
    assert.equal(existsSync(join(dir, "docs-6.0", "changelog.md")), false, "6.0");
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
});
