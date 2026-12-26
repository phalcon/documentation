import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";

import { versions } from "../versions.generated.mjs";
import { CONSOLIDATED, consolidatedRedirects, crestRedirects, googleAnalytics, iconHead, indexedVersions, llmsVersions, migrationsRedirects, redirectRules, STABLE_VERSIONS, staticFirst, talonRedirects, V5_REDIRECTS, versionBanner, versionTag } from "./site.mjs";

test("analytics head elements carry the measurement id", () => {
  const head = googleAnalytics("G-TEST");
  assert.equal(head.length, 2);
  assert.equal(head[0].attrs.src, "https://www.googletagmanager.com/gtag/js?id=G-TEST");
  assert.match(head[1].content, /gtag\('config', 'G-TEST'\)/);
  assert.deepEqual(googleAnalytics(""), []);
});

test("the icon head elements link the copies of phalcon/assets, with the browser bar color", () => {
  // nimbus writes the SVG icon itself, from public/favicon.svg. The ICO has sizes="32x32", so that Chrome takes the
  // SVG when it can.
  assert.deepEqual(iconHead("the-color"), [
    { tag: "link", attrs: { rel: "icon", href: "/favicon.ico", sizes: "32x32" } },
    { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
    { tag: "link", attrs: { rel: "manifest", href: "/site.webmanifest" } },
    { tag: "meta", attrs: { name: "theme-color", content: "the-color" } },
  ]);
});

test("the icon head elements need a browser bar color", () => {
  assert.throws(() => iconHead(null), /--ph-dark-bg/);
});

test("stable versions have no banner; others point to the stable release", () => {
  const prereleases = { "6": "beta" };
  assert.equal(versionBanner("5.20", ["5.20"], prereleases), null);
  const older = versionBanner("5.19", ["5.20"], prereleases);
  assert.equal(older.type, "caution");
  assert.match(older.content, /The current stable release is <a href="\/5.20">5.20<\/a>/);
  const beta = versionBanner("6", ["5.20"], prereleases);
  assert.equal(beta.type, "caution");
  assert.match(beta.content, /6<\/strong> \(beta\)\. <a href="\/5.20">5.20<\/a> remains/);
});

test("with two stable releases, an older 5.x points to 5.20 and nothing shows on either stable", () => {
  const stable = ["6", "5.20"];
  assert.equal(versionBanner("6", stable, {}), null);
  assert.equal(versionBanner("5.20", stable, {}), null);
  assert.match(versionBanner("5.19", stable, {}).content, /<a href="\/5.20">5.20<\/a>/);
  // 4.2 is deprecated in production, so the fallback is asserted on its own.
  assert.match(versionBanner("4.2", stable, {}, []).content, /<a href="\/6">6<\/a>/);
});

test("a deprecated version has no banner of ours; nimbus shows its own", () => {
  const stable = ["5.20"];
  assert.equal(versionBanner("3.4", stable, {}, ["3.4"]), null);
  assert.match(versionBanner("3.4", stable, {}, []).content, /<a href="\/5.20">5.20<\/a>/);
});

test("picker tags: latest for the first stable, stable for the others, the pre-release tag otherwise", () => {
  const stable = ["6", "5.20"];
  assert.equal(versionTag("6", stable, {}), "latest");
  assert.equal(versionTag("5.20", stable, {}), "stable");
  assert.equal(versionTag("5.19", stable, {}), undefined);
  assert.equal(versionTag("7", stable, { "7": "alpha" }), "alpha");
});

test("llms.txt versions: the first stable version first, then the others newest first, with their tags", () => {
  const versions = ["6", "5.22", "5.21", "4.2", "3.4"];
  assert.deepEqual(llmsVersions(versions, ["5.22"], { "6": "RC" }, ["4.2", "3.4"]), [
    { version: "5.22", label: "5.22 (latest)" },
    { version: "6", label: "6 (RC)" },
    { version: "5.21", label: "5.21" },
    { version: "4.2", label: "4.2 (deprecated)" },
    { version: "3.4", label: "3.4 (deprecated)" },
  ]);
});

test("llms.txt versions: the other stable versions get the stable tag", () => {
  assert.deepEqual(llmsVersions(["6", "5.22", "5.21"], ["6", "5.22"], {}, []), [
    { version: "6", label: "6 (latest)" },
    { version: "5.22", label: "5.22 (stable)" },
    { version: "5.21", label: "5.21" },
  ]);
});

test("llms.txt versions: only the versions with an index group that is not hidden, in the order of versions", () => {
  const groups = [
    { slug: "3.4", kind: "version", hidden: false },
    { slug: "5.21", kind: "version", hidden: true },
    { slug: "5.22", kind: "version", hidden: false },
    { slug: "6", kind: "secondary", hidden: false },
    { slug: "guide", kind: "primary", hidden: false },
  ];
  assert.deepEqual(indexedVersions(["6", "5.22", "5.21", "3.4"], groups), ["5.22", "3.4"]);
});

test("llms.txt versions: a stable version with no index is not listed", () => {
  assert.deepEqual(llmsVersions(["6", "5.21"], ["5.22"], { "6": "RC" }, []), [
    { version: "6", label: "6 (RC)" },
    { version: "5.21", label: "5.21" },
  ]);
});

test("the migrations page of each version goes to the site of the package, except 3.4 (the migrations of DevTools)", () => {
  assert.deepEqual(migrationsRedirects(["6", "5.4", "4.2", "3.4"]), [
    "/6/db-migrations   https://migrations.phalcon.io  301",
    "/6/db-migrations/  https://migrations.phalcon.io  301",
    "/5.4/db-migrations   https://migrations.phalcon.io  301",
    "/5.4/db-migrations/  https://migrations.phalcon.io  301",
    "/4.2/db-migrations   https://migrations.phalcon.io  301",
    "/4.2/db-migrations/  https://migrations.phalcon.io  301",
  ]);
});

test("a version whose migrations page redirects has no db-migrations page, and 3.4 keeps its page", () => {
  const page = (version) => existsSync(new URL(`../content/docs-${version}/db-migrations.mdx`, import.meta.url));

  assert.deepEqual(versions.filter((version) => version !== "3.4" && page(version)), []);
  assert.ok(page("3.4"), "3.4");
});

test("the crest page of 5 and 6 goes to the site of crest; the other versions have no redirect", () => {
  assert.deepEqual(crestRedirects(["6", "5", "4.2"]), [
    "/6/crest   https://crest.phalcon.io  301",
    "/6/crest/  https://crest.phalcon.io  301",
    "/5/crest   https://crest.phalcon.io  301",
    "/5/crest/  https://crest.phalcon.io  301",
  ]);
});

test("no version has a crest page", () => {
  const page = (version) => existsSync(new URL(`../content/docs-${version}/crest.mdx`, import.meta.url));

  assert.deepEqual(versions.filter(page), []);
});

test("the talon page of 5 and 6 goes to the site of talon; the other versions have no redirect", () => {
  assert.deepEqual(talonRedirects(["6", "5", "4.2"]), [
    "/6/talon   https://talon.phalcon.io  301",
    "/6/talon/  https://talon.phalcon.io  301",
    "/5/talon   https://talon.phalcon.io  301",
    "/5/talon/  https://talon.phalcon.io  301",
  ]);
});

test("no version has a talon page", () => {
  const page = (version) => existsSync(new URL(`../content/docs-${version}/talon.mdx`, import.meta.url));

  assert.deepEqual(versions.filter(page), []);
});

test("consolidatedRedirects sends the minors of a major to its one set", () => {
  assert.deepEqual(consolidatedRedirects({ "6": ["6.1", "6.0"] }, 302), [
    "/6.1    /6/introduction  302",
    "/6.1/   /6/introduction  302",
    "/6.1/*  /6/:splat        302",
    "/6.0    /6/introduction  302",
    "/6.0/   /6/introduction  302",
    "/6.0/*  /6/:splat        302",
  ]);
});

test("the site has one set for each of v5 and v6, and no folder of their minors", () => {
  assert.deepEqual(STABLE_VERSIONS, ["5", "6"]);
  assert.deepEqual(CONSOLIDATED["6"], ["6.1", "6.0"]);
  assert.ok(versions.includes("6"));
  assert.deepEqual(versions.filter((version) => Object.values(CONSOLIDATED).flat().includes(version)), []);
});

test("each minor of 5 goes to the one set, also a minor that never had a folder", () => {
  assert.equal(CONSOLIDATED["5"].length, 26);
  assert.deepEqual([CONSOLIDATED["5"][0], CONSOLIDATED["5"].at(-1)], ["5.25", "5.0"]);
  assert.ok(consolidatedRedirects().includes("/5.10/*  /5/:splat        302"));
});

test("the old pages of 5 with no page of the same name have a redirect", () => {
  assert.deepEqual(V5_REDIRECTS, [
    "/5/environments-nanobox   /5/environments-docker   302",
    "/5/environments-nanobox/  /5/environments-docker/  302",
    "/5/en                     /5/introduction          302",
    "/5/en/                    /5/introduction          302",
    "/5/en/*                   /5/:splat                302",
  ]);
});

test("staticFirst writes the rules without a * first, and each group keeps its order", () => {
  assert.deepEqual(staticFirst(["/b/*  /c/:splat  302", "/z    /y  301", "/a/*  /d  301", "/x    /w/*  302"]), [
    "/z    /y  301",
    "/x    /w/*  302",
    "/b/*  /c/:splat  302",
    "/a/*  /d  301",
  ]);
});

test("the redirects of the site are in the limits of Cloudflare Pages", () => {
  const from = redirectRules(versions).map((rule) => rule.split(/\s+/)[0]);
  const dynamic = from.map((path) => path.includes("*"));

  assert.ok(dynamic.slice(dynamic.indexOf(true)).every(Boolean), "a rule without a * is after a rule with a *");
  assert.ok(dynamic.filter(Boolean).length < 100);
  // The parser ignores a second rule with the same "from" part.
  assert.deepEqual(from.filter((path, index) => from.indexOf(path) !== index), []);
});

/** The address where the rules of `_redirects` send `path`. The first rule that matches wins. */
const lastAddress = (path, rules) => {
  let address = path;

  for (let count = 0; count < 5; count++) {
    const next = rules
      .map((rule) => rule.split(/\s+/))
      .find(([from]) => (from.endsWith("*") ? address.startsWith(from.slice(0, -1)) : address === from));

    if (!next) return address;

    const [from, to] = next;
    address = to.replace(":splat", address.slice(from.length - 1));
  }

  throw new Error(`more than 5 redirects from ${path}`);
};

test("an old address arrives at its page through the redirects, also through more than one", () => {
  const rules = redirectRules(versions);

  for (const [from, to] of [
    ["/5.9/en/acl/", "/5/acl/"],
    ["/5.9/en", "/5/introduction"],
    ["/5.9/en/", "/5/introduction"],
    ["/5.10/storage/", "/5/storage/"],
    ["/5.4/environments-nanobox/", "/5/environments-docker/"],
    ["/5.20/talon", "https://talon.phalcon.io"],
    ["/latest/storage/", "/5/storage/"],
  ]) {
    assert.equal(lastAddress(from, rules), to, from);
  }
});
